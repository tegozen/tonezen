import { useState } from 'react';
import { Text } from 'react-native';
import { useSession } from '../../app/SessionProvider';
import { useAction } from '../../app/hooks';
import { changePassword } from '../../data/authRepository';
import { updateProfile,selectAvatar } from '../../data/profileRepository';
import { Page } from '../../shared/ui/Page';
import { Field } from '../../shared/ui/Field';
import { Button } from '../../shared/ui/Button';
import { ui } from '../../shared/styles';
export default function AccountScreen() {
  const {session}=useSession();const action=useAction();
  const [name,setName]=useState(String(session?.user.user_metadata.display_name ?? ''));
  const [current,setCurrent]=useState('');const [password,setPassword]=useState('');const [confirmation,setConfirmation]=useState('');const [saved,setSaved]=useState(false);
  return <Page title="Настройки аккаунта" error={action.error}>
    <Field label="Имя" value={name} onChangeText={setName}/><Button title="Сохранить профиль" disabled={action.isPending} onPress={()=>action.mutate(async()=>{await updateProfile(name);setSaved(true)})}/>
    <Button secondary title="Изменить аватар" disabled={action.isPending} onPress={()=>action.mutate(()=>selectAvatar(name))}/>
    {saved?<Text style={ui.muted}>Профиль сохранён.</Text>:null}
    <Field label="Текущий пароль" secure value={current} onChangeText={setCurrent}/><Field label="Новый пароль" secure value={password} onChangeText={setPassword}/><Field label="Повторите пароль" secure value={confirmation} onChangeText={setConfirmation}/>
    <Button title="Сменить пароль" disabled={action.isPending||!current} onPress={()=>action.mutate(async()=>{if(password.length<12)throw new Error('Минимум 12 символов');if(password!==confirmation)throw new Error('Пароли не совпадают');await changePassword(current,password);setCurrent('');setPassword('');setConfirmation('');setSaved(true)})}/>
  </Page>;
}
