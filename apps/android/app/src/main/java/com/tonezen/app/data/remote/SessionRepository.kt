package com.tonezen.app.data.remote

import com.tonezen.app.BuildConfig
import com.tonezen.app.data.local.SecureSessionStore
import com.tonezen.app.data.network.NetworkMonitor
import com.tonezen.app.domain.avatar.normalizeAvatarUrl
import com.tonezen.app.domain.model.StoredSession
import com.tonezen.app.domain.session.mergeProfileOnRefresh
import com.tonezen.app.domain.model.SessionState
import com.tonezen.app.domain.session.SessionManager
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Deferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.async
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

@Singleton
class SessionRepository @Inject constructor(
    private val sessionStore: SecureSessionStore,
    private val authRepository: AuthRepository,
    private val networkMonitor: NetworkMonitor,
    private val sessionManager: SessionManager,
) {
    private val loadScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val refreshLock = Mutex()
    private val sessionWriteLock = Mutex()
    private var refreshInFlight: Deferred<StoredSession?>? = null
    private var refreshOwner: StoredSession? = null
    private val _session = MutableStateFlow<StoredSession?>(null)
    val session: StateFlow<StoredSession?> = _session.asStateFlow()
    private val _isLoaded = MutableStateFlow(false)
    val isLoaded: StateFlow<Boolean> = _isLoaded.asStateFlow()
    val loadedSession: Flow<StoredSession?> = combine(isLoaded, session) { loaded, stored ->
        loaded to stored
    }.filter { it.first }.map { it.second }

    init {
        loadScope.launch {
            sessionWriteLock.withLock {
                if (!_isLoaded.value) {
                    _session.value = sessionStore.load()?.let(::withClientAvatarUrl)
                    _isLoaded.value = true
                }
            }
        }
    }

    fun loadSession(): StoredSession? = _session.value

    fun isAccessTokenUsable(session: StoredSession? = loadSession()): Boolean {
        if (session == null) return false
        return sessionManager.isAccessTokenUsable(session)
    }

    suspend fun saveSession(session: StoredSession) = sessionWriteLock.withLock {
        persistSession(session)
    }

    private suspend fun persistSession(session: StoredSession) {
        val normalized = withClientAvatarUrl(session)
        sessionStore.save(normalized)
        _session.value = normalized
        _isLoaded.value = true
    }

    suspend fun clearSession() = sessionWriteLock.withLock {
        sessionStore.clear()
        _session.value = null
        _isLoaded.value = true
    }

    fun resolveState(session: StoredSession?): SessionState =
        sessionManager.resolveState(session, networkMonitor.isOnline())

    suspend fun refreshIfNeeded(session: StoredSession?): StoredSession? {
        if (session == null) return null
        return coalescedRefresh(force = false)
    }

    suspend fun enrichProfileMetadataIfMissing(session: StoredSession?): StoredSession? {
        if (session == null) return null
        if (session.memberSinceEpochMs != null) return session
        if (!networkMonitor.isOnline()) return session
        return coalescedRefresh(force = true)
    }

    private suspend fun coalescedRefresh(force: Boolean): StoredSession? {
        val deferred = refreshLock.withLock {
            val session = loadSession() ?: return null
            refreshInFlight?.takeIf {
                it.isActive && refreshOwner?.userId == session.userId &&
                    refreshOwner?.refreshToken == session.refreshToken
            } ?: run {
                if (!needsRefresh(session, force)) return session
                loadScope.async { performRefresh(session) }.also {
                    refreshOwner = session
                    refreshInFlight = it
                }
            }
        }
        return try {
            deferred.await()
        } finally {
            refreshLock.withLock {
                if (refreshInFlight == deferred && deferred.isCompleted) {
                    refreshInFlight = null
                    refreshOwner = null
                }
            }
        }
    }

    private fun needsRefresh(session: StoredSession, force: Boolean): Boolean {
        if (force) return true
        return sessionManager.shouldRefresh(session, networkMonitor.isOnline()) ||
            (networkMonitor.isOnline() && sessionManager.isExpired(session))
    }

    private suspend fun performRefresh(session: StoredSession): StoredSession? {
        val userId = session.userId
        if (!networkMonitor.isOnline()) return session
        return try {
            val refreshed = authRepository.refreshSession(session.refreshToken)
            sessionWriteLock.withLock {
                currentCoroutineContext().ensureActive()
                val current = loadSession()
                if (current == null || current.userId != userId || current.refreshToken != session.refreshToken) {
                    return@withLock current
                }
                val merged = mergeProfileOnRefresh(current, refreshed)
                persistSession(merged)
                merged
            }
        } catch (e: RemoteHttpException) {
            if (networkMonitor.isOnline() && e.isInvalidRefreshToken) {
                sessionWriteLock.withLock {
                    val current = loadSession()
                    if (current != null && current.userId == userId && current.refreshToken == session.refreshToken) {
                        sessionStore.clear()
                        _session.value = null
                    }
                    loadSession()
                }
            } else {
                loadSession() ?: session
            }
        } catch (e: CancellationException) {
            throw e
        } catch (_: Exception) {
            loadSession() ?: session
        }
    }

    private fun withClientAvatarUrl(session: StoredSession): StoredSession {
        val avatarUrl = normalizeAvatarUrl(session.avatarUrl, BuildConfig.BASE_URL) ?: return session
        if (avatarUrl == session.avatarUrl) return session
        return session.copy(avatarUrl = avatarUrl)
    }
}
