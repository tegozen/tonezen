package com.tonezen.app.data.remote

import com.tonezen.app.BuildConfig
import com.tonezen.app.data.local.CatalogRepository
import com.tonezen.app.data.network.NetworkMonitor
import com.tonezen.app.domain.model.StoredSession
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.delay
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import okhttp3.OkHttpClient

@Singleton
class CatalogSyncRepository @Inject constructor(
    private val catalogRepository: CatalogRepository,
    private val sessionRepository: SessionRepository,
    private val networkMonitor: NetworkMonitor,
    httpClient: OkHttpClient,
) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val realtimeClient = RealtimeCatalogClient(
        supabaseUrl = BuildConfig.BASE_URL,
        anonKey = BuildConfig.SUPABASE_ANON_KEY,
        httpClient = httpClient.newBuilder()
            .readTimeout(0, java.util.concurrent.TimeUnit.MILLISECONDS)
            .pingInterval(30, java.util.concurrent.TimeUnit.SECONDS)
            .build(),
        scope = scope,
        onCatalogChange = { scheduleSync() },
    )
    private val binder = RealtimeSessionBinder(
        sessionRepository = sessionRepository,
        networkMonitor = networkMonitor,
        scope = scope,
        connect = { session ->
            realtimeClient.connect(
                userId = session.userId,
                accessToken = session.accessToken,
                onAuthError = ::scheduleAuthRecovery,
            )
        },
        disconnect = realtimeClient::disconnect,
    )

    private val _catalogUpdated = MutableSharedFlow<Unit>(extraBufferCapacity = 1)
    val catalogUpdated: SharedFlow<Unit> = _catalogUpdated.asSharedFlow()
    private val _isRefreshing = MutableStateFlow(false)
    val isRefreshing = _isRefreshing.asStateFlow()
    private val refreshLock = Mutex()

    private var debounceJob: Job? = null
    private var lastSyncAtMs: Long = 0L

    fun start(session: StoredSession) {
        scope.launch {
            binder.ensureStarted(session)
        }
    }

    fun stop() {
        debounceJob?.cancel()
        debounceJob = null
        binder.stop()
    }

    internal suspend fun refreshFromRemote(session: StoredSession) = refreshLock.withLock {
        currentCoroutineContext().ensureActive()
        if (sessionRepository.loadSession()?.userId != session.userId) return@withLock
        _isRefreshing.value = true
        try {
            catalogRepository.syncFromRemote(session.accessToken) {
                sessionRepository.loadSession()?.userId == session.userId
            }
            currentCoroutineContext().ensureActive()
            if (sessionRepository.loadSession()?.userId != session.userId) return@withLock
            lastSyncAtMs = System.currentTimeMillis()
            _catalogUpdated.emit(Unit)
        } finally {
            _isRefreshing.value = false
        }
    }

    suspend fun updateAuth() {
        val session = sessionRepository.loadSession() ?: return
        if (binder.currentUserId != null && session.userId != binder.currentUserId) return
        binder.ensureConnected(session)
    }

    private fun scheduleAuthRecovery() {
        binder.scheduleAuthRecovery()
    }

    private fun scheduleSync() {
        debounceJob?.cancel()
        debounceJob = scope.launch {
            delay(SYNC_DEBOUNCE_MS)
            if (!networkMonitor.isOnline()) return@launch
            val session = sessionRepository.refreshIfNeeded(sessionRepository.loadSession()) ?: return@launch
            if (!sessionRepository.isAccessTokenUsable(session)) return@launch
            try {
                val elapsed = System.currentTimeMillis() - lastSyncAtMs
                if (elapsed < RATE_LIMIT_MS) {
                    delay(RATE_LIMIT_MS - elapsed)
                }
                refreshFromRemote(session)
            } catch (e: CancellationException) {
                throw e
            } catch (_: Exception) {
                // Best-effort; local cache remains authoritative offline.
            }
        }
    }

    private companion object {
        const val SYNC_DEBOUNCE_MS = 2_000L
        // Rate limiting: sync operations should be spaced out to avoid overwhelming network thread
        const val RATE_LIMIT_MS = 60_000L
    }
}
