import { SafeAreaView } from 'react-native-safe-area-context';
import type { PropsWithChildren, ReactNode } from 'react';
import { ScrollView, Text, RefreshControl, KeyboardAvoidingView, Platform } from 'react-native';
import { useUi } from './styles';
interface Props extends PropsWithChildren {
  title?: string;
  header?: ReactNode;
  safeArea?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
}
export function Page({ title, header, children, safeArea, onRefresh, refreshing }: Props) {
  const ui = useUi();
  return (
    <SafeAreaView edges={safeArea ? ['top', 'bottom'] : []} style={ui.screen}>
      {header}
      <KeyboardAvoidingView
        style={ui.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          refreshControl={
            onRefresh ? (
              <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} />
            ) : undefined
          }
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={ui.content}
        >
          {title ? <Text style={ui.title}>{title}</Text> : null}
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
