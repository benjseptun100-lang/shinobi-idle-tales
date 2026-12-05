export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      database_activity_samples: {
        Row: {
          blocks_hit: number
          blocks_read: number
          captured_at: string
          commits: number
          connections: number
          database_bytes: number
          database_started_at: string
          progress_bytes: number
          refusal_inserts: number
          rollbacks: number
          sample_day: string
          save_inserts: number
          save_updates: number
          stats_reset: string | null
        }
        ComputedFields: never
        Insert: {
          blocks_hit: number
          blocks_read: number
          captured_at?: string
          commits: number
          connections: number
          database_bytes: number
          database_started_at: string
          progress_bytes: number
          refusal_inserts: number
          rollbacks: number
          sample_day: string
          save_inserts: number
          save_updates: number
          stats_reset?: string | null
        }
        Update: {
          blocks_hit?: number
          blocks_read?: number
          captured_at?: string
          commits?: number
          connections?: number
          database_bytes?: number
          database_started_at?: string
          progress_bytes?: number
          refusal_inserts?: number
          rollbacks?: number
          sample_day?: string
          save_inserts?: number
          save_updates?: number
          stats_reset?: string | null
        }
        Relationships: []
      }
      game_progress: {
        Row: {
          progress: NonNullable<Json>
          saved_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          progress?: NonNullable<Json>
          saved_at?: string
          user_id: string
        }
        Update: {
          progress?: NonNullable<Json>
          saved_at?: string
          user_id?: string
        }
        Relationships: []
      }
      game_runtime: {
        Row: {
          revision: number
          runtime: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          revision?: number
          runtime?: NonNullable<Json>
          user_id: string
        }
        Update: {
          revision?: number
          runtime?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      guild_members: {
        Row: {
          contribution: number
          guild_id: string
          joined_at: string
          last_contribution_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contribution?: number
          guild_id: string
          joined_at?: string
          last_contribution_at?: string | null
          user_id: string
        }
        Update: {
          contribution?: number
          guild_id?: string
          joined_at?: string
          last_contribution_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guild_members_guild_id_fkey"
            columns: ["guild_id"]
            isOneToOne: false
            referencedRelation: "guilds"
            referencedColumns: ["id"]
          },
        ]
      }
      guilds: {
        Row: {
          created_at: string
          emblem: string
          id: string
          motto: string
          name: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emblem?: string
          id?: string
          motto?: string
          name: string
          owner_id: string
        }
        Update: {
          created_at?: string
          emblem?: string
          id?: string
          motto?: string
          name?: string
          owner_id?: string
        }
        Relationships: []
      }
      market_accounts: {
        Row: {
          balance: number
          user_id: string
          vip_claimed_period: string | null
        }
        ComputedFields: never
        Insert: {
          balance?: number
          user_id: string
          vip_claimed_period?: string | null
        }
        Update: {
          balance?: number
          user_id?: string
          vip_claimed_period?: string | null
        }
        Relationships: []
      }
      market_items: {
        Row: {
          environment: string
          equipped: boolean
          id: string
          item_key: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          environment?: string
          equipped?: boolean
          id?: string
          item_key: string
          owner_id: string
        }
        Update: {
          environment?: string
          equipped?: boolean
          id?: string
          item_key?: string
          owner_id?: string
        }
        Relationships: []
      }
      market_listings: {
        Row: {
          buyer_id: string | null
          created_at: string
          environment: string
          id: string
          item_id: string
          item_key: string
          price: number
          seller_id: string
          seller_name: string
          status: string
        }
        ComputedFields: never
        Insert: {
          buyer_id?: string | null
          created_at?: string
          environment?: string
          id?: string
          item_id: string
          item_key: string
          price: number
          seller_id: string
          seller_name?: string
          status?: string
        }
        Update: {
          buyer_id?: string | null
          created_at?: string
          environment?: string
          id?: string
          item_id?: string
          item_key?: string
          price?: number
          seller_id?: string
          seller_name?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "market_listings_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "market_items"
            referencedColumns: ["id"]
          },
        ]
      }
      market_wallets: {
        Row: {
          balance: number
          environment: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          environment: string
          user_id: string
        }
        Update: {
          balance?: number
          environment?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_events: {
        Row: {
          environment: string
          event_id: string
          event_type: string
          occurred_at: string
          received_at: string
        }
        ComputedFields: never
        Insert: {
          environment: string
          event_id: string
          event_type: string
          occurred_at: string
          received_at?: string
        }
        Update: {
          environment?: string
          event_id?: string
          event_type?: string
          occurred_at?: string
          received_at?: string
        }
        Relationships: []
      }
      refused_saves: {
        Row: {
          ai_summary: string | null
          created_at: string
          details: NonNullable<Json>
          id: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_summary?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          reason: string
          user_id: string
        }
        Update: {
          ai_summary?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          environment: string
          event_at: string
          id: string
          paddle_customer_id: string
          paddle_subscription_id: string
          price_id: string
          product_id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment: string
          event_at?: string
          id?: string
          paddle_customer_id: string
          paddle_subscription_id: string
          price_id: string
          product_id: string
          status: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          event_at?: string
          id?: string
          paddle_customer_id?: string
          paddle_subscription_id?: string
          price_id?: string
          product_id?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vip_payments: {
        Row: {
          environment: string
          event_at: string
          period_end: string
          period_start: string
          status: string
          subscription_id: string
          transaction_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          environment: string
          event_at: string
          period_end: string
          period_start: string
          status: string
          subscription_id: string
          transaction_id: string
          user_id: string
        }
        Update: {
          environment?: string
          event_at?: string
          period_end?: string
          period_start?: string
          status?: string
          subscription_id?: string
          transaction_id?: string
          user_id?: string
        }
        Relationships: []
      }
      vip_reward_claims: {
        Row: {
          claimed_at: string
          environment: string
          period_start: string
          subscription_id: string
          transaction_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string
          environment: string
          period_start: string
          subscription_id: string
          transaction_id: string
          user_id: string
        }
        Update: {
          claimed_at?: string
          environment?: string
          period_start?: string
          subscription_id?: string
          transaction_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vip_reward_claims_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "vip_payments"
            referencedColumns: ["transaction_id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_payment_event: {
        Args: { check_env: string; e: Json }
        Returns: undefined
      }
      capture_database_activity: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      claim_vip_chest: { Args: { check_env: string }; Returns: undefined }
      commit_game_action: {
        Args: {
          expected_progress: Json
          expected_revision: number
          next_progress: Json
          next_runtime: Json
          player: string
        }
        Returns: boolean
      }
      contribute_guild: { Args: { target_guild: string }; Returns: number }
      create_guild: {
        Args: { guild_emblem?: string; guild_name: string }
        Returns: string
      }
      equip_market_item: {
        Args: { check_env: string; item: string }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_my_guild: { Args: { target: string }; Returns: boolean }
      join_guild: { Args: { target_guild: string }; Returns: undefined }
      market_action: {
        Args: {
          action: string
          asking_price?: number
          display_name?: string
          item?: string
        }
        Returns: undefined
      }
      market_action_v2: {
        Args: {
          action: string
          asking_price?: number
          check_env: string
          display_name?: string
          item?: string
        }
        Returns: undefined
      }
      market_equipment_power: { Args: { check_env: string }; Returns: number }
      market_initialize: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      market_initialize_v2: { Args: { check_env: string }; Returns: undefined }
      save_progress: { Args: { p: Json }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
