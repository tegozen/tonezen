import { ExpoRoot } from 'expo-router';
const context = require.context('../../../app');
export default function RouterRoot() {
  return <ExpoRoot context={context} />;
}
