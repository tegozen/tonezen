package com.tonezen.app.ui.library

import com.tonezen.app.data.network.NetworkMonitor
import com.tonezen.app.data.remote.CatalogSyncRepository
import com.tonezen.app.data.remote.ProfileSyncRepository
import com.tonezen.app.data.remote.ProgressSyncRepository
import com.tonezen.app.data.remote.SessionRepository
import com.tonezen.app.domain.model.StoredSession
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

internal class LibraryStartupSync(
    private val scope: CoroutineScope,
    private val sessionRepository: SessionRepository,
    private val progressSyncRepository: ProgressSyncRepository,
    private val profileSyncRepository: ProfileSyncRepository,
    private val catalogSyncRepository: CatalogSyncRepository,
    private val networkMonitor: NetworkMonitor,
    private val onCatalogRefreshFinished: () -> Unit,
) {
    var ownerScope: CoroutineScope? = null
        private set
    private var ownerId: String? = null
    private var catalogJob: Job? = null

    fun bindUser(session: StoredSession?): CoroutineScope? {
        ownerScope?.cancel()
        catalogJob = null
        catalogSyncRepository.stop()
        profileSyncRepository.stop()
        if (ownerId != null || session == null) progressSyncRepository.stop()
        ownerId = session?.userId
        ownerScope = session?.let {
            CoroutineScope(scope.coroutineContext + SupervisorJob(scope.coroutineContext[Job]))
        }
        progressSyncRepository.bindUser(session)
        return ownerScope
    }

    fun refreshOnlineSession(): Job? {
        val owner = ownerScope ?: return null
        val session = sessionRepository.loadSession()?.takeIf { it.userId == ownerId } ?: return null
        if (!networkMonitor.isOnline()) return null
        val progressJob = progressSyncRepository.start(session)
        if (catalogJob?.isActive == true) return progressJob
        catalogJob = owner.launch {
            try {
                val refreshed = sessionRepository.refreshIfNeeded(session) ?: return@launch
                ensureActive()
                if (sessionRepository.loadSession()?.userId != session.userId) return@launch
                catalogSyncRepository.start(refreshed)
                profileSyncRepository.start(refreshed)
                catalogSyncRepository.refreshFromRemote(refreshed)
            } catch (e: CancellationException) {
                throw e
            } catch (_: Exception) {
                // The shell uses the local catalog while synchronization is unavailable.
            } finally {
                if (isActive && sessionRepository.loadSession()?.userId == session.userId) {
                    onCatalogRefreshFinished()
                }
            }
        }
        return progressJob
    }
}
