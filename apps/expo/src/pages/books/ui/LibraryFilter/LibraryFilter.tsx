import { SafeAreaView } from 'react-native-safe-area-context';
import { ToastHost } from '@/shared/toast';
import { useState } from 'react';
import { Modal, Text, View } from 'react-native';
import { Button, ChoiceChip, useUi } from '@/shared/ui';
import { useStyles } from './styles';
interface Props {
  visible: boolean;
  downloaded: boolean;
  recent: boolean;
  onApply: (downloaded: boolean, recent: boolean) => void;
  onClose: () => void;
}
export function LibraryFilter({ visible, downloaded, recent, onApply, onClose }: Props) {
  const styles = useStyles();
  const ui = useUi();
  const [localOnly, setLocalOnly] = useState(downloaded);
  const [byRecent, setByRecent] = useState(recent);
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <ToastHost active={visible} />
        <SafeAreaView edges={['bottom']} style={styles.sheet}>
          <Text style={ui.heading}>Поиск и фильтр</Text>
          <View style={ui.row}>
            <ChoiceChip title="Все" selected={!localOnly} onPress={() => setLocalOnly(false)} />
            <ChoiceChip
              title="Загруженные"
              selected={localOnly}
              onPress={() => setLocalOnly(true)}
            />
          </View>
          <Text style={ui.muted}>Сортировка</Text>
          <View style={ui.row}>
            <ChoiceChip
              title="Недавно слушали"
              selected={byRecent}
              onPress={() => setByRecent(true)}
            />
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
          <Button
            title="Применить"
            onPress={() => {
              onApply(localOnly, byRecent);
              onClose();
            }}
          />
          <Button secondary title="Отмена" onPress={onClose} />
        </SafeAreaView>
      </View>
    </Modal>
  );
}
