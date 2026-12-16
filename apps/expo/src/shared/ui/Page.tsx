import type { Edge } from 'react-native-safe-area-context';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { PropsWithChildren, ReactNode } from 'react';
import { ScrollView, Text, RefreshControl, KeyboardAvoidingView, Platform } from 'react-native';
import { useUi } from './styles';
interface Props extends PropsWithChildren {
  title?: string;
  header?: ReactNode;
  edges?: Edge[];
  onRefresh?: () => void;
  refreshing?: boolean;
}
export function Page({ title, header, children, edges = [], onRefresh, refreshing }: Props) {
  const ui = useUi();
  return (
    <SafeAreaView edges={edges} style={ui.screen}>
      {header}
      <KeyboardAvoidingView
        style={ui.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={ui.screen}
          contentInsetAdjustmentBehavior="never"
          automaticallyAdjustContentInsets={false}
          automaticallyAdjustsScrollIndicatorInsets={false}
          automaticallyAdjustKeyboardInsets={false}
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
