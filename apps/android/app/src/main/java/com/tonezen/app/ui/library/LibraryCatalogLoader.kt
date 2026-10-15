package com.tonezen.app.ui.library

import com.tonezen.app.data.local.CatalogRepository
import com.tonezen.app.data.network.NetworkMonitor
import com.tonezen.app.data.remote.CatalogSyncRepository
import com.tonezen.app.data.remote.ProfileSyncRepository
import com.tonezen.app.data.remote.ProgressSyncRepository
import com.tonezen.app.data.remote.ProgressSyncRepository.Companion.SPLASH_PULL_TIMEOUT_MS
import com.tonezen.app.data.remote.SessionRepository
import com.tonezen.app.domain.model.Book
import com.tonezen.app.domain.model.Cycle
import com.tonezen.app.domain.model.StoredSession
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull

internal class LibraryCatalogLoader(
    private val uiState: MutableStateFlow<LibraryUiState>,
    scope: CoroutineScope,
    private val catalogRepository: CatalogRepository,
    catalogSyncRepository: CatalogSyncRepository,
    private val sessionRepository: SessionRepository,
    private val progressSyncRepository: ProgressSyncRepository,
    profileSyncRepository: ProfileSyncRepository,
    private val networkMonitor: NetworkMonitor,
    private val cycleHandler: LibraryCycleHandler,
) {
    private var localReady = false
    private var catalogRefreshJob: Job? = null
    private val startup = LibraryStartupSync(
        scope, sessionRepository, progressSyncRepository, profileSyncRepository, catalogSyncRepository,
        networkMonitor, onCatalogRefreshFinished = { uiState.update { it.copy(isLoadingCatalog = false) } },
    )

    fun refreshSessionState(sessionData: StoredSession?) {
        uiState.update { it.copy(sessionState = sessionRepository.resolveState(sessionData)) }
    }

    fun refreshOnlineSession(): Job? = if (localReady) startup.refreshOnlineSession() else null

    fun refreshDownloads() {
        startup.ownerScope?.launch {
            val books = uiState.value.books
            val downloaded = withContext(Dispatchers.IO) { catalogRepository.downloadedBookIds(books) }
            uiState.update { it.copy(downloadedBookIds = downloaded) }
            cycleHandler.refreshCycleCardStates(uiState.value.cycles, downloaded)
        }
    }

    suspend fun loadLibrary(sessionData: StoredSession?) {
        localReady = false
        val ownerScope = startup.bindUser(sessionData)
        uiState.update {
            LibraryUiState(
                isSessionLoaded = it.isSessionLoaded,
                isNetworkOnline = networkMonitor.isOnline(),
                sessionState = sessionRepository.resolveState(sessionData),
                filter = it.filter,
            )
        }
        if (sessionData == null || ownerScope == null) {
            uiState.update { it.copy(isLoadingCatalog = false, isBootstrapComplete = true) }
            return
        }
        withContext(Dispatchers.IO) { progressSyncRepository.prepareHydrateFromLocalCache() }
        val (books, cycles) = withContext(Dispatchers.IO) { loadLocalCatalogProgressively(catalogRepository) }
        val hasLocalCatalog = books.isNotEmpty() || cycles.isNotEmpty()
        updateCatalog(books, cycles, markInitialLocalCatalogShown = hasLocalCatalog, refreshCards = false)
        localReady = true
        if (hasLocalCatalog || !networkMonitor.isOnline()) {
            uiState.update { it.copy(isLoadingCatalog = false, isBootstrapComplete = true) }
        }

        val progressJob = refreshOnlineSession()
        if (!uiState.value.isBootstrapComplete) {
            // Only wait for a sibling job: a blocking HTTP call cannot extend the shell's budget.
            withTimeoutOrNull(SPLASH_PULL_TIMEOUT_MS) { progressJob?.join() }
            uiState.update { it.copy(isBootstrapComplete = true) }
        }
        refreshDownloads()
    }

    fun reloadCatalogFromLocal() {
        val ownerScope = startup.ownerScope ?: return
        catalogRefreshJob?.cancel()
        catalogRefreshJob = ownerScope.launch {
            val (books, cycles) = withContext(Dispatchers.IO) { loadLocalCatalogProgressively(catalogRepository) }
            updateCatalog(books, cycles)
            if (books.isNotEmpty() || cycles.isNotEmpty()) {
                uiState.update { it.copy(isLoadingCatalog = false) }
            }
        }
    }

    private suspend fun updateCatalog(
        books: List<Book>,
        cycles: List<Cycle>,
        markInitialLocalCatalogShown: Boolean = false,
        refreshCards: Boolean = true,
    ) {
        val current = uiState.value
        if (current.hasShownInitialLocalCatalog && current.books.isNotEmpty() && current.cycles.isNotEmpty() &&
            books.isEmpty() && cycles.isEmpty()
        ) return
        val downloaded = withContext(Dispatchers.IO) { catalogRepository.downloadedBookIds(books) }
        uiState.update {
            it.copy(
                books = books,
                cycles = cycles,
                downloadedBookIds = downloaded,
                hasShownInitialLocalCatalog = it.hasShownInitialLocalCatalog || markInitialLocalCatalogShown,
            )
        }
        if (refreshCards) cycleHandler.refreshCycleCardStates(cycles, downloaded)
    }
}
