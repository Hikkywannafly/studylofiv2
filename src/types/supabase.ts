// ============================================================
// Supabase Database Types — StudyLofi
//
// Hand-maintained. Replace with generated types after linking project:
//   pnpm supabase gen types typescript --project-id odfdzpsuczefqhodtrjo > src/types/supabase.ts
// ============================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

// ---- Enum-like string unions (mirrors DB check constraints) ----
export type AccountType = "free" | "pro" | "premium";
export type UserStatus = "active" | "inactive" | "suspended" | "deleted";
export type DbTimerMode = "focus" | "shortBreak" | "longBreak";
export type TaskStatus = "todo" | "in_progress" | "done";
export type RoomUserStatus = "studying" | "break" | "idle";
export type MediaPlatform = "youtube" | "spotify" | "apple" | "other";
export type FriendStatus = "pending" | "accepted" | "blocked";
export type AchievementCondition =
  | "streak"
  | "focus_minutes"
  | "sessions"
  | "level"
  | "manual";
export type FeaturePlan = "free" | "pro" | "premium";

// ---- Typed JSONB shapes stored in the DB ----
export interface SoundStateJson {
  id: string;
  volume: number; // 0-1 scale
}

export interface PomodoroSettingsJson {
  focusDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  longBreakInterval: number;
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
  notificationSound: string;
  volume: number;
}

export interface TagBreakdownEntry {
  tag_name: string;
  tag_color: string;
  focus_minutes: number;
}

