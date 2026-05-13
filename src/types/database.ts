export type Profile = {
  id: string;

  full_name: string | null;

  avatar_url: string | null;

  preferred_language: string;

  preferred_duration: string;

  preferred_topics: string[];

  onboarding_completed: boolean;

  created_at: string;
};