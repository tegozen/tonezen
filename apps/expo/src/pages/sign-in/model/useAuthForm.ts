import { useState } from 'react';
import { login, signup, recoverPassword, verifyInvite } from '@/shared/auth';
import { useFormAction, validateFields, required, emailError, passwordError } from '@/shared/lib';
export type AuthMode = 'login' | 'signup' | 'recovery';
export function useAuthForm() {
  const [values, setValues] = useState({
    email: '',
    password: '',
    confirmation: '',
    invite: '',
    name: '',
  });
  const [mode, setMode] = useState<AuthMode>('login');
  const [verified, setVerified] = useState(false);
  const [sent, setSent] = useState(false);
  const action = useFormAction();
  const change = (field: keyof typeof values, value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }));
    action.clearField(field);
    if (field === 'password') action.clearField('confirmation');
    if (field === 'email' && mode === 'login') action.clearField('password');
    if (field === 'invite') setVerified(false);
  };
  const changeMode = (next: AuthMode) => {
    setMode(next);
    action.clearErrors();
    setSent(false);
  };
  const submit = () => {
    action.clearErrors();
    action.mutate(async () => {
      validateFields({
        email: emailError(values.email),
        password:
          mode === 'recovery'
            ? undefined
            : mode === 'signup'
              ? passwordError(values.password)
              : required(values.password, 'Введите пароль'),
        name: mode === 'signup' ? required(values.name, 'Введите имя') : undefined,
        invite: mode === 'signup' && !verified ? 'Проверьте код приглашения' : undefined,
        confirmation:
          mode === 'signup'
            ? (required(values.confirmation, 'Повторите пароль') ??
              (values.password !== values.confirmation ? 'Пароли не совпадают' : undefined))
            : undefined,
      });
      if (mode === 'recovery') {
        await recoverPassword(values.email);
        setSent(true);
      } else if (mode === 'signup')
        await signup(values.email, values.password, values.invite, values.name);
      else await login(values.email, values.password);
    });
  };
  const verify = () =>
    action.mutate(async () => {
      validateFields({ invite: required(values.invite, 'Введите код приглашения') });
      await verifyInvite(values.invite);
      setVerified(true);
      action.clearField('invite');
    });
  return { values, mode, verified, sent, action, change, changeMode, submit, verify };
}
