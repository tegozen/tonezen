// RNTP 5.13 imports the legacy path; RN 0.88 exposes these types through CodegenTypes.
// This declaration reuses React Native's real type and does not change native code.
declare module 'react-native/Libraries/Types/CodegenTypes' {
  import type { CodegenTypes } from 'react-native';
  export type UnsafeObject = CodegenTypes.UnsafeObject;
}
