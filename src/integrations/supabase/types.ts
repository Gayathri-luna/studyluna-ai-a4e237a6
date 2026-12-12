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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      ai_usage: {
        Row: {
          count: number
          day: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          day?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          count?: number
          day?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      bookmarks: {
        Row: {
          created_at: string
          href: string
          id: string
          kind: string
          label: string
          slug: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          href: string
          id?: string
          kind: string
          label: string
          slug: string
          user_id: string
        }
        Update: {
          created_at?: string
          href?: string
          id?: string
          kind?: string
          label?: string
          slug?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          created_at: string
          id: string
          parts: NonNullable<Json>
          role: string
          thread_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          parts: NonNullable<Json>
          role: string
          thread_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          parts?: NonNullable<Json>
          role?: string
          thread_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_threads: {
        Row: {
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      community_posts: {
        Row: {
          category: string
          content: string
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          content: string
          created_at?: string
          id?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      feed_preferences: {
        Row: {
          academic_year: string | null
          career_goal: string | null
          career_target_year: number | null
          categories: string[]
          city: string | null
          created_at: string
          digest_frequency: string
          education_level: string | null
          interests: string[]
          language: string
          location_consent: boolean
          skills: string[]
          state: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          academic_year?: string | null
          career_goal?: string | null
          career_target_year?: number | null
          categories?: string[]
          city?: string | null
          created_at?: string
          digest_frequency?: string
          education_level?: string | null
          interests?: string[]
          language?: string
          location_consent?: boolean
          skills?: string[]
          state?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          academic_year?: string | null
          career_goal?: string | null
          career_target_year?: number | null
          categories?: string[]
          city?: string | null
          created_at?: string
          digest_frequency?: string
          education_level?: string | null
          interests?: string[]
          language?: string
          location_consent?: boolean
          skills?: string[]
          state?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feed_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      interest_progress: {
        Row: {
          created_at: string
          id: string
          section: string
          slug: string
          step_index: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          section: string
          slug: string
          step_index: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          section?: string
          slug?: string
          step_index?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      learning_plans: {
        Row: {
          created_at: string
          goal: string
          id: string
          reminder_time: string | null
          schedule: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          goal: string
          id?: string
          reminder_time?: string | null
          schedule?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          goal?: string
          id?: string
          reminder_time?: string | null
          schedule?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "learning_plans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_reads: {
        Row: {
          notification_id: string
          read_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          notification_id: string
          read_at?: string
          user_id: string
        }
        Update: {
          notification_id?: string
          read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_reads_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "notifications"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          branches: string[]
          category: string
          created_at: string
          id: string
          link: string | null
          message: string
          title: string
        }
        ComputedFields: never
        Insert: {
          branches?: string[]
          category: string
          created_at?: string
          id?: string
          link?: string | null
          message: string
          title: string
        }
        Update: {
          branches?: string[]
          category?: string
          created_at?: string
          id?: string
          link?: string | null
          message?: string
          title?: string
        }
        Relationships: []
      }
      opportunities: {
        Row: {
          approved: boolean
          branches: string[]
          city: string | null
          created_at: string
          deadline: string
          description: string | null
          id: string
          link: string
          remote: boolean
          required_skills: string[]
          source_name: string | null
          source_verified: boolean
          state: string | null
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          branches?: string[]
          city?: string | null
          created_at?: string
          deadline: string
          description?: string | null
          id?: string
          link: string
          remote?: boolean
          required_skills?: string[]
          source_name?: string | null
          source_verified?: boolean
          state?: string | null
          title: string
          type: string
        }
        Update: {
          approved?: boolean
          branches?: string[]
          city?: string | null
          created_at?: string
          deadline?: string
          description?: string | null
          id?: string
          link?: string
          remote?: boolean
          required_skills?: string[]
          source_name?: string | null
          source_verified?: boolean
          state?: string | null
          title?: string
          type?: string
        }
        Relationships: []
      }
      opportunity_applications: {
        Row: {
          created_at: string
          id: string
          opportunity_id: string
          reminder_enabled: boolean
          reminder_sent_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          opportunity_id: string
          reminder_enabled?: boolean
          reminder_sent_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          opportunity_id?: string
          reminder_enabled?: boolean
          reminder_sent_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "opportunity_applications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      podcasts: {
        Row: {
          audio_url: string | null
          category: string
          channel_name: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          published: boolean
          source_url: string | null
          title: string
          updated_at: string
          youtube_url: string
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          category: string
          channel_name?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          published?: boolean
          source_url?: string | null
          title: string
          updated_at?: string
          youtube_url: string
        }
        Update: {
          audio_url?: string | null
          category?: string
          channel_name?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          published?: boolean
          source_url?: string | null
          title?: string
          updated_at?: string
          youtube_url?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          branch: string | null
          city: string | null
          college: string | null
          college_year: string | null
          course_name: string | null
          created_at: string
          display_name: string | null
          full_name: string | null
          id: string
          onboarding_completed_at: string | null
          state: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          branch?: string | null
          city?: string | null
          college?: string | null
          college_year?: string | null
          course_name?: string | null
          created_at?: string
          display_name?: string | null
          full_name?: string | null
          id: string
          onboarding_completed_at?: string | null
          state?: string | null
          updated_at?: string
        }
        Update: {
          branch?: string | null
          city?: string | null
          college?: string | null
          college_year?: string | null
          course_name?: string | null
          created_at?: string
          display_name?: string | null
          full_name?: string | null
          id?: string
          onboarding_completed_at?: string | null
          state?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      project_comments: {
        Row: {
          author_name: string | null
          body: string
          created_at: string
          id: string
          project_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string | null
          body: string
          created_at?: string
          id?: string
          project_id: string
          user_id: string
        }
        Update: {
          author_name?: string | null
          body?: string
          created_at?: string
          id?: string
          project_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_comments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "student_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_files: {
        Row: {
          created_at: string
          file_name: string
          fingerprint: string | null
          id: string
          kind: string
          mime_type: string
          path: string
          project_id: string
          size_bytes: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          fingerprint?: string | null
          id?: string
          kind?: string
          mime_type: string
          path: string
          project_id: string
          size_bytes: number
          user_id: string
        }
        Update: {
          created_at?: string
          file_name?: string
          fingerprint?: string | null
          id?: string
          kind?: string
          mime_type?: string
          path?: string
          project_id?: string
          size_bytes?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_files_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "student_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_reports: {
        Row: {
          created_at: string
          details: string | null
          id: string
          project_id: string
          reason: string
          reporter_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string | null
          id?: string
          project_id: string
          reason: string
          reporter_id: string
          status?: string
        }
        Update: {
          created_at?: string
          details?: string | null
          id?: string
          project_id?: string
          reason?: string
          reporter_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_reports_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "student_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_votes: {
        Row: {
          created_at: string
          id: string
          project_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          project_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          project_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_votes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "student_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmaps: {
        Row: {
          branch: string
          content: NonNullable<Json>
          created_at: string
          description: string | null
          id: string
          published: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          branch: string
          content?: NonNullable<Json>
          created_at?: string
          description?: string | null
          id?: string
          published?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          branch?: string
          content?: NonNullable<Json>
          created_at?: string
          description?: string | null
          id?: string
          published?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      scribd_resources: {
        Row: {
          branch: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          scribd_url: string
          subject_name: string
          subject_slug: string
          title: string
          topic: string | null
          unit: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          branch: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          scribd_url: string
          subject_name: string
          subject_slug: string
          title: string
          topic?: string | null
          unit?: string | null
          updated_at?: string
        }
        Update: {
          branch?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          scribd_url?: string
          subject_name?: string
          subject_slug?: string
          title?: string
          topic?: string | null
          unit?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      skills: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          published: boolean
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          published?: boolean
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          published?: boolean
        }
        Relationships: []
      }
      student_profiles: {
        Row: {
          academic_year: string | null
          answer_style: string
          branch: string | null
          career_interests: string[]
          created_at: string
          current_subjects: string[]
          learning_level: string
          updated_at: string
          user_id: string
          weak_topics: string[]
        }
        ComputedFields: never
        Insert: {
          academic_year?: string | null
          answer_style?: string
          branch?: string | null
          career_interests?: string[]
          created_at?: string
          current_subjects?: string[]
          learning_level?: string
          updated_at?: string
          user_id: string
          weak_topics?: string[]
        }
        Update: {
          academic_year?: string | null
          answer_style?: string
          branch?: string | null
          career_interests?: string[]
          created_at?: string
          current_subjects?: string[]
          learning_level?: string
          updated_at?: string
          user_id?: string
          weak_topics?: string[]
        }
        Relationships: []
      }
      student_projects: {
        Row: {
          anonymous: boolean
          branch: string | null
          category: string | null
          comment_count: number
          components: string[]
          created_at: string
          demo_video_url: string | null
          description: string | null
          display_name: string | null
          duplicate_warning: Json | null
          expected_result: string | null
          final_result: string | null
          github_url: string | null
          helpful_count: number
          id: string
          outdated: boolean
          problem_statement: string | null
          project_status: string
          project_type: string
          published_at: string | null
          report_count: number
          review_note: string | null
          review_status: string
          steps: string[]
          submitted_at: string | null
          technologies: string[]
          title: string
          updated_at: string
          user_id: string
          visibility: string
          year_semester: string | null
        }
        ComputedFields: never
        Insert: {
          anonymous?: boolean
          branch?: string | null
          category?: string | null
          comment_count?: number
          components?: string[]
          created_at?: string
          demo_video_url?: string | null
          description?: string | null
          display_name?: string | null
          duplicate_warning?: Json | null
          expected_result?: string | null
          final_result?: string | null
          github_url?: string | null
          helpful_count?: number
          id?: string
          outdated?: boolean
          problem_statement?: string | null
          project_status?: string
          project_type?: string
          published_at?: string | null
          report_count?: number
          review_note?: string | null
          review_status?: string
          steps?: string[]
          submitted_at?: string | null
          technologies?: string[]
          title: string
          updated_at?: string
          user_id: string
          visibility?: string
          year_semester?: string | null
        }
        Update: {
          anonymous?: boolean
          branch?: string | null
          category?: string | null
          comment_count?: number
          components?: string[]
          created_at?: string
          demo_video_url?: string | null
          description?: string | null
          display_name?: string | null
          duplicate_warning?: Json | null
          expected_result?: string | null
          final_result?: string | null
          github_url?: string | null
          helpful_count?: number
          id?: string
          outdated?: boolean
          problem_statement?: string | null
          project_status?: string
          project_type?: string
          published_at?: string | null
          report_count?: number
          review_note?: string | null
          review_status?: string
          steps?: string[]
          submitted_at?: string | null
          technologies?: string[]
          title?: string
          updated_at?: string
          user_id?: string
          visibility?: string
          year_semester?: string | null
        }
        Relationships: []
      }
      study_plan_tasks: {
        Row: {
          created_at: string
          day_index: number
          detail: string
          done: boolean
          id: string
          minutes: number
          plan_id: string
          rescheduled_count: number
          scheduled_for: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_index?: number
          detail?: string
          done?: boolean
          id?: string
          minutes?: number
          plan_id: string
          rescheduled_count?: number
          scheduled_for: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          day_index?: number
          detail?: string
          done?: boolean
          id?: string
          minutes?: number
          plan_id?: string
          rescheduled_count?: number
          scheduled_for?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_plan_tasks_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "study_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      study_plans: {
        Row: {
          created_at: string
          days: number
          focus: string
          id: string
          kind: string
          start_date: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          days?: number
          focus?: string
          id?: string
          kind?: string
          start_date?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          days?: number
          focus?: string
          id?: string
          kind?: string
          start_date?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      topic_progress: {
        Row: {
          created_at: string
          id: string
          last_studied_at: string
          practice_count: number
          state: string
          subject_name: string
          subject_slug: string
          topic: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_studied_at?: string
          practice_count?: number
          state?: string
          subject_name?: string
          subject_slug: string
          topic: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_studied_at?: string
          practice_count?: number
          state?: string
          subject_name?: string
          subject_slug?: string
          topic?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_ai_usage: {
        Args: { _limit: number; _user_id: string }
        Returns: {
          allowed: boolean
          day_limit: number
          used: number
        }[]
      }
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
