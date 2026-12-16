import { useTheme } from '@/shared/theme';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { IconButton, MediaCover, useUi } from '@/shared/ui';

interface Props {
  title: string;
  count: number;
  index: number;
  percent: number;
  downloaded: boolean;
  disabled: boolean;
  active: boolean;
  playing: boolean;
  resumeLabel?: string;
  onOpen: () => void;
  onPlay: () => void;
}
export function CycleCard({
  title,
  count,
  index,
  percent,
  downloaded,
  disabled,
  active,
  playing,
  onOpen,
  onPlay,
  resumeLabel,
}: Props) {
  const ui = useUi();
  const { colors } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        width: '100%',
        paddingLeft: index % 2 === 1 ? 6 : 0,
        paddingRight: index % 2 === 0 ? 6 : 0,
      }}
    >
      <View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${title}, книг: ${count}`}
          onPress={onOpen}
        >
          <MediaCover title={title} style={{ paddingBottom: 64 }} />
        </Pressable>
        {downloaded ? (
          <View style={{ position: 'absolute', top: 10, left: 10 }}>
            <Ionicons name="checkmark-circle" size={20} color={colors.accent} />
          </View>
        ) : null}
        <View pointerEvents="none" style={{ position: 'absolute', bottom: 14, left: 12 }}>
          <Text numberOfLines={1} style={[ui.muted, { maxWidth: 90 }]}>
            {resumeLabel ?? `${count} книг`}
          </Text>
          <Text style={ui.heading}>{percent}%</Text>
        </View>
        <View style={{ position: 'absolute', bottom: 8, right: 8 }}>
          <IconButton
            filled
            icon={active && playing ? 'pause' : 'play'}
            label={active && playing ? `Приостановить ${title}` : `Воспроизвести ${title}`}
            disabled={disabled}
            onPress={onPlay}
          />
        </View>
      </View>
    </View>
  );
}
