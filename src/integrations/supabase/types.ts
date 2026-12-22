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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      admin_activity_log: {
        Row: {
          action: string
          actor: string
          created_at: string
          details: NonNullable<Json>
          id: string
          ip: string | null
          target_id: string | null
          target_type: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor?: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          ip?: string | null
          target_id?: string | null
          target_type?: string | null
          user_agent?: string | null
        }
        Update: {
          action?: string
          actor?: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          ip?: string | null
          target_id?: string | null
          target_type?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      admin_documents: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          approved_pdf_sha256: string | null
          automation_key: string | null
          created_at: string
          customer_email: string | null
          customer_name: string | null
          doc_type: string
          email_error: string | null
          email_message_id: string | null
          email_subject: string | null
          fields: NonNullable<Json>
          id: string
          number: string
          order_code: string | null
          order_id: string
          pdf_generated_at: string | null
          pdf_path: string | null
          pdf_sha256: string | null
          price_missing: boolean
          recipient: string | null
          send_attempts: number
          sent_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          approved_pdf_sha256?: string | null
          automation_key?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name?: string | null
          doc_type: string
          email_error?: string | null
          email_message_id?: string | null
          email_subject?: string | null
          fields?: NonNullable<Json>
          id?: string
          number: string
          order_code?: string | null
          order_id: string
          pdf_generated_at?: string | null
          pdf_path?: string | null
          pdf_sha256?: string | null
          price_missing?: boolean
          recipient?: string | null
          send_attempts?: number
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          approved_pdf_sha256?: string | null
          automation_key?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name?: string | null
          doc_type?: string
          email_error?: string | null
          email_message_id?: string | null
          email_subject?: string | null
          fields?: NonNullable<Json>
          id?: string
          number?: string
          order_code?: string | null
          order_id?: string
          pdf_generated_at?: string | null
          pdf_path?: string | null
          pdf_sha256?: string | null
          price_missing?: boolean
          recipient?: string | null
          send_attempts?: number
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      admin_notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          kind: string | null
          link: string | null
          order_code: string | null
          quote_id: string | null
          read: boolean
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          kind?: string | null
          link?: string | null
          order_code?: string | null
          quote_id?: string | null
          read?: boolean
          title: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          kind?: string | null
          link?: string | null
          order_code?: string | null
          quote_id?: string | null
          read?: boolean
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_notifications_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_security_settings: {
        Row: {
          fallback_disabled_at: string | null
          fallback_disabled_by: string | null
          fallback_password_enabled: boolean
          id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          fallback_disabled_at?: string | null
          fallback_disabled_by?: string | null
          fallback_password_enabled?: boolean
          id?: number
          updated_at?: string
        }
        Update: {
          fallback_disabled_at?: string | null
          fallback_disabled_by?: string | null
          fallback_password_enabled?: boolean
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      ai_settings: {
        Row: {
          created_at: string
          daily_call_limit: number
          enabled: boolean
          fallback_model: string | null
          id: number
          max_output_tokens: number
          model: string
          monthly_call_limit: number
          provider: string
          singleton: boolean
          temperature: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          daily_call_limit?: number
          enabled?: boolean
          fallback_model?: string | null
          id?: number
          max_output_tokens?: number
          model?: string
          monthly_call_limit?: number
          provider?: string
          singleton?: boolean
          temperature?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          daily_call_limit?: number
          enabled?: boolean
          fallback_model?: string | null
          id?: number
          max_output_tokens?: number
          model?: string
          monthly_call_limit?: number
          provider?: string
          singleton?: boolean
          temperature?: number
          updated_at?: string
        }
        Relationships: []
      }
      ai_usage_log: {
        Row: {
          completion_tokens: number | null
          context: NonNullable<Json>
          created_at: string
          error_message: string | null
          feature: string
          id: string
          latency_ms: number | null
          model: string
          ok: boolean
          prompt_tokens: number | null
          provider: string
          total_tokens: number | null
        }
        ComputedFields: never
        Insert: {
          completion_tokens?: number | null
          context?: NonNullable<Json>
          created_at?: string
          error_message?: string | null
          feature: string
          id?: string
          latency_ms?: number | null
          model: string
          ok?: boolean
          prompt_tokens?: number | null
          provider: string
          total_tokens?: number | null
        }
        Update: {
          completion_tokens?: number | null
          context?: NonNullable<Json>
          created_at?: string
          error_message?: string | null
          feature?: string
          id?: string
          latency_ms?: number | null
          model?: string
          ok?: boolean
          prompt_tokens?: number | null
          provider?: string
          total_tokens?: number | null
        }
        Relationships: []
      }
      automation_log: {
        Row: {
          attempts: number
          automation: string
          created_at: string
          detail: string | null
          error: string | null
          id: string
          idempotency_key: string
          order_code: string | null
          order_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          automation: string
          created_at?: string
          detail?: string | null
          error?: string | null
          id?: string
          idempotency_key: string
          order_code?: string | null
          order_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          automation?: string
          created_at?: string
          detail?: string | null
          error?: string | null
          id?: string
          idempotency_key?: string
          order_code?: string | null
          order_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      automation_state: {
        Row: {
          id: number
          last_error: string | null
          last_ok: boolean | null
          last_run_at: string | null
          lock_until: string | null
        }
        ComputedFields: never
        Insert: {
          id?: number
          last_error?: string | null
          last_ok?: boolean | null
          last_run_at?: string | null
          lock_until?: string | null
        }
        Update: {
          id?: number
          last_error?: string | null
          last_ok?: boolean | null
          last_run_at?: string | null
          lock_until?: string | null
        }
        Relationships: []
      }
      automations: {
        Row: {
          delay_days: number | null
          emails_customer: boolean
          enabled: boolean
          enabled_at: string | null
          key: string
          position: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          delay_days?: number | null
          emails_customer?: boolean
          enabled?: boolean
          enabled_at?: string | null
          key: string
          position?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          delay_days?: number | null
          emails_customer?: boolean
          enabled?: boolean
          enabled_at?: string | null
          key?: string
          position?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      design_input_analyses: {
        Row: {
          ai_output: Json | null
          analyzed_file_count: number
          assumptions: NonNullable<Json>
          category: string | null
          created_at: string
          customer_description: string | null
          design_input_type: string
          error: string | null
          files: NonNullable<Json>
          geometry_source: string | null
          id: string
          model: string | null
          order_id: string | null
          submission_id: string | null
          supplied_dimensions: string | null
          uncertainty: string | null
        }
        ComputedFields: never
        Insert: {
          ai_output?: Json | null
          analyzed_file_count?: number
          assumptions?: NonNullable<Json>
          category?: string | null
          created_at?: string
          customer_description?: string | null
          design_input_type: string
          error?: string | null
          files?: NonNullable<Json>
          geometry_source?: string | null
          id?: string
          model?: string | null
          order_id?: string | null
          submission_id?: string | null
          supplied_dimensions?: string | null
          uncertainty?: string | null
        }
        Update: {
          ai_output?: Json | null
          analyzed_file_count?: number
          assumptions?: NonNullable<Json>
          category?: string | null
          created_at?: string
          customer_description?: string | null
          design_input_type?: string
          error?: string | null
          files?: NonNullable<Json>
          geometry_source?: string | null
          id?: string
          model?: string | null
          order_id?: string | null
          submission_id?: string | null
          supplied_dimensions?: string | null
          uncertainty?: string | null
        }
        Relationships: []
      }
      email_order_intake: {
        Row: {
          ai_data: NonNullable<Json>
          attachments: NonNullable<Json>
          body_text: string | null
          confidence: number
          created_at: string
          error_message: string | null
          from_email: string
          from_name: string | null
          id: string
          message_id: string
          missing_fields: NonNullable<Json>
          order_id: string | null
          received_at: string
          status: string
          subject: string | null
          thread_id: string | null
          to_email: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_data?: NonNullable<Json>
          attachments?: NonNullable<Json>
          body_text?: string | null
          confidence?: number
          created_at?: string
          error_message?: string | null
          from_email: string
          from_name?: string | null
          id?: string
          message_id: string
          missing_fields?: NonNullable<Json>
          order_id?: string | null
          received_at?: string
          status?: string
          subject?: string | null
          thread_id?: string | null
          to_email?: string | null
          updated_at?: string
        }
        Update: {
          ai_data?: NonNullable<Json>
          attachments?: NonNullable<Json>
          body_text?: string | null
          confidence?: number
          created_at?: string
          error_message?: string | null
          from_email?: string
          from_name?: string | null
          id?: string
          message_id?: string
          missing_fields?: NonNullable<Json>
          order_id?: string | null
          received_at?: string
          status?: string
          subject?: string | null
          thread_id?: string | null
          to_email?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_order_intake_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_order_intake_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      factory_settings: {
        Row: {
          ai_modules: NonNullable<Json>
          allow_overnight_default: boolean
          company_info: NonNullable<Json>
          created_at: string
          currency: string
          hide_out_of_stock_materials: boolean
          id: string
          material_markup_pct: number
          min_hourly_rate_eur: number
          min_margin_pct: number
          min_order_value_eur: number
          min_production_charge_eur: number
          notifications: NonNullable<Json>
          singleton: boolean
          timeline_stages: NonNullable<Json>
          updated_at: string
          updated_by: string | null
          urgency_high_load_threshold_hours: number
          urgency_surcharge_flexible_eur: number
          urgency_surcharge_standard_eur: number
          urgency_surcharge_urgent_eur: number
          work_end_hour: number
          work_start_hour: number
        }
        ComputedFields: never
        Insert: {
          ai_modules?: NonNullable<Json>
          allow_overnight_default?: boolean
          company_info?: NonNullable<Json>
          created_at?: string
          currency?: string
          hide_out_of_stock_materials?: boolean
          id?: string
          material_markup_pct?: number
          min_hourly_rate_eur?: number
          min_margin_pct?: number
          min_order_value_eur?: number
          min_production_charge_eur?: number
          notifications?: NonNullable<Json>
          singleton?: boolean
          timeline_stages?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
          urgency_high_load_threshold_hours?: number
          urgency_surcharge_flexible_eur?: number
          urgency_surcharge_standard_eur?: number
          urgency_surcharge_urgent_eur?: number
          work_end_hour?: number
          work_start_hour?: number
        }
        Update: {
          ai_modules?: NonNullable<Json>
          allow_overnight_default?: boolean
          company_info?: NonNullable<Json>
          created_at?: string
          currency?: string
          hide_out_of_stock_materials?: boolean
          id?: string
          material_markup_pct?: number
          min_hourly_rate_eur?: number
          min_margin_pct?: number
          min_order_value_eur?: number
          min_production_charge_eur?: number
          notifications?: NonNullable<Json>
          singleton?: boolean
          timeline_stages?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
          urgency_high_load_threshold_hours?: number
          urgency_surcharge_flexible_eur?: number
          urgency_surcharge_standard_eur?: number
          urgency_surcharge_urgent_eur?: number
          work_end_hour?: number
          work_start_hour?: number
        }
        Relationships: []
      }
      machine_calendar_blocks: {
        Row: {
          created_at: string
          ends_at: string
          id: string
          kind: string
          machine_id: string
          notes: string | null
          starts_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at: string
          id?: string
          kind?: string
          machine_id: string
          notes?: string | null
          starts_at: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          ends_at?: string
          id?: string
          kind?: string
          machine_id?: string
          notes?: string | null
          starts_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "machine_calendar_blocks_machine_id_fkey"
            columns: ["machine_id"]
            isOneToOne: false
            referencedRelation: "machines"
            referencedColumns: ["id"]
          },
        ]
      }
      machines: {
        Row: {
          active: boolean
          build_volume_mm: Json | null
          created_at: string
          hourly_cost: number | null
          hours_since_service: number
          id: string
          kind: string
          last_service_at: string | null
          model: string | null
          name: string
          nozzles: Json | null
          power_watts: number | null
          service_interval_hours: number
          specs: Json | null
          status: string
          total_hours: number
          updated_at: string
          vendor: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          build_volume_mm?: Json | null
          created_at?: string
          hourly_cost?: number | null
          hours_since_service?: number
          id?: string
          kind: string
          last_service_at?: string | null
          model?: string | null
          name: string
          nozzles?: Json | null
          power_watts?: number | null
          service_interval_hours?: number
          specs?: Json | null
          status?: string
          total_hours?: number
          updated_at?: string
          vendor?: string | null
        }
        Update: {
          active?: boolean
          build_volume_mm?: Json | null
          created_at?: string
          hourly_cost?: number | null
          hours_since_service?: number
          id?: string
          kind?: string
          last_service_at?: string | null
          model?: string | null
          name?: string
          nozzles?: Json | null
          power_watts?: number | null
          service_interval_hours?: number
          specs?: Json | null
          status?: string
          total_hours?: number
          updated_at?: string
          vendor?: string | null
        }
        Relationships: []
      }
      mail_sync_auto_labels: {
        Row: {
          reason: string | null
          target: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          reason?: string | null
          target: string
          updated_at?: string
          value: string
        }
        Update: {
          reason?: string | null
          target?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      mail_sync_cron_auth: {
        Row: {
          created_at: string
          id: number
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          token_hash: string
        }
        Update: {
          created_at?: string
          id?: number
          token_hash?: string
        }
        Relationships: []
      }
      mail_sync_messages: {
        Row: {
          action: string | null
          attachment_names: string[]
          classification: string | null
          created_at: string
          direction: string
          error: string | null
          folder: string
          from_email: string | null
          from_name: string | null
          id: string
          in_reply_to: string | null
          match_headers: NonNullable<Json>
          match_reason: string | null
          message_id: string
          notion_log_page_id: string | null
          notion_order_page_id: string | null
          notion_order_record: string | null
          refs: string[]
          request_id: string | null
          sent_at: string | null
          snippet: string | null
          status: string
          subject: string | null
          thread_root: string | null
          to_emails: string[]
          uid: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action?: string | null
          attachment_names?: string[]
          classification?: string | null
          created_at?: string
          direction: string
          error?: string | null
          folder: string
          from_email?: string | null
          from_name?: string | null
          id?: string
          in_reply_to?: string | null
          match_headers?: NonNullable<Json>
          match_reason?: string | null
          message_id: string
          notion_log_page_id?: string | null
          notion_order_page_id?: string | null
          notion_order_record?: string | null
          refs?: string[]
          request_id?: string | null
          sent_at?: string | null
          snippet?: string | null
          status?: string
          subject?: string | null
          thread_root?: string | null
          to_emails?: string[]
          uid?: number | null
          updated_at?: string
        }
        Update: {
          action?: string | null
          attachment_names?: string[]
          classification?: string | null
          created_at?: string
          direction?: string
          error?: string | null
          folder?: string
          from_email?: string | null
          from_name?: string | null
          id?: string
          in_reply_to?: string | null
          match_headers?: NonNullable<Json>
          match_reason?: string | null
          message_id?: string
          notion_log_page_id?: string | null
          notion_order_page_id?: string | null
          notion_order_record?: string | null
          refs?: string[]
          request_id?: string | null
          sent_at?: string | null
          snippet?: string | null
          status?: string
          subject?: string | null
          thread_root?: string | null
          to_emails?: string[]
          uid?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mail_sync_messages_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "mail_sync_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      mail_sync_request_keys: {
        Row: {
          created_at: string
          key: string
          request_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          request_id: string
        }
        Update: {
          created_at?: string
          key?: string
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mail_sync_request_keys_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "mail_sync_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      mail_sync_requests: {
        Row: {
          classification: string | null
          classification_reason: string | null
          created_at: string
          customer_email: string | null
          customer_name: string | null
          id: string
          last_activity_at: string | null
          last_customer_at: string | null
          last_reply_at: string | null
          notion_claim_until: string | null
          notion_page_id: string | null
          order_check: string | null
          order_code: string
          order_id: string | null
          received_at: string | null
          removed_at: string | null
          reply_state: string | null
          source: string
          status: string | null
          subject: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          classification?: string | null
          classification_reason?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name?: string | null
          id?: string
          last_activity_at?: string | null
          last_customer_at?: string | null
          last_reply_at?: string | null
          notion_claim_until?: string | null
          notion_page_id?: string | null
          order_check?: string | null
          order_code: string
          order_id?: string | null
          received_at?: string | null
          removed_at?: string | null
          reply_state?: string | null
          source: string
          status?: string | null
          subject?: string | null
          updated_at?: string
        }
        Update: {
          classification?: string | null
          classification_reason?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name?: string | null
          id?: string
          last_activity_at?: string | null
          last_customer_at?: string | null
          last_reply_at?: string | null
          notion_claim_until?: string | null
          notion_page_id?: string | null
          order_check?: string | null
          order_code?: string
          order_id?: string | null
          received_at?: string | null
          removed_at?: string | null
          reply_state?: string | null
          source?: string
          status?: string | null
          subject?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      mail_sync_runs: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          counts: NonNullable<Json>
          error: string | null
          finished_at: string | null
          id: string
          mode: string
          ok: boolean | null
          report: NonNullable<Json>
          started_at: string
          trigger: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          counts?: NonNullable<Json>
          error?: string | null
          finished_at?: string | null
          id?: string
          mode: string
          ok?: boolean | null
          report?: NonNullable<Json>
          started_at?: string
          trigger: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          counts?: NonNullable<Json>
          error?: string | null
          finished_at?: string | null
          id?: string
          mode?: string
          ok?: boolean | null
          report?: NonNullable<Json>
          started_at?: string
          trigger?: string
        }
        Relationships: []
      }
      mail_sync_settings: {
        Row: {
          history_cutoff: string
          history_import: boolean
          history_stale_days: number
          id: number
          ignore_senders: string[]
          internal_senders: string[]
          last_run_at: string | null
          live_writes: boolean
          lock_until: string | null
          lookback_days: number
          max_per_folder: number
          min_interval_seconds: number
          updated_at: string
          updated_by: string | null
          website_hook: boolean
        }
        ComputedFields: never
        Insert: {
          history_cutoff?: string
          history_import?: boolean
          history_stale_days?: number
          id?: number
          ignore_senders?: string[]
          internal_senders?: string[]
          last_run_at?: string | null
          live_writes?: boolean
          lock_until?: string | null
          lookback_days?: number
          max_per_folder?: number
          min_interval_seconds?: number
          updated_at?: string
          updated_by?: string | null
          website_hook?: boolean
        }
        Update: {
          history_cutoff?: string
          history_import?: boolean
          history_stale_days?: number
          id?: number
          ignore_senders?: string[]
          internal_senders?: string[]
          last_run_at?: string | null
          live_writes?: boolean
          lock_until?: string | null
          lookback_days?: number
          max_per_folder?: number
          min_interval_seconds?: number
          updated_at?: string
          updated_by?: string | null
          website_hook?: boolean
        }
        Relationships: []
      }
      mail_sync_state: {
        Row: {
          folder: string
          last_uid: number
          uidvalidity: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          folder: string
          last_uid?: number
          uidvalidity?: number | null
          updated_at?: string
        }
        Update: {
          folder?: string
          last_uid?: number
          uidvalidity?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      material_estimates: {
        Row: {
          ai_output: Json | null
          assumptions: NonNullable<Json>
          confidence: number | null
          cost_per_kg: number | null
          created_at: string
          customer_dto: NonNullable<Json>
          density_g_cm3: number | null
          design_input_type: string | null
          fingerprint: string
          geometry: NonNullable<Json>
          geometry_source: string
          id: string
          inputs: NonNullable<Json>
          ip_hash: string | null
          kg: number | null
          kg_max: number | null
          kg_min: number | null
          markup_pct: number | null
          material_code: string | null
          material_cost: number | null
          material_label: string | null
          missing_fields: NonNullable<Json>
          mode: string
          model: string | null
          order_id: string | null
          price: number | null
          price_max: number | null
          price_min: number | null
          quantity: number
          service: string | null
          submission_id: string | null
          thickness_mm: number | null
          uncertainty: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_output?: Json | null
          assumptions?: NonNullable<Json>
          confidence?: number | null
          cost_per_kg?: number | null
          created_at?: string
          customer_dto?: NonNullable<Json>
          density_g_cm3?: number | null
          design_input_type?: string | null
          fingerprint: string
          geometry?: NonNullable<Json>
          geometry_source?: string
          id?: string
          inputs?: NonNullable<Json>
          ip_hash?: string | null
          kg?: number | null
          kg_max?: number | null
          kg_min?: number | null
          markup_pct?: number | null
          material_code?: string | null
          material_cost?: number | null
          material_label?: string | null
          missing_fields?: NonNullable<Json>
          mode?: string
          model?: string | null
          order_id?: string | null
          price?: number | null
          price_max?: number | null
          price_min?: number | null
          quantity?: number
          service?: string | null
          submission_id?: string | null
          thickness_mm?: number | null
          uncertainty?: string | null
          updated_at?: string
        }
        Update: {
          ai_output?: Json | null
          assumptions?: NonNullable<Json>
          confidence?: number | null
          cost_per_kg?: number | null
          created_at?: string
          customer_dto?: NonNullable<Json>
          density_g_cm3?: number | null
          design_input_type?: string | null
          fingerprint?: string
          geometry?: NonNullable<Json>
          geometry_source?: string
          id?: string
          inputs?: NonNullable<Json>
          ip_hash?: string | null
          kg?: number | null
          kg_max?: number | null
          kg_min?: number | null
          markup_pct?: number | null
          material_code?: string | null
          material_cost?: number | null
          material_label?: string | null
          missing_fields?: NonNullable<Json>
          mode?: string
          model?: string | null
          order_id?: string | null
          price?: number | null
          price_max?: number | null
          price_min?: number | null
          quantity?: number
          service?: string | null
          submission_id?: string | null
          thickness_mm?: number | null
          uncertainty?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "material_estimates_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_estimates_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      materials: {
        Row: {
          active: boolean
          code: string
          color: string | null
          created_at: string
          density_g_cm3: number | null
          family: string
          id: string
          internal_notes: string | null
          last_restocked_at: string | null
          minimum_stock_kg: number | null
          name: string
          price_per_kg: number | null
          process: string
          properties: Json | null
          status: string
          stock_kg: number | null
          supplier: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          color?: string | null
          created_at?: string
          density_g_cm3?: number | null
          family: string
          id?: string
          internal_notes?: string | null
          last_restocked_at?: string | null
          minimum_stock_kg?: number | null
          name: string
          price_per_kg?: number | null
          process: string
          properties?: Json | null
          status?: string
          stock_kg?: number | null
          supplier?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          code?: string
          color?: string | null
          created_at?: string
          density_g_cm3?: number | null
          family?: string
          id?: string
          internal_notes?: string | null
          last_restocked_at?: string | null
          minimum_stock_kg?: number | null
          name?: string
          price_per_kg?: number | null
          process?: string
          properties?: Json | null
          status?: string
          stock_kg?: number | null
          supplier?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      offer_response_links: {
        Row: {
          created_at: string
          decision: string | null
          document_id: string
          expires_at: string
          id: string
          note: string | null
          order_id: string
          purpose: string
          token_hash: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decision?: string | null
          document_id: string
          expires_at: string
          id?: string
          note?: string | null
          order_id: string
          purpose?: string
          token_hash: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          decision?: string | null
          document_id?: string
          expires_at?: string
          id?: string
          note?: string | null
          order_id?: string
          purpose?: string
          token_hash?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "offer_response_links_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "admin_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      order_code_counters: {
        Row: {
          last_seq: number
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          last_seq: number
          updated_at?: string
          year: number
        }
        Update: {
          last_seq?: number
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      order_emails: {
        Row: {
          ai_generated: boolean
          ai_instruction: string | null
          ai_regenerations: number
          attachments_count: number
          body_text: string | null
          cc: string | null
          created_at: string
          direction: string
          email_type: string
          error_message: string | null
          html: string | null
          http_status: number | null
          id: string
          idempotency_key: string | null
          last_attempt_at: string | null
          order_code: string | null
          order_id: string | null
          payload: NonNullable<Json>
          provider: string
          provider_message_id: string | null
          recipient: string
          reply_to: string | null
          retry_count: number
          sender: string | null
          sent_at: string | null
          status: string
          subject: string
          thread_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_generated?: boolean
          ai_instruction?: string | null
          ai_regenerations?: number
          attachments_count?: number
          body_text?: string | null
          cc?: string | null
          created_at?: string
          direction?: string
          email_type?: string
          error_message?: string | null
          html?: string | null
          http_status?: number | null
          id?: string
          idempotency_key?: string | null
          last_attempt_at?: string | null
          order_code?: string | null
          order_id?: string | null
          payload?: NonNullable<Json>
          provider?: string
          provider_message_id?: string | null
          recipient: string
          reply_to?: string | null
          retry_count?: number
          sender?: string | null
          sent_at?: string | null
          status?: string
          subject: string
          thread_id?: string | null
          updated_at?: string
        }
        Update: {
          ai_generated?: boolean
          ai_instruction?: string | null
          ai_regenerations?: number
          attachments_count?: number
          body_text?: string | null
          cc?: string | null
          created_at?: string
          direction?: string
          email_type?: string
          error_message?: string | null
          html?: string | null
          http_status?: number | null
          id?: string
          idempotency_key?: string | null
          last_attempt_at?: string | null
          order_code?: string | null
          order_id?: string | null
          payload?: NonNullable<Json>
          provider?: string
          provider_message_id?: string | null
          recipient?: string
          reply_to?: string | null
          retry_count?: number
          sender?: string | null
          sent_at?: string | null
          status?: string
          subject?: string
          thread_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_emails_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_emails_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_events: {
        Row: {
          actor: Database["public"]["Enums"]["actor_role"]
          attachment_path: string | null
          color_tag: string | null
          created_at: string
          description: string | null
          event_type: string
          id: string
          image_path: string | null
          order_id: string
          payload: NonNullable<Json>
          title: string
          visibility: Database["public"]["Enums"]["file_visibility"]
        }
        ComputedFields: never
        Insert: {
          actor?: Database["public"]["Enums"]["actor_role"]
          attachment_path?: string | null
          color_tag?: string | null
          created_at?: string
          description?: string | null
          event_type: string
          id?: string
          image_path?: string | null
          order_id: string
          payload?: NonNullable<Json>
          title: string
          visibility?: Database["public"]["Enums"]["file_visibility"]
        }
        Update: {
          actor?: Database["public"]["Enums"]["actor_role"]
          attachment_path?: string | null
          color_tag?: string | null
          created_at?: string
          description?: string | null
          event_type?: string
          id?: string
          image_path?: string | null
          order_id?: string
          payload?: NonNullable<Json>
          title?: string
          visibility?: Database["public"]["Enums"]["file_visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "order_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_files: {
        Row: {
          created_at: string
          file_name: string
          file_path: string
          file_type: string | null
          geometry_hash: string | null
          id: string
          metadata: NonNullable<Json>
          order_id: string
          size_bytes: number | null
          uploaded_by: Database["public"]["Enums"]["actor_role"]
          visibility: Database["public"]["Enums"]["file_visibility"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_path: string
          file_type?: string | null
          geometry_hash?: string | null
          id?: string
          metadata?: NonNullable<Json>
          order_id: string
          size_bytes?: number | null
          uploaded_by?: Database["public"]["Enums"]["actor_role"]
          visibility?: Database["public"]["Enums"]["file_visibility"]
        }
        Update: {
          created_at?: string
          file_name?: string
          file_path?: string
          file_type?: string | null
          geometry_hash?: string | null
          id?: string
          metadata?: NonNullable<Json>
          order_id?: string
          size_bytes?: number | null
          uploaded_by?: Database["public"]["Enums"]["actor_role"]
          visibility?: Database["public"]["Enums"]["file_visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "order_files_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_files_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_messages: {
        Row: {
          author_id: string | null
          body: string
          created_at: string
          from_role: Database["public"]["Enums"]["actor_role"]
          id: string
          order_id: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          body: string
          created_at?: string
          from_role: Database["public"]["Enums"]["actor_role"]
          id?: string
          order_id: string
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string
          from_role?: Database["public"]["Enums"]["actor_role"]
          id?: string
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_messages_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_messages_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          company: string | null
          courier: string | null
          created_at: string
          currency: string
          customer_email: string
          customer_name: string
          customer_phone: string | null
          dimensions: string | null
          due_date: string | null
          estimated_delivery: string | null
          id: string
          internal_notes: string | null
          invoice_file_path: string | null
          material: string | null
          message: string | null
          metadata: NonNullable<Json>
          order_code: string | null
          priority: Database["public"]["Enums"]["order_priority"]
          quantity: string | null
          quote_price: number | null
          service: string | null
          source: Database["public"]["Enums"]["order_source"]
          status: Database["public"]["Enums"]["order_status"]
          tracking_number: string | null
          tracking_url: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          courier?: string | null
          created_at?: string
          currency?: string
          customer_email: string
          customer_name: string
          customer_phone?: string | null
          dimensions?: string | null
          due_date?: string | null
          estimated_delivery?: string | null
          id?: string
          internal_notes?: string | null
          invoice_file_path?: string | null
          material?: string | null
          message?: string | null
          metadata?: NonNullable<Json>
          order_code?: string | null
          priority?: Database["public"]["Enums"]["order_priority"]
          quantity?: string | null
          quote_price?: number | null
          service?: string | null
          source?: Database["public"]["Enums"]["order_source"]
          status?: Database["public"]["Enums"]["order_status"]
          tracking_number?: string | null
          tracking_url?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          company?: string | null
          courier?: string | null
          created_at?: string
          currency?: string
          customer_email?: string
          customer_name?: string
          customer_phone?: string | null
          dimensions?: string | null
          due_date?: string | null
          estimated_delivery?: string | null
          id?: string
          internal_notes?: string | null
          invoice_file_path?: string | null
          material?: string | null
          message?: string | null
          metadata?: NonNullable<Json>
          order_code?: string | null
          priority?: Database["public"]["Enums"]["order_priority"]
          quantity?: string | null
          quote_price?: number | null
          service?: string | null
          source?: Database["public"]["Enums"]["order_source"]
          status?: Database["public"]["Enums"]["order_status"]
          tracking_number?: string | null
          tracking_url?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      printing_material_catalog: {
        Row: {
          code: string
          family: string
          in_stock: boolean
          material_id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          code: string
          family: string
          in_stock: boolean
          material_id: string
          name: string
        }
        Update: {
          code?: string
          family?: string
          in_stock?: boolean
          material_id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "printing_material_catalog_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: true
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
        ]
      }
      production_jobs: {
        Row: {
          actual_finish: string | null
          actual_start: string | null
          analysis_id: string | null
          created_at: string
          estimated_hours: number | null
          id: string
          machine_id: string | null
          material_code: string | null
          notes: string | null
          order_id: string
          overnight_ok: boolean
          planned_finish: string | null
          planned_start: string | null
          priority_score: number
          queue_position: number | null
          risk: Database["public"]["Enums"]["production_risk"]
          state: Database["public"]["Enums"]["production_job_state"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actual_finish?: string | null
          actual_start?: string | null
          analysis_id?: string | null
          created_at?: string
          estimated_hours?: number | null
          id?: string
          machine_id?: string | null
          material_code?: string | null
          notes?: string | null
          order_id: string
          overnight_ok?: boolean
          planned_finish?: string | null
          planned_start?: string | null
          priority_score?: number
          queue_position?: number | null
          risk?: Database["public"]["Enums"]["production_risk"]
          state?: Database["public"]["Enums"]["production_job_state"]
          updated_at?: string
        }
        Update: {
          actual_finish?: string | null
          actual_start?: string | null
          analysis_id?: string | null
          created_at?: string
          estimated_hours?: number | null
          id?: string
          machine_id?: string | null
          material_code?: string | null
          notes?: string | null
          order_id?: string
          overnight_ok?: boolean
          planned_finish?: string | null
          planned_start?: string | null
          priority_score?: number
          queue_position?: number | null
          risk?: Database["public"]["Enums"]["production_risk"]
          state?: Database["public"]["Enums"]["production_job_state"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "production_jobs_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "customer_order_estimates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_jobs_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "project_analyses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_jobs_machine_id_fkey"
            columns: ["machine_id"]
            isOneToOne: false
            referencedRelation: "machines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_jobs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_jobs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          company: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      proforma_lines: {
        Row: {
          auto_managed: boolean
          created_at: string
          description: string
          discount_pct: number
          id: string
          position: number
          proforma_id: string
          qty: number
          unit: string
          unit_price: number
          vat_pct: number
        }
        ComputedFields: never
        Insert: {
          auto_managed?: boolean
          created_at?: string
          description?: string
          discount_pct?: number
          id?: string
          position?: number
          proforma_id: string
          qty?: number
          unit?: string
          unit_price?: number
          vat_pct?: number
        }
        Update: {
          auto_managed?: boolean
          created_at?: string
          description?: string
          discount_pct?: number
          id?: string
          position?: number
          proforma_id?: string
          qty?: number
          unit?: string
          unit_price?: number
          vat_pct?: number
        }
        Relationships: [
          {
            foreignKeyName: "proforma_lines_proforma_id_fkey"
            columns: ["proforma_id"]
            isOneToOne: false
            referencedRelation: "proformas"
            referencedColumns: ["id"]
          },
        ]
      }
      proformas: {
        Row: {
          admin_user: string | null
          auto_sync: boolean
          body: string | null
          cc: string | null
          created_at: string
          customer_snapshot: NonNullable<Json>
          deposit_amount: number
          due_date: string | null
          email_error: string | null
          email_message_id: string | null
          email_status: string | null
          financial_snapshot: NonNullable<Json>
          id: string
          notes: string | null
          number: string
          order_id: string
          order_signature: string | null
          paid_amount: number
          parent_proforma_id: string | null
          pdf_generated_at: string | null
          pdf_path: string | null
          recipient: string | null
          revision: number
          sent_at: string | null
          status: string
          subject: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_user?: string | null
          auto_sync?: boolean
          body?: string | null
          cc?: string | null
          created_at?: string
          customer_snapshot?: NonNullable<Json>
          deposit_amount?: number
          due_date?: string | null
          email_error?: string | null
          email_message_id?: string | null
          email_status?: string | null
          financial_snapshot?: NonNullable<Json>
          id?: string
          notes?: string | null
          number: string
          order_id: string
          order_signature?: string | null
          paid_amount?: number
          parent_proforma_id?: string | null
          pdf_generated_at?: string | null
          pdf_path?: string | null
          recipient?: string | null
          revision?: number
          sent_at?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
        }
        Update: {
          admin_user?: string | null
          auto_sync?: boolean
          body?: string | null
          cc?: string | null
          created_at?: string
          customer_snapshot?: NonNullable<Json>
          deposit_amount?: number
          due_date?: string | null
          email_error?: string | null
          email_message_id?: string | null
          email_status?: string | null
          financial_snapshot?: NonNullable<Json>
          id?: string
          notes?: string | null
          number?: string
          order_id?: string
          order_signature?: string | null
          paid_amount?: number
          parent_proforma_id?: string | null
          pdf_generated_at?: string | null
          pdf_path?: string | null
          recipient?: string | null
          revision?: number
          sent_at?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "proformas_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proformas_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proformas_parent_proforma_id_fkey"
            columns: ["parent_proforma_id"]
            isOneToOne: false
            referencedRelation: "proformas"
            referencedColumns: ["id"]
          },
        ]
      }
      project_analyses: {
        Row: {
          actual_cost_eur: number | null
          actual_material_g: number | null
          actual_print_hours: number | null
          admin_overrides: Json | null
          ai_recommendations: Json | null
          ai_summary: string | null
          ai_warnings: Json | null
          complexity_band: string | null
          complexity_score: number | null
          confidence: number | null
          confidence_band: string | null
          cost_breakdown: Json | null
          created_at: string
          created_by: string | null
          dfm_score: number | null
          estimated_cost_eur: number | null
          estimated_layers: number | null
          estimated_material_g: number | null
          estimated_print_hours: number | null
          extrusion_length_m: number | null
          file_id: string | null
          file_name: string | null
          geometry_hash: string | null
          id: string
          internal_cost_eur: number | null
          locked_until: string | null
          machine_cost_eur: number | null
          margin_pct: number | null
          material_cost_eur: number | null
          order_id: string | null
          preparation_fee_eur: number | null
          price_explanation: string | null
          pricing_engine_version: string | null
          printability_score: number | null
          production_mode: string | null
          profit_eur: number | null
          project_id: string | null
          quality_predictions: Json | null
          quote_fingerprint: string | null
          quote_price_eur: number | null
          raw: Json | null
          recommended_infill_pct: number | null
          recommended_layer_height_mm: number | null
          recommended_material: string | null
          recommended_nozzle: string | null
          recommended_orientation: string | null
          risk_analysis: Json | null
          service: string
          support_difficulty: string | null
          support_hours: number | null
          support_volume_cm3: number | null
          travel_length_m: number | null
          use_type: string | null
        }
        ComputedFields: never
        Insert: {
          actual_cost_eur?: number | null
          actual_material_g?: number | null
          actual_print_hours?: number | null
          admin_overrides?: Json | null
          ai_recommendations?: Json | null
          ai_summary?: string | null
          ai_warnings?: Json | null
          complexity_band?: string | null
          complexity_score?: number | null
          confidence?: number | null
          confidence_band?: string | null
          cost_breakdown?: Json | null
          created_at?: string
          created_by?: string | null
          dfm_score?: number | null
          estimated_cost_eur?: number | null
          estimated_layers?: number | null
          estimated_material_g?: number | null
          estimated_print_hours?: number | null
          extrusion_length_m?: number | null
          file_id?: string | null
          file_name?: string | null
          geometry_hash?: string | null
          id?: string
          internal_cost_eur?: number | null
          locked_until?: string | null
          machine_cost_eur?: number | null
          margin_pct?: number | null
          material_cost_eur?: number | null
          order_id?: string | null
          preparation_fee_eur?: number | null
          price_explanation?: string | null
          pricing_engine_version?: string | null
          printability_score?: number | null
          production_mode?: string | null
          profit_eur?: number | null
          project_id?: string | null
          quality_predictions?: Json | null
          quote_fingerprint?: string | null
          quote_price_eur?: number | null
          raw?: Json | null
          recommended_infill_pct?: number | null
          recommended_layer_height_mm?: number | null
          recommended_material?: string | null
          recommended_nozzle?: string | null
          recommended_orientation?: string | null
          risk_analysis?: Json | null
          service?: string
          support_difficulty?: string | null
          support_hours?: number | null
          support_volume_cm3?: number | null
          travel_length_m?: number | null
          use_type?: string | null
        }
        Update: {
          actual_cost_eur?: number | null
          actual_material_g?: number | null
          actual_print_hours?: number | null
          admin_overrides?: Json | null
          ai_recommendations?: Json | null
          ai_summary?: string | null
          ai_warnings?: Json | null
          complexity_band?: string | null
          complexity_score?: number | null
          confidence?: number | null
          confidence_band?: string | null
          cost_breakdown?: Json | null
          created_at?: string
          created_by?: string | null
          dfm_score?: number | null
          estimated_cost_eur?: number | null
          estimated_layers?: number | null
          estimated_material_g?: number | null
          estimated_print_hours?: number | null
          extrusion_length_m?: number | null
          file_id?: string | null
          file_name?: string | null
          geometry_hash?: string | null
          id?: string
          internal_cost_eur?: number | null
          locked_until?: string | null
          machine_cost_eur?: number | null
          margin_pct?: number | null
          material_cost_eur?: number | null
          order_id?: string | null
          preparation_fee_eur?: number | null
          price_explanation?: string | null
          pricing_engine_version?: string | null
          printability_score?: number | null
          production_mode?: string | null
          profit_eur?: number | null
          project_id?: string | null
          quality_predictions?: Json | null
          quote_fingerprint?: string | null
          quote_price_eur?: number | null
          raw?: Json | null
          recommended_infill_pct?: number | null
          recommended_layer_height_mm?: number | null
          recommended_material?: string | null
          recommended_nozzle?: string | null
          recommended_orientation?: string | null
          risk_analysis?: Json | null
          service?: string
          support_difficulty?: string | null
          support_hours?: number | null
          support_volume_cm3?: number | null
          travel_length_m?: number | null
          use_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_analyses_file_id_fkey"
            columns: ["file_id"]
            isOneToOne: false
            referencedRelation: "order_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_analyses_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_analyses_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_analyses_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          archived: boolean
          created_at: string
          customer_email: string
          customer_name: string | null
          id: string
          name: string | null
          notes: string | null
          order_id: string | null
          priority: string
          production_mode: string | null
          project_code: string | null
          service: string
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          created_at?: string
          customer_email: string
          customer_name?: string | null
          id?: string
          name?: string | null
          notes?: string | null
          order_id?: string | null
          priority?: string
          production_mode?: string | null
          project_code?: string | null
          service?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          archived?: boolean
          created_at?: string
          customer_email?: string
          customer_name?: string | null
          id?: string
          name?: string | null
          notes?: string | null
          order_id?: string | null
          priority?: string
          production_mode?: string | null
          project_code?: string | null
          service?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projects_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_decisions: {
        Row: {
          accepted_price: number | null
          admin_user: string | null
          created_at: string
          currency: string
          customer_message: string | null
          decision_origin: string
          decline_reason_code: string | null
          decline_reason_text: string | null
          delivery_time: string | null
          email_error: string | null
          email_message_id: string | null
          email_sent_at: string | null
          email_status: string
          email_subject: string | null
          id: string
          new_status: string
          order_id: string
          payment_terms: string | null
          previous_status: string | null
          recipient_email: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_price?: number | null
          admin_user?: string | null
          created_at?: string
          currency?: string
          customer_message?: string | null
          decision_origin?: string
          decline_reason_code?: string | null
          decline_reason_text?: string | null
          delivery_time?: string | null
          email_error?: string | null
          email_message_id?: string | null
          email_sent_at?: string | null
          email_status?: string
          email_subject?: string | null
          id?: string
          new_status: string
          order_id: string
          payment_terms?: string | null
          previous_status?: string | null
          recipient_email?: string | null
        }
        Update: {
          accepted_price?: number | null
          admin_user?: string | null
          created_at?: string
          currency?: string
          customer_message?: string | null
          decision_origin?: string
          decline_reason_code?: string | null
          decline_reason_text?: string | null
          delivery_time?: string | null
          email_error?: string | null
          email_message_id?: string | null
          email_sent_at?: string | null
          email_status?: string
          email_subject?: string | null
          id?: string
          new_status?: string
          order_id?: string
          payment_terms?: string | null
          previous_status?: string | null
          recipient_email?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quote_decisions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_decisions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_documents: {
        Row: {
          accepted_at: string | null
          admin_user: string | null
          cc: string | null
          converted_at: string | null
          converted_order_id: string | null
          created_at: string
          customer_snapshot: NonNullable<Json>
          data_signature: string | null
          email_body: string | null
          email_error: string | null
          email_message_id: string | null
          email_status: string | null
          email_subject: string | null
          financial_snapshot: NonNullable<Json>
          id: string
          image_data_url: string | null
          image_path: string | null
          lines: NonNullable<Json>
          number: string
          order_id: string
          order_snapshot: NonNullable<Json>
          pdf_generated_at: string | null
          pdf_path: string | null
          project: NonNullable<Json>
          recipient: string | null
          rejected_at: string | null
          replaces_quote_id: string | null
          sent_at: string | null
          seq: number
          source_message_id: string | null
          source_thread_id: string | null
          status: string
          terms: NonNullable<Json>
          updated_at: string
          viewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          admin_user?: string | null
          cc?: string | null
          converted_at?: string | null
          converted_order_id?: string | null
          created_at?: string
          customer_snapshot?: NonNullable<Json>
          data_signature?: string | null
          email_body?: string | null
          email_error?: string | null
          email_message_id?: string | null
          email_status?: string | null
          email_subject?: string | null
          financial_snapshot?: NonNullable<Json>
          id?: string
          image_data_url?: string | null
          image_path?: string | null
          lines?: NonNullable<Json>
          number: string
          order_id: string
          order_snapshot?: NonNullable<Json>
          pdf_generated_at?: string | null
          pdf_path?: string | null
          project?: NonNullable<Json>
          recipient?: string | null
          rejected_at?: string | null
          replaces_quote_id?: string | null
          sent_at?: string | null
          seq: number
          source_message_id?: string | null
          source_thread_id?: string | null
          status?: string
          terms?: NonNullable<Json>
          updated_at?: string
          viewed_at?: string | null
        }
        Update: {
          accepted_at?: string | null
          admin_user?: string | null
          cc?: string | null
          converted_at?: string | null
          converted_order_id?: string | null
          created_at?: string
          customer_snapshot?: NonNullable<Json>
          data_signature?: string | null
          email_body?: string | null
          email_error?: string | null
          email_message_id?: string | null
          email_status?: string | null
          email_subject?: string | null
          financial_snapshot?: NonNullable<Json>
          id?: string
          image_data_url?: string | null
          image_path?: string | null
          lines?: NonNullable<Json>
          number?: string
          order_id?: string
          order_snapshot?: NonNullable<Json>
          pdf_generated_at?: string | null
          pdf_path?: string | null
          project?: NonNullable<Json>
          recipient?: string | null
          rejected_at?: string | null
          replaces_quote_id?: string | null
          sent_at?: string | null
          seq?: number
          source_message_id?: string | null
          source_thread_id?: string | null
          status?: string
          terms?: NonNullable<Json>
          updated_at?: string
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quote_documents_converted_order_id_fkey"
            columns: ["converted_order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_documents_converted_order_id_fkey"
            columns: ["converted_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_documents_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_documents_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_documents_replaces_quote_id_fkey"
            columns: ["replaces_quote_id"]
            isOneToOne: false
            referencedRelation: "quote_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      quotes: {
        Row: {
          created_at: string
          email: string
          estimated_price: number | null
          file_name: string | null
          file_path: string | null
          file_url: string | null
          id: string
          material: string | null
          message: string | null
          metadata: Json | null
          name: string
          phone: string | null
          service: string | null
          source: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          estimated_price?: number | null
          file_name?: string | null
          file_path?: string | null
          file_url?: string | null
          id?: string
          material?: string | null
          message?: string | null
          metadata?: Json | null
          name: string
          phone?: string | null
          service?: string | null
          source?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          email?: string
          estimated_price?: number | null
          file_name?: string | null
          file_path?: string | null
          file_url?: string | null
          id?: string
          material?: string | null
          message?: string | null
          metadata?: Json | null
          name?: string
          phone?: string | null
          service?: string | null
          source?: string | null
          status?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          bucket: string
          hits: number
          key_hash: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          hits?: number
          key_hash: string
          window_start: string
        }
        Update: {
          bucket?: string
          hits?: number
          key_hash?: string
          window_start?: string
        }
        Relationships: []
      }
      request_intake: {
        Row: {
          ai_confidence: number | null
          ai_extraction: Json | null
          ai_missing: NonNullable<Json>
          ai_next_action: string | null
          ai_summary: string | null
          ai_summary_edited: boolean
          ai_urgency: string | null
          attachments_hash: string | null
          body_hash: string | null
          channel: string
          created_at: string
          duplicate_class: string
          duplicate_confidence: number
          duplicate_of_intake_id: string | null
          duplicate_of_order_id: string | null
          duplicate_reasons: NonNullable<Json>
          fingerprint: string
          id: string
          message_id_header: string | null
          order_id: string | null
          process_result: string
          provider_message_id: string | null
          raw: NonNullable<Json>
          received_at: string
          review_state: string
          reviewed_at: string | null
          reviewed_by: string | null
          sender_email: string
          sender_name: string | null
          subject_normalized: string | null
          subject_raw: string | null
          submission_id: string | null
          thread_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_confidence?: number | null
          ai_extraction?: Json | null
          ai_missing?: NonNullable<Json>
          ai_next_action?: string | null
          ai_summary?: string | null
          ai_summary_edited?: boolean
          ai_urgency?: string | null
          attachments_hash?: string | null
          body_hash?: string | null
          channel?: string
          created_at?: string
          duplicate_class?: string
          duplicate_confidence?: number
          duplicate_of_intake_id?: string | null
          duplicate_of_order_id?: string | null
          duplicate_reasons?: NonNullable<Json>
          fingerprint: string
          id?: string
          message_id_header?: string | null
          order_id?: string | null
          process_result?: string
          provider_message_id?: string | null
          raw?: NonNullable<Json>
          received_at?: string
          review_state?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          sender_email: string
          sender_name?: string | null
          subject_normalized?: string | null
          subject_raw?: string | null
          submission_id?: string | null
          thread_id?: string | null
          updated_at?: string
        }
        Update: {
          ai_confidence?: number | null
          ai_extraction?: Json | null
          ai_missing?: NonNullable<Json>
          ai_next_action?: string | null
          ai_summary?: string | null
          ai_summary_edited?: boolean
          ai_urgency?: string | null
          attachments_hash?: string | null
          body_hash?: string | null
          channel?: string
          created_at?: string
          duplicate_class?: string
          duplicate_confidence?: number
          duplicate_of_intake_id?: string | null
          duplicate_of_order_id?: string | null
          duplicate_reasons?: NonNullable<Json>
          fingerprint?: string
          id?: string
          message_id_header?: string | null
          order_id?: string | null
          process_result?: string
          provider_message_id?: string | null
          raw?: NonNullable<Json>
          received_at?: string
          review_state?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          sender_email?: string
          sender_name?: string | null
          subject_normalized?: string | null
          subject_raw?: string | null
          submission_id?: string | null
          thread_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "request_intake_duplicate_of_intake_id_fkey"
            columns: ["duplicate_of_intake_id"]
            isOneToOne: false
            referencedRelation: "request_intake"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_intake_duplicate_of_order_id_fkey"
            columns: ["duplicate_of_order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_intake_duplicate_of_order_id_fkey"
            columns: ["duplicate_of_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_intake_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_intake_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          approved: boolean
          comment: string | null
          created_at: string
          customer_name: string | null
          id: string
          order_id: string
          photo_path: string | null
          rating: number
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          comment?: string | null
          created_at?: string
          customer_name?: string | null
          id?: string
          order_id: string
          photo_path?: string | null
          rating: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          approved?: boolean
          comment?: string | null
          created_at?: string
          customer_name?: string | null
          id?: string
          order_id?: string
          photo_path?: string | null
          rating?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      submissions: {
        Row: {
          company: string | null
          created_at: string
          dimensions: string | null
          email: string
          email_error: string | null
          email_sent: boolean
          estimated_price: number | null
          file_name: string | null
          file_path: string | null
          file_url: string | null
          id: string
          material: string | null
          message: string | null
          metadata: Json | null
          name: string
          phone: string | null
          print_hours: number | null
          quantity: string | null
          service: string | null
          source: string
          stage: string | null
          surname: string | null
          weight_g: number | null
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          created_at?: string
          dimensions?: string | null
          email: string
          email_error?: string | null
          email_sent?: boolean
          estimated_price?: number | null
          file_name?: string | null
          file_path?: string | null
          file_url?: string | null
          id?: string
          material?: string | null
          message?: string | null
          metadata?: Json | null
          name: string
          phone?: string | null
          print_hours?: number | null
          quantity?: string | null
          service?: string | null
          source: string
          stage?: string | null
          surname?: string | null
          weight_g?: number | null
        }
        Update: {
          company?: string | null
          created_at?: string
          dimensions?: string | null
          email?: string
          email_error?: string | null
          email_sent?: boolean
          estimated_price?: number | null
          file_name?: string | null
          file_path?: string | null
          file_url?: string | null
          id?: string
          material?: string | null
          message?: string | null
          metadata?: Json | null
          name?: string
          phone?: string | null
          print_hours?: number | null
          quantity?: string | null
          service?: string | null
          source?: string
          stage?: string | null
          surname?: string | null
          weight_g?: number | null
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      system_health: {
        Row: {
          alert_open: boolean
          component: string
          consecutive_failures: number
          last_alert_at: string | null
          last_error: string | null
          last_failure_at: string | null
          last_success_at: string | null
          next_attempt_at: string | null
          ok: boolean | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alert_open?: boolean
          component: string
          consecutive_failures?: number
          last_alert_at?: string | null
          last_error?: string | null
          last_failure_at?: string | null
          last_success_at?: string | null
          next_attempt_at?: string | null
          ok?: boolean | null
          updated_at?: string
        }
        Update: {
          alert_open?: boolean
          component?: string
          consecutive_failures?: number
          last_alert_at?: string | null
          last_error?: string | null
          last_failure_at?: string | null
          last_success_at?: string | null
          next_attempt_at?: string | null
          ok?: boolean | null
          updated_at?: string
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
      customer_order_estimates: {
        Row: {
          created_at: string | null
          estimated_print_hours: number | null
          file_name: string | null
          id: string | null
          locked_until: string | null
          order_id: string | null
          quote_price_eur: number | null
          recommended_material: string | null
          service: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "project_analyses_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "customer_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_analyses_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_orders: {
        Row: {
          company: string | null
          courier: string | null
          created_at: string | null
          currency: string | null
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          dimensions: string | null
          due_date: string | null
          estimated_delivery: string | null
          id: string | null
          material: string | null
          message: string | null
          metadata: Json | null
          order_code: string | null
          quantity: string | null
          quote_price: number | null
          service: string | null
          status: Database["public"]["Enums"]["order_status"] | null
          tracking_number: string | null
          tracking_url: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          courier?: string | null
          created_at?: string | null
          currency?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          dimensions?: string | null
          due_date?: string | null
          estimated_delivery?: string | null
          id?: string | null
          material?: string | null
          message?: string | null
          metadata?: Json | null
          order_code?: string | null
          quantity?: string | null
          quote_price?: number | null
          service?: string | null
          status?: Database["public"]["Enums"]["order_status"] | null
          tracking_number?: string | null
          tracking_url?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          company?: string | null
          courier?: string | null
          created_at?: string | null
          currency?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          dimensions?: string | null
          due_date?: string | null
          estimated_delivery?: string | null
          id?: string | null
          material?: string | null
          message?: string | null
          metadata?: Json | null
          order_code?: string | null
          quantity?: string | null
          quote_price?: number | null
          service?: string | null
          status?: Database["public"]["Enums"]["order_status"] | null
          tracking_number?: string | null
          tracking_url?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      allocate_order_code: { Args: Record<PropertyKey, never>; Returns: string }
      automation_candidates: {
        Args: { _automation: string }
        Returns: {
          data: Json
        }[]
      }
      back_office_today: {
        Args: Record<PropertyKey, never>
        Returns: {
          detail: string
          kind: string
          link: string
          order_code: string
          priority: number
          title: string
        }[]
      }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      mail_sync_claim_request: {
        Args: {
          _email: string
          _keys: string[]
          _order_code?: string
          _order_id?: string
          _source: string
          _subject: string
        }
        Returns: {
          conflict: boolean
          created: boolean
          notion_page_id: string
          order_code: string
          request_id: string
        }[]
      }
      mail_sync_prune_runs: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      mail_sync_scheduler_status: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      next_proforma_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      next_quote_number: {
        Args: Record<PropertyKey, never>
        Returns: {
          number: string
          seq: number
        }[]
      }
      order_from_email_request: {
        Args: { _request_id: string }
        Returns: string
      }
      rate_limit_hit: {
        Args: {
          _bucket: string
          _increment?: boolean
          _key_hash: string
          _max: number
          _window_seconds: number
        }
        Returns: {
          allowed: boolean
          current_hits: number
          retry_after: number
        }[]
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      respond_to_offer: {
        Args: { _decision: string; _note?: string; _token_hash: string }
        Returns: Json
      }
      update_system_health: {
        Args: { _component: string; _error?: string; _ok: boolean }
        Returns: Json
      }
    }
    Enums: {
      actor_role: "customer" | "admin" | "system"
      app_role: "admin" | "customer"
      file_visibility: "customer" | "admin"
      order_priority: "low" | "normal" | "high" | "urgent"
      order_source: "inquiry" | "3dp_quote" | "start" | "admin"
      order_status:
        | "quote_received"
        | "engineering_review"
        | "quote_sent"
        | "awaiting_approval"
        | "payment_received"
        | "production"
        | "quality_inspection"
        | "ready_for_shipping"
        | "shipped"
        | "delivered"
        | "cancelled"
        | "packaging"
        | "completed"
        | "rejected"
      production_job_state:
        | "queued"
        | "ready"
        | "running"
        | "paused"
        | "blocked"
        | "done"
        | "cancelled"
      production_risk: "low" | "medium" | "high"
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
      actor_role: ["customer", "admin", "system"],
      app_role: ["admin", "customer"],
      file_visibility: ["customer", "admin"],
      order_priority: ["low", "normal", "high", "urgent"],
      order_source: ["inquiry", "3dp_quote", "start", "admin"],
      order_status: [
        "quote_received",
        "engineering_review",
        "quote_sent",
        "awaiting_approval",
        "payment_received",
        "production",
        "quality_inspection",
        "ready_for_shipping",
        "shipped",
        "delivered",
        "cancelled",
        "packaging",
        "completed",
        "rejected",
      ],
      production_job_state: [
        "queued",
        "ready",
        "running",
        "paused",
        "blocked",
        "done",
        "cancelled",
      ],
      production_risk: ["low", "medium", "high"],
    },
  },
} as const
