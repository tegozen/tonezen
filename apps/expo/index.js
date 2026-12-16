import '@expo/metro-runtime';
import './src/playback/session';
import { AppRegistry } from 'react-native';
AppRegistry.registerComponent('main', () => require('./src/app/RouterRoot').default);
