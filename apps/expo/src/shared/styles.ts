import { StyleSheet } from 'react-native';
import { colors } from './theme';
export const ui=StyleSheet.create({
  screen:{flex:1,backgroundColor:colors.surface},content:{padding:20,paddingBottom:32,gap:12},
  title:{fontSize:24,lineHeight:32,fontWeight:'700',color:colors.primary},heading:{fontSize:16,lineHeight:24,fontWeight:'600',color:colors.primary},
  text:{fontSize:14,lineHeight:20,color:colors.primary},muted:{fontSize:12,lineHeight:18,color:colors.secondary},error:{color:colors.error,fontSize:14,lineHeight:20},
  card:{padding:16,borderRadius:16,backgroundColor:colors.raised,borderWidth:1,borderColor:colors.border,gap:8},
  button:{minHeight:48,paddingHorizontal:16,paddingVertical:12,borderRadius:12,backgroundColor:colors.teal,alignItems:'center',justifyContent:'center'},
  secondary:{backgroundColor:colors.raised,borderWidth:1,borderColor:colors.border},buttonText:{color:colors.background,fontSize:14,fontWeight:'700'},secondaryText:{color:colors.teal},
  disabled:{opacity:0.45},input:{minHeight:48,borderWidth:1,borderColor:colors.border,borderRadius:12,padding:14,color:colors.primary,backgroundColor:colors.raised},
  stack:{gap:12},field:{gap:6},avatar:{width:64,height:64,borderRadius:32},splashTitle:{padding:24},
  row:{flexDirection:'row',alignItems:'center',gap:12,flexWrap:'wrap'},grow:{flex:1},separator:{height:1,backgroundColor:colors.border},
  cover:{height:160,borderRadius:14,backgroundColor:colors.raised,padding:16,justifyContent:'space-between'},
  coverTitle:{fontSize:20,fontWeight:'700',color:colors.primary},grid:{gap:12},gridCell:{flex:1,width:'100%',padding:6},
});
