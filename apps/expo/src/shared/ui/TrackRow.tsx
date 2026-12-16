import { useTheme } from '../theme';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { IconButton } from './IconButton';
import { ActionMenu } from './ActionMenu';
import { ProgressLine } from './ProgressLine';
import { useUi } from './styles';

interface Props {
  track: {
    title: string | null;
    filename: string;
    artist?: string | null;
    duration_ms: number | null;
  };
  download?: { state: string; total: number; bytes: number; error?: string };
  onPlay: () => void;
  onDownload: () => void;
  onMark?: () => void;
  onUnmark?: () => void;
  onRemove?: () => void;
  progress?: number;
  active?: boolean;
}
export function TrackRow({
  track,
  download,
  onPlay,
  onDownload,
  onMark,
  onUnmark,
  onRemove,
  progress,
  active,
}: Props) {
  const ui = useUi();
  const { colors } = useTheme();
  const percentage =
    download?.state === 'active' && download.total > 0
      ? Math.floor((download.bytes / download.total) * 100)
      : null;
  return (
    <View style={{ borderBottomWidth: 1, borderColor: colors.border, paddingVertical: 12, gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pressable
          accessibilityRole="button"
          onPress={onPlay}
          style={[ui.grow, { gap: 4, paddingVertical: 8 }]}
        >
          <Text
            numberOfLines={2}
            style={[ui.text, { fontWeight: '600' }, active && { color: colors.accent }]}
          >
            {track.title ?? track.filename}
          </Text>
          <Text numberOfLines={1} style={ui.muted}>
            {track.artist ? `${track.artist} · ` : ''}
            {track.duration_ms ? `${Math.floor(track.duration_ms / 60000)} мин` : ''}
          </Text>
        </Pressable>
        {download?.state === 'done' ? (
          <Ionicons
            accessibilityLabel="Скачано"
            name="checkmark-circle"
            size={20}
            color={colors.accent}
          />
        ) : percentage !== null ? (
          <Text style={ui.muted}>{percentage}%</Text>
        ) : (
          <IconButton
            icon={
              download?.state === 'queued' || download?.state === 'active'
                ? 'time-outline'
                : 'download-outline'
            }
            label={download?.state === 'queued' ? 'В очереди' : 'Скачать'}
            disabled={download?.state === 'queued' || download?.state === 'active'}
            onPress={onDownload}
          />
        )}
        {onMark || onRemove || onUnmark ? (
          <ActionMenu
            label="Действия с треком"
            actions={[
              ...(onMark ? [{ title: 'Отметить прослушанным', onPress: onMark }] : []),
              ...(onUnmark ? [{ title: 'Отметить непрослушанным', onPress: onUnmark }] : []),
              ...(onRemove && download?.state === 'done'
                ? [{ title: 'Удалить загрузку', onPress: onRemove, destructive: true }]
                : []),
            ]}
          />
        ) : null}
      </View>
      {progress !== undefined ? <ProgressLine percent={progress} /> : null}
      {download?.state === 'error' ? (
        <Text style={ui.error}>{download.error ?? 'Ошибка загрузки'}</Text>
      ) : null}
    </View>
  );
}
