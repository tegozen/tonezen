import { StyleSheet } from 'react-native';
import { colors } from '../../../shared/theme';
export const styles=StyleSheet.create({container:{backgroundColor:colors.raised},progress:{height:3,backgroundColor:colors.teal},row:{minHeight:75,padding:12,flexDirection:'row',alignItems:'center',gap:12},info:{flex:1,minHeight:48,justifyContent:'center'},title:{color:colors.primary,fontSize:14,fontWeight:'600'},meta:{color:colors.secondary,fontSize:12},error:{color:colors.error,padding:12,backgroundColor:colors.raised}});
