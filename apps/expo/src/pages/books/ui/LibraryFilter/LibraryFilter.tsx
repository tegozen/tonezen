import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, FloatingSheet, SegmentedControl, useUi } from '@/shared/ui';
import { useStyles } from './styles';

interface Props {
  downloaded: boolean;
  recent: boolean;
  onApply: (downloaded: boolean, recent: boolean) => void;
  onClose: () => void;
}

export function LibraryFilter({ downloaded, recent, onApply, onClose }: Props) {
  const styles = useStyles();
  const ui = useUi();
  const [localOnly, setLocalOnly] = useState(downloaded);
  const [byRecent, setByRecent] = useState(recent);

  return (
    <FloatingSheet
      onClose={onClose}
      footer={(dismiss) => (
        <View style={styles.actions}>
          <View style={styles.action}>
            <Button title="Применить" onPress={() => dismiss(() => onApply(localOnly, byRecent))} />
          </View>
          <View style={styles.action}>
            <Button
              secondary
              title="Сбросить"
              onPress={() => dismiss(() => onApply(false, false))}
            />
          </View>
        </View>
      )}
    >
      <View style={styles.sheet}>
        <Text style={ui.heading}>Поиск и фильтр</Text>
        <SegmentedControl
          options={[
            { label: 'Все', value: 'all' },
            { label: 'Загруженные', value: 'downloaded' },
          ]}
          value={localOnly ? 'downloaded' : 'all'}
          onChange={(value) => setLocalOnly(value === 'downloaded')}
        />
        <Text style={ui.muted}>Сортировка</Text>
        <SegmentedControl
          options={[
            { label: 'Недавно слушали', value: 'recent' },
            { label: 'Название', value: 'title' },
          ]}
          value={byRecent ? 'recent' : 'title'}
          onChange={(value) => setByRecent(value === 'recent')}
        />
      </View>
    </FloatingSheet>
  );
}
