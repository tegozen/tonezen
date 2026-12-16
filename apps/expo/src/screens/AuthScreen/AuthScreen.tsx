import { useState } from 'react';
import { Text,View } from 'react-native';
import { login,signup,recoverPassword,verifyInvite } from '../../data/authRepository';
import { useAction } from '../../app/hooks';
import { useSession } from '../../app/SessionProvider';
import { Page } from '../../shared/ui/Page';
import { Field } from '../../shared/ui/Field';
import { Button } from '../../shared/ui/Button';
import { ui } from '../../shared/styles';
export default function AuthScreen() {
  const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [invite,setInvite]=useState('');const [name,setName]=useState('');const [register,setRegister]=useState(false);const [sent,setSent]=useState(false);const [verified,setVerified]=useState(false);
  const action=useAction();const session=useSession();
  return <Page safeArea title="Tonezen" error={action.error ?? session.error}>
    <Text style={ui.title}>Ваша библиотека, всегда офлайн</Text><Text style={ui.muted}>Аудиокниги и музыка с сохранением на устройстве. Прогресс аудиокниг синхронизируется между устройствами.</Text>
    <View style={ui.card}><Field label="Электронная почта" email value={email} onChangeText={setEmail}/><Field label="Пароль" secure value={password} onChangeText={setPassword}/>
      {register?<><Field label="Код приглашения" value={invite} onChangeText={value=>{setInvite(value);setVerified(false)}}/><Button secondary title={verified?'Код проверен':'Проверить код'} disabled={!invite||action.isPending} onPress={()=>action.mutate(async()=>{await verifyInvite(invite);setVerified(true)})}/><Field label="Имя" value={name} onChangeText={setName}/></>:null}
      <Button title={action.isPending?'Подождите…':register?'Зарегистрироваться':'Войти'} disabled={action.isPending||!email||!password||(register&&!verified)} onPress={()=>action.mutate(()=>register?signup(email,password,invite,name):login(email,password))}/>
      <Button secondary title={register?'Уже есть аккаунт':'Регистрация по приглашению'} onPress={()=>setRegister(!register)}/>
      <Button secondary title="Восстановить пароль" disabled={!email||action.isPending} onPress={()=>action.mutate(async()=>{await recoverPassword(email);setSent(true)})}/>
      {sent?<Text style={ui.muted}>Если адрес зарегистрирован, письмо отправлено.</Text>:null}
    </View><Text style={ui.muted}>Сохранённая сессия продолжает работать без сети.</Text>
  </Page>;
}
