import { z } from 'zod';
import { supabase } from './remote/client';
import { request } from './remote/http';
export async function login(email:string,password:string):Promise<void> {
  const {error}=await supabase().auth.signInWithPassword({email:email.trim().toLowerCase(),password});
  if(error)throw new Error('Не удалось войти. Проверьте адрес, пароль и подключение.');
}
export async function signup(email:string,password:string,invite:string,name:string):Promise<void> {
  if(password.length<12)throw new Error('Пароль должен содержать не менее 12 символов');
  await request('/auth/signup',{email:email.trim().toLowerCase(),password,invite_code:invite,display_name:name});await login(email,password);
}
export async function logout():Promise<void> {const {error}=await supabase().auth.signOut({scope:'local'});if(error)throw error;}
export async function saveProfile(name:string):Promise<void> {const {error}=await supabase().auth.updateUser({data:{display_name:name}});if(error)throw error;}
export const recoverPassword=(email:string)=>request('/auth/password/recovery',{email});
export const changePassword=(currentPassword:string,password:string)=>request('/auth/password',{current_password:currentPassword,password});

export async function verifyInvite(code:string):Promise<void> {
  const result=z.object({valid:z.boolean()}).parse(await request('/auth/invite/verify',{code}));
  if(!result.valid)throw new Error('Код приглашения не найден');
}