// ============================================================
// DATABASE TYPE
// Each table must have Relationships: [] to satisfy GenericTable.
// ============================================================
export type Database = {
  public: {
    Tables: {
      // --------------------------------------------------
      // profiles
      // --------------------------------------------------
      profiles: {
        Row: {
          id: string;
          nickname: string;
          full_name: string | null;
          bio: string | null;
          friend_code: string | null;
          avatar_url: string | null;
          banner_url: string | null;
          onboarding_completed: boolean;
          onboarding_completed_at: string | null;
          account_type: AccountType;
          status: UserStatus;
          language: string;
          timezone: string;
          theme: string;
          is_public: boolean;
          allow_messages: boolean;
          show_email: boolean;
          website_url: string | null;
          twitter_url: string | null;
          github_url: string | null;
          linkedin_url: string | null;
          total_followers: number;
          total_following: number;
          xp: number;
          level: number;
          current_streak: number;
          best_streak: number;
          total_focus_minutes: number;
          total_sessions: number;
          country: string | null;
          last_session_date: string | null;
          created_at: string;
          updated_at: string;
          metadata: Json | null;
        };
        Insert: {
          id: string;
          nickname: string;
          full_name?: string | null;
          bio?: string | null;
          friend_code?: string | null;
          avatar_url?: string | null;
          banner_url?: string | null;
          onboarding_completed?: boolean;
          onboarding_completed_at?: string | null;
          account_type?: AccountType;
          status?: UserStatus;
          language?: string;
          timezone?: string;
          theme?: string;
          is_public?: boolean;
          allow_messages?: boolean;
          show_email?: boolean;
          website_url?: string | null;
          twitter_url?: string | null;
          github_url?: string | null;
          linkedin_url?: string | null;
          total_followers?: number;
          total_following?: number;
          xp?: number;
          level?: number;
          current_streak?: number;
          best_streak?: number;
          total_focus_minutes?: number;
          total_sessions?: number;
          country?: string | null;
          last_session_date?: string | null;
          created_at?: string;
          updated_at?: string;
          metadata?: Json | null;
        };
        Update: {
          nickname?: string;
          full_name?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          banner_url?: string | null;
          onboarding_completed?: boolean;
          onboarding_completed_at?: string | null;
          account_type?: AccountType;
          status?: UserStatus;
          language?: string;
          timezone?: string;
          theme?: string;
          is_public?: boolean;
          allow_messages?: boolean;
          show_email?: boolean;
          website_url?: string | null;
          twitter_url?: string | null;
          github_url?: string | null;
          linkedin_url?: string | null;
          country?: string | null;
          xp?: number;
          level?: number;
          current_streak?: number;
          best_streak?: number;
          total_focus_minutes?: number;
          total_sessions?: number;
          last_session_date?: string | null;
          updated_at?: string;
          metadata?: Json | null;
        };
        Relationships: [];
      };

      // --------------------------------------------------
      // feature_limits
      // --------------------------------------------------
      feature_limits: {
        Row: {
          plan: FeaturePlan;
          feature_key: string;
          limit_value: number;
          description: string | null;
        };
        Insert: {
          plan: FeaturePlan;
          feature_key: string;
          limit_value?: number;
          description?: string | null;
        };
        Update: {
          limit_value?: number;
          description?: string | null;
        };
        Relationships: [];
      };

      // --------------------------------------------------
      // tasks
      // --------------------------------------------------
      tasks: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          status: TaskStatus;
          tag_name: string;
          tag_color: string;
          estimated_pomodoros: number;
          completed_pomodoros: number;
          created_at: string;
          updated_at: string;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          status?: TaskStatus;
          tag_name?: string;
          tag_color?: string;
          estimated_pomodoros?: number;
          completed_pomodoros?: number;
          created_at?: string;
          updated_at?: string;
          completed_at?: string | null;
        };
        Update: {
          title?: string;
          status?: TaskStatus;
          tag_name?: string;
          tag_color?: string;
          estimated_pomodoros?: number;
          completed_pomodoros?: number;
          updated_at?: string;
          completed_at?: string | null;
        };
        Relationships: [];
      };

      // --------------------------------------------------
      // pomodoro_sessions
      // --------------------------------------------------
      pomodoro_sessions: {
        Row: {
          id: string;
          user_id: string;
          mode: DbTimerMode;
          duration_minutes: number;
          interrupted: boolean;
          task_id: string | null;
          tag_name: string | null;
          tag_color: string | null;
          started_at: string;
          completed_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          mode: DbTimerMode;
          duration_minutes: number;
          interrupted?: boolean;
          task_id?: string | null;
          tag_name?: string | null;
          tag_color?: string | null;
          started_at: string;
          completed_at: string;
          created_at?: string;
        };
        Update: {
          interrupted?: boolean;
          task_id?: string | null;
          tag_name?: string | null;
          tag_color?: string | null;
        };
        Relationships: [];
      };

      // --------------------------------------------------
      // daily_stats
      // --------------------------------------------------
      daily_stats: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          total_sessions: number;
          total_focus_minutes: number;
          total_break_minutes: number;
          completed_tasks: number;
          tag_breakdown: TagBreakdownEntry[];
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          total_sessions?: number;
          total_focus_minutes?: number;
          total_break_minutes?: number;
          completed_tasks?: number;
          tag_breakdown?: TagBreakdownEntry[];
          created_at?: string;
        };
        Update: {
          total_sessions?: number;
          total_focus_minutes?: number;
          total_break_minutes?: number;
          completed_tasks?: number;
          tag_breakdown?: TagBreakdownEntry[];
        };
        Relationships: [];
      };

      // --------------------------------------------------
      // soundscape_presets
      // --------------------------------------------------
      soundscape_presets: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          sound_states: SoundStateJson[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          sound_states: SoundStateJson[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          sound_states?: SoundStateJson[];
          updated_at?: string;
        };
        Relationships: [];
      };

      // --------------------------------------------------
      // music_history
      // --------------------------------------------------
      music_history: {
        Row: {
          id: string;
          user_id: string;
          url: string;
          platform: MediaPlatform;
          title: string | null;
          thumbnail_url: string | null;
          played_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          url: string;
          platform: MediaPlatform;
          title?: string | null;
          thumbnail_url?: string | null;
          played_at?: string;
        };
        Update: {
          title?: string | null;
          thumbnail_url?: string | null;
        };
        Relationships: [];
      };

      // --------------------------------------------------
      // user_settings
      // --------------------------------------------------
      user_settings: {
        Row: {
          user_id: string;
          scene_id: string;
          effect_id: string;
          is_day_mode: boolean;
          pomodoro_settings: PomodoroSettingsJson;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          scene_id?: string;
          effect_id?: string;
          is_day_mode?: boolean;
          pomodoro_settings?: PomodoroSettingsJson;
          updated_at?: string;
        };
        Update: {
          scene_id?: string;
          effect_id?: string;
          is_day_mode?: boolean;
          pomodoro_settings?: PomodoroSettingsJson;
          updated_at?: string;
        };
        Relationships: [];
      };

      // --------------------------------------------------
      // friends
      // --------------------------------------------------
      friends: {
        Row: {
          id: string;
          requester_id: string;
          addressee_id: string;
          status: FriendStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          requester_id: string;
          addressee_id: string;
          status?: FriendStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: FriendStatus;
          updated_at?: string;
        };
        Relationships: [];
      };

      // --------------------------------------------------
      // study_rooms (Phase 3)
      // --------------------------------------------------
      study_rooms: {
        Row: {
          id: string;
          owner_id: string | null;
          name: string;
          handle: string | null;
          description: string | null;
          is_public: boolean;
          enable_chat: boolean;
          lock_room: boolean;
          discoverable: boolean;
          max_members: number;
          room_type: string;
          tags: string[] | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string | null;
          name: string;
          handle?: string | null;
          description?: string | null;
          is_public?: boolean;
          enable_chat?: boolean;
          lock_room?: boolean;
          discoverable?: boolean;
          max_members?: number;
          room_type?: string;
          tags?: string[] | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          handle?: string | null;
          description?: string | null;
          is_public?: boolean;
          enable_chat?: boolean;
          lock_room?: boolean;
          discoverable?: boolean;
          max_members?: number;
          room_type?: string;
          tags?: string[] | null;
          updated_at?: string;
        };
        Relationships: [];
      };

      // --------------------------------------------------
      // room_users (Phase 3)
      // --------------------------------------------------
      room_users: {
        Row: {
          id: string;
          room_id: string;
          user_id: string;
          status: RoomUserStatus;
          joined_at: string;
          last_seen_at: string;
          focus_minutes_today: number;
          current_session_start: string | null;
        };
        Insert: {
          id?: string;
          room_id: string;
          user_id: string;
          status?: RoomUserStatus;
          joined_at?: string;
          last_seen_at?: string;
          focus_minutes_today?: number;
          current_session_start?: string | null;
        };
        Update: {
          status?: RoomUserStatus;
          last_seen_at?: string;
          focus_minutes_today?: number;
          current_session_start?: string | null;
        };
        Relationships: [];
      };

      // --------------------------------------------------
      // chat_messages (Phase 3)
      // --------------------------------------------------
      chat_messages: {
        Row: {
          id: string;
          room_id: string;
          user_id: string;
          content: string;
          message_type: string;
          reply_to_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          room_id: string;
          user_id: string;
          content: string;
          message_type?: string;
          reply_to_id?: string | null;
          created_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };

      // --------------------------------------------------
      // achievements (Phase 3)
      // --------------------------------------------------
      achievements: {
        Row: {
          id: string;
          title: string;
          description: string;
          icon: string;
          condition_type: AchievementCondition | null;
          threshold: number | null;
          xp_reward: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          icon: string;
          condition_type?: AchievementCondition | null;
          threshold?: number | null;
          xp_reward?: number;
          created_at?: string;
        };
        Update: {
          title?: string;
          description?: string;
          icon?: string;
          condition_type?: AchievementCondition | null;
          threshold?: number | null;
          xp_reward?: number;
        };
        Relationships: [];
      };

      // --------------------------------------------------
      // user_achievements (Phase 3)
      // --------------------------------------------------
      user_achievements: {
        Row: {
          id: string;
          user_id: string;
          achievement_id: string;
          unlocked_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          achievement_id: string;
          unlocked_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
    };

    Views: Record<string, never>;

    Functions: {
      upsert_daily_stats: {
        Args: {
          p_user_id: string;
          p_date: string;
          p_focus_minutes: number;
          p_break_minutes: number;
          p_tag_name?: string | null;
          p_tag_color?: string | null;
          p_completed_tasks?: number;
        };
        Returns: undefined;
      };
      update_profile_stats: {
        Args: {
          p_user_id: string;
          p_focus_minutes: number;
          p_xp_gained: number;
          p_new_level: number;
          p_current_streak: number;
          p_best_streak: number;
          p_last_session_date: string;
        };
        Returns: undefined;
      };
      check_feature_limit: {
        Args: {
          p_user_id: string;
          p_feature_key: string;
        };
        Returns: number;
      };
      get_daily_leaderboard: {
        Args: { p_date?: string };
        Returns: {
          user_id: string;
          display_name: string;
          avatar_url: string | null;
          total_minutes: number;
          total_sessions: number;
          level: number;
          streak: number;
          rank: number;
        }[];
      };
      get_weekly_leaderboard: {
        Args: { p_today?: string };
        Returns: {
          user_id: string;
          display_name: string;
          avatar_url: string | null;
          total_minutes: number;
          total_sessions: number;
          level: number;
          streak: number;
          rank: number;
        }[];
      };
      get_global_leaderboard: {
        Args: Record<string, never>;
        Returns: {
          user_id: string;
          display_name: string;
          avatar_url: string | null;
          total_minutes: number;
          total_sessions: number;
          level: number;
          streak: number;
          rank: number;
        }[];
      };
      get_friends_leaderboard: {
        Args: { p_user_id: string; p_today?: string };
        Returns: {
          user_id: string;
          display_name: string;
          avatar_url: string | null;
          total_minutes: number;
          total_sessions: number;
          level: number;
          streak: number;
          rank: number;
        }[];
      };
      get_active_rooms: {
        Args: { p_limit?: number };
        Returns: {
          room_id: string;
          room_name: string;
          description: string | null;
          handle: string | null;
          room_type: string;
          tags: string[] | null;
          enable_chat: boolean;
          lock_room: boolean;
          max_members: number;
          owner_id: string | null;
          owner_name: string | null;
          owner_avatar: string | null;
          member_count: number;
          created_at: string;
        }[];
      };
      get_room_members: {
        Args: { p_room_id: string };
        Returns: {
          user_id: string;
          nickname: string;
          avatar_url: string | null;
          status: string;
          focus_minutes_today: number;
          current_session_start: string | null;
          last_seen_at: string;
        }[];
      };
    };

    Enums: Record<string, never>;
  };
};

// ============================================================
// CONVENIENCE TYPES
// ============================================================
export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];

export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];

export type DbFunctions = Database["public"]["Functions"];
