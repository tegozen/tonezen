import { errorMessage } from '../errorMessage';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { PropsWithChildren } from 'react';
import { ScrollView,Text,RefreshControl,KeyboardAvoidingView,Platform } from 'react-native';
import { ui } from '../styles';
interface Props extends PropsWithChildren {title?:string;error?:unknown;safeArea?:boolean;onRefresh?:()=>void;refreshing?:boolean}
export function Page({title,error,children,safeArea,onRefresh,refreshing}:Props) {
  return <SafeAreaView edges={safeArea?['top','bottom']:[]} style={ui.screen}><KeyboardAvoidingView style={ui.screen} behavior={Platform.OS==='ios'?'padding':undefined}><ScrollView refreshControl={onRefresh?<RefreshControl refreshing={!!refreshing} onRefresh={onRefresh}/>:undefined} keyboardShouldPersistTaps="handled" contentContainerStyle={ui.content}>
    {title?<Text style={ui.title}>{title}</Text>:null}
    {error?<Text accessibilityRole="alert" style={ui.error}>{errorMessage(error)}</Text>:null}
    {children}
  </ScrollView></KeyboardAvoidingView></SafeAreaView>;
}
