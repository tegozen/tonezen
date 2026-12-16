import { useTheme } from '@/shared/theme';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MediaCover, ProgressLine, useUi } from '@/shared/ui';

import { useRowStyles } from './styles';
interface Props {
  title: string;
  meta: string;
  downloaded: boolean;
  percent: number;
  onPress: () => void;
}
export function BookListRow({ title, meta, downloaded, percent, onPress }: Props) {
  const rowStyles = useRowStyles();
  const ui = useUi();
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={rowStyles.row}>
      <View>
        <MediaCover title={title} style={{ width: 64, padding: 6 }} />
        {downloaded ? (
          <Ionicons
            name="checkmark-circle"
            size={18}
            color={colors.accent}
            style={rowStyles.check}
          />
        ) : null}
      </View>
      <View style={[ui.grow, { gap: 6 }]}>
        <Text numberOfLines={2} style={ui.heading}>
          {title}
        </Text>
        <Text numberOfLines={1} style={ui.muted}>
          {meta}
        </Text>
        <ProgressLine percent={percent} />
        <Text style={ui.muted}>{percent}%</Text>
      </View>
    </Pressable>
  );
}
