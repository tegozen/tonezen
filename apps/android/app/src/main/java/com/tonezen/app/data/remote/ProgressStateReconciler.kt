package com.tonezen.app.data.remote

import com.tonezen.app.data.local.AudiobookProgressEntity
import com.tonezen.app.data.local.ProgressRepository
import com.tonezen.app.data.local.toDomain
import com.tonezen.app.data.local.toEntity
import com.tonezen.app.data.local.toProgressEntity
import com.tonezen.app.data.remote.progress.ProgressCasConflictException
import com.tonezen.app.data.remote.progress.ProgressRemoteApi
import com.tonezen.app.domain.model.AudiobookProgress
import com.tonezen.app.domain.progress.ProgressMerger
import com.tonezen.app.domain.progress.mergePulledAudiobookProgress
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

@Singleton
internal class ProgressStateReconciler @Inject constructor(
    private val progressRemoteApi: ProgressRemoteApi,
    private val progressRepository: ProgressRepository,
) {
    private val mutationLock = Mutex()
    private val mutableUpdates = MutableSharedFlow<AudiobookProgress>(extraBufferCapacity = 8)
    val updates: SharedFlow<AudiobookProgress> = mutableUpdates.asSharedFlow()

    private val mutableLastSyncAtEpochMs = MutableStateFlow<Long?>(null)
    val lastSyncAtEpochMs: StateFlow<Long?> = mutableLastSyncAtEpochMs.asStateFlow()

    suspend fun saveLocal(
        progress: AudiobookProgress,
        pendingSync: Boolean,
    ): AudiobookProgressEntity? = mutationLock.withLock {
        val userId = progressRepository.activeUserId ?: return@withLock null
        val existing = progressRepository.getProgressEntity(progress.bookId)
        val alignedRevision = ProgressMerger.alignedClientRevision(
            playHeadRevision = existing?.revision ?: progress.revision,
            serverRevision = existing?.serverRevision,
        )
        val withServerSnapshot = progress.copy(
            revision = alignedRevision,
            serverTrackId = existing?.serverTrackId,
            serverPositionMs = existing?.serverPositionMs,
            serverRevision = existing?.serverRevision,
            conflictChoiceKey = existing?.conflictChoiceKey,
        )
        val snapshot = ProgressMerger.getServerSnapshot(withServerSnapshot)
        val nextChoiceKey = if (
            snapshot != null &&
            ProgressMerger.hasConflict(withServerSnapshot, snapshot) &&
            !existing?.conflictChoiceKey.isNullOrBlank()
        ) {
            ProgressMerger.conflictChoiceKey(withServerSnapshot, snapshot)
        } else {
            null
        }
        val entity = withServerSnapshot.copy(conflictChoiceKey = nextChoiceKey).toEntity(userId, pendingSync)
        persistAndEmit(entity)
        entity
    }

    suspend fun chooseLocal(bookId: String): ProgressLocalChoice? = mutationLock.withLock {
        val local = progressRepository.getProgressEntity(bookId) ?: return@withLock null
        val snapshot = ProgressMerger.getServerSnapshot(local.toDomain())
            ?: return@withLock ProgressLocalChoice(local, shouldPush = false)
        val updated = local.copy(
            conflictChoiceKey = ProgressMerger.conflictChoiceKey(local.toDomain(), snapshot),
            pendingSync = true,
        )
        persistAndEmit(updated)
        ProgressLocalChoice(updated, shouldPush = true)
    }

    suspend fun chooseServer(bookId: String): AudiobookProgress? = mutationLock.withLock {
        val local = progressRepository.getProgressEntity(bookId) ?: return@withLock null
        val snapshot = ProgressMerger.getServerSnapshot(local.toDomain()) ?: return@withLock local.toDomain()
        val applied = local.copy(
            trackId = snapshot.trackId,
            positionMs = snapshot.positionMs,
            revision = snapshot.revision,
            serverTrackId = snapshot.trackId,
            serverPositionMs = snapshot.positionMs,
            serverRevision = snapshot.revision,
            pendingSync = false,
            conflictChoiceKey = ProgressMerger.conflictChoiceKey(local.toDomain(), snapshot),
        )
        persistAndEmit(applied)
        applied.toDomain()
    }

    suspend fun push(accessToken: String, entity: AudiobookProgressEntity) {
        if (progressRepository.activeUserId != entity.userId) return
        val repaired = repairStuckRevision(entity)
        if (repaired.userId != entity.userId || progressRepository.activeUserId != entity.userId) return
        if (!ProgressMerger.canAutoFlush(repaired.toDomain())) return
        try {
            pushOnce(accessToken, repaired)
        } catch (conflict: ProgressCasConflictException) {
            if (progressRepository.activeUserId != entity.userId) return
            val remote = conflict.remote ?: return
            applyRemote(remote.toProgressEntity(repaired.userId))
            retryAfterConflict(accessToken, repaired.bookId, repaired.userId)
        }
    }

    suspend fun applyRemote(remoteEntity: AudiobookProgressEntity, preferRemote: Boolean = false) = mutationLock.withLock {
        applyRemoteLocked(remoteEntity, preferRemote)
    }

    private suspend fun applyRemoteLocked(remoteEntity: AudiobookProgressEntity, preferRemote: Boolean = false) {
        if (progressRepository.activeUserId != remoteEntity.userId) return
        val local = progressRepository.getProgressEntity(remoteEntity.bookId)
        val merged = mergePulledAudiobookProgress(
            local = local?.toDomain(),
            remote = remoteEntity.toDomain(),
            pendingSync = local?.pendingSync == true,
            preferRemote = preferRemote,
        )
        persistAndEmit(merged.progress.toEntity(remoteEntity.userId, merged.pendingSync))
    }

    suspend fun repairStuckRevision(entity: AudiobookProgressEntity): AudiobookProgressEntity = mutationLock.withLock {
        if (progressRepository.activeUserId != entity.userId) return@withLock entity
        val latest = progressRepository.getProgressEntity(entity.bookId) ?: return@withLock entity
        if (latest.userId != entity.userId) return@withLock entity
        val aligned = ProgressMerger.alignedClientRevision(latest.revision, latest.serverRevision)
        if (aligned == latest.revision) return@withLock latest
        latest.copy(revision = aligned).also { persistAndEmit(it) }
    }

    fun markSynced() {
        mutableLastSyncAtEpochMs.value = System.currentTimeMillis()
    }

    private suspend fun retryAfterConflict(accessToken: String, bookId: String, userId: String) {
        if (progressRepository.activeUserId != userId) return
        val latest = progressRepository.getProgressEntity(bookId) ?: return
        if (latest.userId != userId) return
        val repaired = repairStuckRevision(latest)
        if (!repaired.pendingSync || !ProgressMerger.canAutoFlush(repaired.toDomain())) return
        try {
            pushOnce(accessToken, repaired)
        } catch (e: CancellationException) {
            throw e
        } catch (_: Exception) {
            // Keep pending until a later flush.
        }
    }

    private suspend fun pushOnce(accessToken: String, entity: AudiobookProgressEntity) {
        currentCoroutineContext().ensureActive()
        if (progressRepository.activeUserId != entity.userId) return
        val serverEntity = progressRemoteApi.pushProgress(
            accessToken,
            entity.bookId,
            entity.toDomain(),
            entity.serverRevision ?: entity.revision,
        ).toProgressEntity(entity.userId)
        mutationLock.withLock {
            if (progressRepository.activeUserId != entity.userId) return@withLock
            val latest = progressRepository.getProgressEntity(entity.bookId)
            if (latest == entity) {
                persistAndEmit(serverEntity.copy(pendingSync = false))
            } else {
                applyRemoteLocked(serverEntity)
            }
            markSynced()
        }
    }

    private suspend fun persistAndEmit(entity: AudiobookProgressEntity) {
        currentCoroutineContext().ensureActive()
        if (progressRepository.activeUserId != entity.userId) return
        progressRepository.upsertProgressEntity(entity)
        if (progressRepository.activeUserId == entity.userId) mutableUpdates.emit(entity.toDomain())
    }
}

internal data class ProgressLocalChoice(
    val entity: AudiobookProgressEntity,
    val shouldPush: Boolean,
)
