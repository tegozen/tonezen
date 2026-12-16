import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { request } from '@/shared/api';
import { useState } from 'react';
import { Text, View, Image } from 'react-native';
import { useSession, changePassword } from '@/shared/auth';

import { useFormAction, validateFields, required, passwordError } from '@/shared/lib';
import { updateProfile, selectAvatar } from '@/entities/profile';
import { Page, Field, Button, Card, useUi } from '@/shared/ui';
export default function AccountScreen() {
  const ui = useUi();
  const { session } = useSession();
  const action = useFormAction();
  const referral = useQuery({
    queryKey: ['referral', session?.user.id],
    queryFn: async () => z.object({ code: z.string() }).parse(await request('/auth/referral-code')),
    enabled: !!session,
  });
  const [name, setName] = useState(String(session?.user.user_metadata.display_name ?? ''));
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [saved, setSaved] = useState(false);
  return (
    <Page>
      <Text style={ui.muted}>ПРОФИЛЬ</Text>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          {typeof session?.user.user_metadata.avatar_url === 'string' ? (
            <Image source={{ uri: session.user.user_metadata.avatar_url }} style={ui.avatar} />
          ) : null}
          <View style={ui.grow}>
            <Text style={ui.heading}>{name || 'Слушатель'}</Text>
            <Text style={ui.muted}>{session?.user.email}</Text>
          </View>
        </View>
        <Field
          label="Имя"
          value={name}
          error={action.errors.name}
          editable={!action.isPending}
          onChangeText={(value) => {
            setName(value);
            action.clearField('name');
          }}
        />
        <Button
          title="Сохранить профиль"
          disabled={action.isPending}
          onPress={() =>
            action.mutate(async () => {
              validateFields({ name: required(name, 'Введите имя') });
              await updateProfile(name);
              setSaved(true);
            })
          }
        />
        <Button
          secondary
          title="Изменить аватар"
          disabled={action.isPending}
          onPress={() => action.mutate(() => selectAvatar(name))}
        />
        {saved ? <Text style={ui.muted}>Профиль сохранён.</Text> : null}
      </Card>
      <Text style={ui.muted}>ПРИГЛАШЕНИЕ</Text>
      <Card>
        <Text style={ui.heading}>Ваш код приглашения</Text>
        <Text selectable style={ui.text}>
          {referral.data?.code ?? '—'}
        </Text>
        <Text style={ui.muted}>Поделитесь кодом, чтобы пригласить в Tonezen.</Text>
      </Card>
      <Text style={ui.muted}>СМЕНА ПАРОЛЯ</Text>
      <Card>
        <Field
          label="Текущий пароль"
          secure
          value={current}
          error={action.errors.current}
          editable={!action.isPending}
          onChangeText={(value) => {
            setCurrent(value);
            action.clearField('current');
          }}
        />
        <Field
          label="Новый пароль"
          secure
          value={password}
          error={action.errors.password}
          editable={!action.isPending}
          onChangeText={(value) => {
            setPassword(value);
            action.clearField('password');
            action.clearField('confirmation');
          }}
        />
        <Field
          label="Повторите пароль"
          secure
          value={confirmation}
          error={action.errors.confirmation}
          editable={!action.isPending}
          onChangeText={(value) => {
            setConfirmation(value);
            action.clearField('confirmation');
          }}
        />
        <Button
          title="Сменить пароль"
          disabled={action.isPending}
          onPress={() =>
            action.mutate(async () => {
              validateFields({
                current: required(current, 'Введите текущий пароль'),
                password: passwordError(password),
                confirmation:
                  required(confirmation, 'Повторите пароль') ??
                  (password !== confirmation ? 'Пароли не совпадают' : undefined),
              });
              await changePassword(current, password);
              setCurrent('');
              setPassword('');
              setConfirmation('');
              setSaved(true);
            })
          }
        />
      </Card>
    </Page>
  );
}
