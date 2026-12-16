import type { ComponentProps } from 'react';
import { View } from 'react-native';
import { Tabs,BottomTabBar } from 'expo-router/js-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';
import { MiniPlayer } from '../../src/ui/player/MiniPlayer/MiniPlayer';
import { colors } from '../../src/shared/theme';
const icons:Record<string,ComponentProps<typeof Ionicons>['name']>={music:'musical-notes-outline',books:'library-outline',downloads:'download-outline',profile:'person-outline'};
export default function TabsLayout() {
  return <Tabs tabBar={props=><View><MiniPlayer/><BottomTabBar {...props}/></View>} screenOptions={({route})=>({headerShown:false,tabBarActiveTintColor:colors.teal,tabBarInactiveTintColor:colors.secondary,tabBarStyle:{backgroundColor:colors.raised,borderTopColor:colors.border},tabBarIcon:({color,size})=><Ionicons name={icons[route.name] ?? 'ellipse-outline'} size={size} color={color}/>})}>
    <Tabs.Screen name="music" options={{title:'Музыка'}}/><Tabs.Screen name="books" options={{title:'Книги'}}/><Tabs.Screen name="downloads" options={{title:'Загрузки'}}/><Tabs.Screen name="profile" options={{title:'Профиль'}}/>
  </Tabs>;
}
