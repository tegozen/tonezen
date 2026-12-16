import { router } from 'expo-router';
import { NowPlaying } from '@/features/playback';

export default function NowPlayingRoute() {
  return <NowPlaying onClose={() => router.back()} />;
}
