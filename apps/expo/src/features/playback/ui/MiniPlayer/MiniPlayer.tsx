import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useActiveMediaItem, useIsPlaying, useProgress } from '@rntp/player';
import { useAction } from '@/shared/lib';
import { pause, resume } from '../../model/commands';
import { NowPlaying } from '../NowPlaying/NowPlaying';
import { IconButton, MediaCover, ProgressLine } from '@/shared/ui';
import { useStyles } from './styles';
export function MiniPlayer() {
  const styles = useStyles();
  const item = useActiveMediaItem();
  const playing = useIsPlaying();
  const progress = useProgress();
  const action = useAction();
  const [expanded, setExpanded] = useState(false);
  if (!item) return null;
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Открыть плеер"
          style={styles.info}
          onPress={() => setExpanded(true)}
        >
          <MediaCover
            title={item.title ?? 'Аудио'}
            music
            style={{ width: 44, height: 44, padding: 8 }}
          />
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={styles.title}>
              {item.title}
            </Text>
            <Text numberOfLines={1} style={styles.meta}>
              {item.artist ?? 'Сейчас играет'}
            </Text>
          </View>
        </Pressable>
        <IconButton
          filled
          icon={playing ? 'pause' : 'play'}
          label={playing ? 'Пауза' : 'Воспроизвести'}
          onPress={() => action.mutate(playing ? pause : resume)}
        />
      </View>
      <ProgressLine
        percent={progress.duration ? (progress.position / progress.duration) * 100 : 0}
      />
      <NowPlaying visible={expanded} onClose={() => setExpanded(false)} />
    </View>
  );
}
