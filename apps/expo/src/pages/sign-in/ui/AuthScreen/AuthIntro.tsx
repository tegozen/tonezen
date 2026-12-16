import { useTheme } from '@/shared/theme';
import { Text, View } from 'react-native';
import { MediaCover, useUi } from '@/shared/ui';

export function AuthIntro() {
  const ui = useUi();
  const { colors } = useTheme();
  return (
    <View style={{ paddingTop: 20, gap: 18 }}>
      <Text style={[ui.title, { fontSize: 32, lineHeight: 40 }]}>Tonezen</Text>
      <Text style={ui.title}>Ваша библиотека, всегда офлайн</Text>
      <Text style={ui.text}>
        Скачивайте книги и музыку. Прогресс аудиокниг синхронизируется, когда вы онлайн.
      </Text>
      <View style={ui.row}>
        <Text style={[ui.muted, { color: colors.accent }]}>↓ Офлайн-воспроизведение</Text>
        <Text style={[ui.muted, { color: colors.warning }]}>↻ Синхронизация прогресса</Text>
      </View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: 12,
          gap: 14,
        }}
      >
        <MediaCover
          title="Любимые истории"
          style={{ width: 90, transform: [{ rotate: '-8deg' }], padding: 8 }}
        />
        <MediaCover title="Музыка" music style={{ width: 110, transform: [{ rotate: '6deg' }] }} />
      </View>
    </View>
  );
}
