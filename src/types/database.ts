export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type GenerationStatus = 'queued' | 'generating' | 'ready' | 'failed';

export type Database = {
  public: {
    Tables: {
      articles: {
        Row: {
          briefing_id: string;
          created_at: string;
          external_id: string | null;
          id: string;
          published_at: string | null;
          sort_order: number;
          source: string | null;
          summary: string | null;
          title: string;
          url: string | null;
        };
        Insert: {
          briefing_id: string;
          created_at?: string;
          external_id?: string | null;
          id?: string;
          published_at?: string | null;
          sort_order?: number;
          source?: string | null;
          summary?: string | null;
          title: string;
          url?: string | null;
        };
        Update: Partial<
          Database['public']['Tables']['articles']['Insert']
        >;
        Relationships: [];
      };
      briefing_notifications: {
        Row: {
          briefing_id: string;
          user_id: string;
          title: string;
          created_at: string;
          read_at: string | null;
        };
        Insert: {
          briefing_id: string;
          user_id: string;
          title: string;
          created_at?: string;
          read_at?: string | null;
        };
        Update: { read_at?: string };
        Relationships: [];
      };
      briefing_requests: {
        Row: {
          briefing_id: string | null;
          cache_key: string;
          created_at: string;
          error_message: string | null;
          id: string;
          status: GenerationStatus;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          briefing_id?: string | null;
          cache_key: string;
          created_at?: string;
          error_message?: string | null;
          id?: string;
          status?: GenerationStatus;
          updated_at?: string;
          user_id: string;
        };
        Update: Partial<
          Database['public']['Tables']['briefing_requests']['Insert']
        >;
        Relationships: [];
      };
      briefings: {
        Row: {
          audio_url: string | null;
          briefing_date: string;
          cache_key: string | null;
          created_at: string;
          duration: number;
          error_message: string | null;
          generated_at: string | null;
          id: string;
          language: string;
          metadata: Json;
          scope: 'shared' | 'personalized';
          script: string | null;
          status: GenerationStatus;
          summary: string | null;
          title: string;
          topics: string[];
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          audio_url?: string | null;
          briefing_date?: string;
          cache_key?: string | null;
          created_at?: string;
          duration: number;
          error_message?: string | null;
          generated_at?: string | null;
          id?: string;
          language: string;
          metadata?: Json;
          scope?: 'shared' | 'personalized';
          script?: string | null;
          status?: GenerationStatus;
          summary?: string | null;
          title: string;
          topics?: string[];
          updated_at?: string;
          user_id?: string | null;
        };
        Update: Partial<
          Database['public']['Tables']['briefings']['Insert']
        >;
        Relationships: [];
      };
      curation_events: {
        Row: {
          action: 'interested' | 'not_interested' | 'listened' | 'skipped';
          article_id: string | null;
          created_at: string;
          id: string;
          metadata: Json;
          source: string | null;
          topic: string | null;
          user_id: string;
        };
        Insert: {
          action: 'interested' | 'not_interested' | 'listened' | 'skipped';
          article_id?: string | null;
          created_at?: string;
          id?: string;
          metadata?: Json;
          source?: string | null;
          topic?: string | null;
          user_id: string;
        };
        Update: Partial<
          Database['public']['Tables']['curation_events']['Insert']
        >;
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          feature_flags: Json;
          full_name: string | null;
          gender: string | null;
          id: string;
          onboarding_completed: boolean;
          plan: 'free' | 'paid';
          preferred_duration: string;
          preferred_language: string;
          preferred_topics: string[];
          taste_profile: Json;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          feature_flags?: Json;
          full_name?: string | null;
          gender?: string | null;
          id: string;
          onboarding_completed?: boolean;
          plan?: 'free' | 'paid';
          preferred_duration?: string;
          preferred_language?: string;
          preferred_topics?: string[];
          taste_profile?: Json;
          updated_at?: string;
        };
        Update: Partial<
          Database['public']['Tables']['profiles']['Insert']
        >;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Briefing = Database['public']['Tables']['briefings']['Row'];
export type Article = Database['public']['Tables']['articles']['Row'];
export type BriefingRequest =
  Database['public']['Tables']['briefing_requests']['Row'];
export type CurationEvent =
  Database['public']['Tables']['curation_events']['Row'];
