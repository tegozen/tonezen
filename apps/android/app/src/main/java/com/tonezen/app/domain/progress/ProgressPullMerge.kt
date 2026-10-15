package com.tonezen.app.domain.progress

import com.tonezen.app.domain.model.AudiobookProgress

data class ProgressPullMerge(
    val progress: AudiobookProgress,
    val pendingSync: Boolean,
)

fun mergePulledAudiobookProgress(
    local: AudiobookProgress?,
    remote: AudiobookProgress,
    pendingSync: Boolean,
    preferRemote: Boolean,
): ProgressPullMerge {
    if (local == null || (preferRemote && !pendingSync)) {
        return ProgressPullMerge(remote.copy(conflictChoiceKey = null), pendingSync = false)
    }
    val previous = ProgressMerger.getServerSnapshot(local)
    if (previous != null && previous.revision > remote.revision) return ProgressPullMerge(local, pendingSync)
    val snapshotChanged = previous == null || previous.trackId != remote.trackId ||
        previous.positionMs != remote.positionMs || previous.revision != remote.revision
    val choiceKey = if (snapshotChanged) null else local.conflictChoiceKey
    if (!pendingSync) {
        return ProgressPullMerge(remote.copy(conflictChoiceKey = choiceKey), pendingSync = false)
    }
    // A late pull only updates the snapshot once the user has made a local edit.
    return ProgressPullMerge(
        local.copy(
            serverTrackId = remote.trackId,
            serverPositionMs = remote.positionMs,
            serverRevision = remote.revision,
            revision = if (local.revision <= 0L) local.serverRevision ?: remote.revision else local.revision,
            conflictChoiceKey = choiceKey,
        ),
        pendingSync = true,
    )
}
