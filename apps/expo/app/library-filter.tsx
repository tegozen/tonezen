import { router, useLocalSearchParams } from 'expo-router';
import { LibraryFilter } from '@/pages/books/ui/LibraryFilter/LibraryFilter';
import { FloatingSheet } from '@/shared/ui';

export default function LibraryFilterRoute() {
  const params = useLocalSearchParams<{ downloaded?: string; recent?: string }>();

  return (
    <FloatingSheet onClose={() => router.back()}>
      <LibraryFilter
        downloaded={params.downloaded === 'true'}
        recent={params.recent === 'true'}
        onClose={() => router.back()}
        onApply={(downloaded, recent) =>
          router.dismissTo({
            pathname: '/(tabs)/books',
            params: { downloaded: String(downloaded), recent: String(recent) },
          })
        }
      />
    </FloatingSheet>
  );
}
