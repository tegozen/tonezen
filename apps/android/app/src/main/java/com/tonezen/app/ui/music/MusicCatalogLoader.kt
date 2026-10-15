package com.tonezen.app.ui.music

import com.tonezen.app.data.network.NetworkMonitor
import com.tonezen.app.data.remote.CatalogSyncRepository
import com.tonezen.app.data.remote.SessionRepository
import com.tonezen.app.domain.model.StoredSession
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

internal class MusicCatalogLoader(
    private val uiState: MutableStateFlow<MusicUiState>,
    private val scope: CoroutineScope,
    private val session: MusicPlaybackSession,
    private val sessionRepository: SessionRepository,
    private val catalogSyncRepository: CatalogSyncRepository,
    private val networkMonitor: NetworkMonitor,
    private val musicHandler: MusicHandler,
) {
    private val catalogLock = Mutex()
    private var ownerId: String? = null
    private var generation = 0L
    private var localLoaded = false
    private var reconcileJob: Job? = null

    fun refreshDownloads(reconcileLocalPaths: Boolean = false) {
        if (ownerId == null || (reconcileLocalPaths && reconcileJob?.isActive == true)) return
        val currentGeneration = generation
        val job = scope.launch {
            val downloadedTrackIds = musicHandler.resolveDownloadedTrackIdsForUi(reconcileLocalPaths)
            if (!isCurrent(currentGeneration)) return@launch
            val trackList = musicHandler.refreshMusicTrackListWithDownloadedIds(downloadedTrackIds)
            uiState.update { it.copy(musicTrackList = trackList) }
        }
        if (reconcileLocalPaths) reconcileJob = job
    }

    fun refreshLoadingState() {
        uiState.update {
            it.copy(
                isLoadingCatalog = !localLoaded ||
                    (it.musicTrackList.isEmpty() && networkMonitor.isOnline() && catalogSyncRepository.isRefreshing.value),
            )
        }
    }

    suspend fun loadMusicLibrary(sessionData: StoredSession?) {
        reconcileJob?.cancel()
        generation++
        ownerId = sessionData?.userId
        localLoaded = false
        session.musicCandidates = emptyList()
        session.musicBookIdByTrackId = emptyMap()
        session.musicLibraryTracks = emptyList()
        session.musicStartedInSession = false
        session.lastPrefetchSourceTrackId = null
        uiState.update { it.copy(isLoadingCatalog = true, musicTrackList = emptyList(), hasMusicBooks = false) }
        if (sessionData == null) {
            localLoaded = true
            uiState.update { it.copy(isLoadingCatalog = false) }
            return
        }
        reloadMusicCatalog()
        refreshDownloads(reconcileLocalPaths = true)
    }

    suspend fun reloadMusicCatalog() {
        val currentGeneration = generation
        catalogLock.withLock {
            if (!isCurrent(currentGeneration)) return@withLock
            musicHandler.reloadMusicCatalogData()
            val trackList = musicHandler.buildMusicTrackListForCatalogUpdate(
                rebuildMusic = true,
                reconcileLocalPaths = false,
            )
            if (!isCurrent(currentGeneration)) return@withLock
            localLoaded = true
            uiState.update {
                it.copy(musicTrackList = trackList, hasMusicBooks = session.musicCandidates.isNotEmpty())
            }
            refreshLoadingState()
        }
    }

    private fun isCurrent(expectedGeneration: Long): Boolean =
        generation == expectedGeneration && ownerId != null && sessionRepository.loadSession()?.userId == ownerId
}
