import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing, useTheme } from '@/shared/theme';
import { Field, Button, Card, Notice, useUi } from '@/shared/ui';
import { useAuthForm } from '../../model/useAuthForm';
import { AuthIntro } from './AuthIntro';
export default function AuthScreen() {
  const ui = useUi();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { values, mode, verified, sent, action, change, changeMode, submit, verify } =
    useAuthForm();
  return (
    <View style={ui.screen}>
      <KeyboardAvoidingView
        style={ui.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={ui.screen}
          contentInsetAdjustmentBehavior="never"
          automaticallyAdjustContentInsets={false}
          automaticallyAdjustKeyboardInsets={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          contentContainerStyle={{
            paddingHorizontal: spacing.md,
            paddingTop: insets.top + spacing.compact,
            paddingBottom: insets.bottom + spacing.xxl,
            gap: spacing.compact,
          }}
        >
          <AuthIntro />
          <Card>
            <Text style={ui.heading}>
              {mode === 'login'
                ? 'Вход в аккаунт'
                : mode === 'signup'
                  ? 'Создать аккаунт'
                  : 'Восстановление пароля'}
            </Text>
            {mode === 'signup' ? (
              <>
                <Field
                  label="Код приглашения"
                  value={values.invite}
                  error={action.errors.invite}
                  editable={!action.isPending}
                  onChangeText={(value) => change('invite', value)}
                />
                <Button
                  secondary
                  title={verified ? 'Код проверен' : 'Проверить код'}
                  disabled={action.isPending}
                  onPress={verify}
                />
                <Field
                  label="Имя"
                  value={values.name}
                  error={action.errors.name}
                  editable={!action.isPending}
                  onChangeText={(value) => change('name', value)}
                />
              </>
            ) : null}
            <Field
              label="Электронная почта"
              email
              value={values.email}
              error={action.errors.email}
              editable={!action.isPending}
              onChangeText={(value) => change('email', value)}
            />
            {mode !== 'recovery' ? (
              <Field
                label="Пароль"
                secure
                value={values.password}
                error={action.errors.password}
                editable={!action.isPending}
                onChangeText={(value) => change('password', value)}
              />
            ) : (
              <Text style={ui.muted}>Отправим ссылку для восстановления доступа на вашу почту.</Text>
            )}
            {mode === 'signup' ? (
              <Field
                label="Повторите пароль"
                secure
                value={values.confirmation}
                error={action.errors.confirmation}
                editable={!action.isPending}
                onChangeText={(value) => change('confirmation', value)}
              />
            ) : null}
            <Button
              title={
                mode === 'login' ? 'Войти' : mode === 'signup' ? 'Создать аккаунт' : 'Отправить ссылку'
              }
              loading={action.isPending}
              onPress={submit}
            />
            {sent ? <Notice message="Если адрес зарегистрирован, письмо отправлено." /> : null}
            {mode === 'login' ? (
              <Button
                secondary
                title="Создать аккаунт"
                onPress={() => changeMode('signup')}
                disabled={action.isPending}
              />
            ) : (
              <Button
                secondary
                title="Назад ко входу"
                onPress={() => changeMode('login')}
                disabled={action.isPending}
              />
            )}
          </Card>
          {mode === 'login' ? (
            <View style={{ alignItems: 'center', paddingTop: spacing.xs }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Забыли пароль?"
                disabled={action.isPending}
                onPress={() => changeMode('recovery')}
                style={({ pressed }) => ({
                  minHeight: 44,
                  paddingHorizontal: spacing.md,
                  justifyContent: 'center',
                  opacity: action.isPending ? 0.45 : pressed ? 0.75 : 1,
                })}
              >
                <Text style={[ui.text, { color: colors.accent }]}>Забыли пароль?</Text>
              </Pressable>
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
