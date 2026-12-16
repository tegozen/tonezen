import '@expo/metro-runtime';
import './src/features/playback/session';
import { AppRegistry } from 'react-native';
AppRegistry.registerComponent('main', () => require('./src/app/entrypoint/RouterRoot').default);
