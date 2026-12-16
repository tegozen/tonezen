import { router, useLocalSearchParams } from 'expo-router';
import { LibraryFilter } from '@/pages/books/ui/LibraryFilter/LibraryFilter';

export default function LibraryFilterRoute() {
  const params = useLocalSearchParams<{ downloaded?: string; recent?: string }>();

  return (
    <LibraryFilter
      downloaded={params.downloaded === 'true'}
      onClose={() => router.back()}
      recent={params.recent === 'true'}
      onApply={(downloaded, recent) =>
        router.dismissTo({
          pathname: '/(tabs)/books',
          params: { downloaded: String(downloaded), recent: String(recent) },
        })
      }
    />
  );
}
