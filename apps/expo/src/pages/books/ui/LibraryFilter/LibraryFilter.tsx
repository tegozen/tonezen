import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, ChoiceChip, useUi } from '@/shared/ui';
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
    <View style={styles.sheet}>
      <Text style={ui.heading}>Поиск и фильтр</Text>
      <View style={ui.row}>
        <ChoiceChip title="Все" selected={!localOnly} onPress={() => setLocalOnly(false)} />
        <ChoiceChip title="Загруженные" selected={localOnly} onPress={() => setLocalOnly(true)} />
      </View>
      <Text style={ui.muted}>Сортировка</Text>
      <View style={ui.row}>
        <ChoiceChip title="Недавно слушали" selected={byRecent} onPress={() => setByRecent(true)} />
        <ChoiceChip title="Название" selected={!byRecent} onPress={() => setByRecent(false)} />
      </View>
      <Button
        secondary
        title="Сбросить"
        onPress={() => {
          setLocalOnly(false);
          setByRecent(false);
        }}
      />
      <View style={styles.actions}>
        <View style={styles.action}>
          <Button title="Применить" onPress={() => onApply(localOnly, byRecent)} />
        </View>
        <View style={styles.action}>
          <Button secondary title="Отмена" onPress={onClose} />
        </View>
      </View>
    </View>
  );
}
