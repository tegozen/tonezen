import { z } from 'zod';
import { supabase, writeCache } from '@/shared/api';
import { dataEvents } from '@/shared/lib';
const schema = z.object({
  user_id: z.string(),
  display_name: z.string().nullable(),
  avatar_url: z.string().nullable(),
  updated_at: z.string(),
});
export function subscribeProfile(owner: string): () => void {
  const client = supabase();
  const channel = client
    .channel('profile:' + owner)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'user_profiles', filter: 'user_id=eq.' + owner },
      (payload) => {
        const result = schema.safeParse(payload.new);
        if (!result.success) return;
        void writeCache('profile:' + owner, result.data)
          .then(() => dataEvents.emit('profile'))
          .catch(() => undefined);
      },
    )
    .subscribe();
  return () => {
    void client.removeChannel(channel);
  };
}
