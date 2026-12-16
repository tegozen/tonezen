import { useTheme } from '../theme';
import { useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import type { TextInputProps, TextInputInstance } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { FloatingLabel } from './FloatingLabel';
import { useFieldStyles } from './fieldStyles';
interface Props extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  secure?: boolean;
  email?: boolean;
  error?: string;
  helperText?: string;
}
export function Field({
  label,
  value,
  onChangeText,
  secure,
  email,
  error,
  helperText,
  editable = true,
  multiline,
  onFocus,
  onBlur,
  style,
  ...props
}: Props) {
  const styles = useFieldStyles();
  const { colors, mode } = useTheme();
  const input = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.group}>
      <Pressable
        accessible={false}
        onPress={() => input.current?.focus()}
        disabled={!editable}
        style={[
          styles.surface,
          focused && styles.focused,
          !!error && styles.invalid,
          !editable && styles.disabled,
        ]}
      >
        <View style={styles.content}>
          <FloatingLabel
            label={label}
            raised={focused || value.length > 0}
            focused={focused}
            invalid={!!error}
          />
          <TextInput
            keyboardAppearance={mode}
            autoCorrect={false}
            spellCheck={false}
            autoCapitalize={email || secure ? 'none' : 'sentences'}
            keyboardType={email ? 'email-address' : 'default'}
            autoComplete={email ? 'email' : secure ? 'current-password' : undefined}
            {...props}
            ref={input}
            accessibilityLabel={props.accessibilityLabel ?? label}
            accessibilityHint={error ?? helperText}
            value={value}
            onChangeText={onChangeText}
            editable={editable}
            secureTextEntry={!!secure && !visible}
            multiline={multiline}
            selectionColor={colors.accent}
            underlineColorAndroid="transparent"
            onFocus={(event) => {
              setFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setFocused(false);
              onBlur?.(event);
            }}
            style={[styles.input, multiline && styles.multiline, style]}
          />
        </View>
        {secure ? (
          <Pressable
            accessibilityRole="button"
            disabled={!editable}
            accessibilityLabel={visible ? 'Скрыть пароль' : 'Показать пароль'}
            onPress={() => setVisible((previous) => !previous)}
            style={styles.accessory}
          >
            <Ionicons
              name={visible ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color={colors.muted}
            />
          </Pressable>
        ) : null}
      </Pressable>
      {error || helperText ? (
        <Text
          accessibilityRole={error ? 'alert' : undefined}
          style={[styles.message, !!error && styles.error]}
        >
          {error ?? helperText}
        </Text>
      ) : null}
    </View>
  );
}
