export type UserProfileRow = {
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  updated_at: string;
};
export type SupabaseSchema = {
  public: {
    Tables: {
      user_profiles: {
        Row: UserProfileRow;
        Insert: {
          user_id: string;
          display_name?: string | null;
          avatar_url?: string | null;
          updated_at?: string;
        };
        Update: { display_name?: string | null; avatar_url?: string | null; updated_at?: string };
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
