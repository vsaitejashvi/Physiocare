export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["user_role"]
          full_name: string | null
          created_at: string
        }
        Insert: {
          id: string
          role?: Database["public"]["Enums"]["user_role"]
          full_name?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          full_name?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedSchema: "auth"
          }
        ]
      }
      physios: {
        Row: {
          id: string
          name: string
          photo_url: string | null
          credentials: string | null
          specialty_bio: string | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          photo_url?: string | null
          credentials?: string | null
          specialty_bio?: string | null
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          photo_url?: string | null
          credentials?: string | null
          specialty_bio?: string | null
          is_active?: boolean
          created_at?: string
        }
        Relationships: []
      }
      patients: {
        Row: {
          id: string
          reg_number: number
          name: string
          phone: string
          age: number | null
          address: string | null
          alt_contact: string | null
          chief_complaint: string | null
          preferred_physio_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          reg_number?: number
          name: string
          phone: string
          age?: number | null
          address?: string | null
          alt_contact?: string | null
          chief_complaint?: string | null
          preferred_physio_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          reg_number?: number
          name?: string
          phone?: string
          age?: number | null
          address?: string | null
          alt_contact?: string | null
          chief_complaint?: string | null
          preferred_physio_id?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "patients_preferred_physio_id_fkey"
            columns: ["preferred_physio_id"]
            isOneToOne: false
            referencedRelation: "physios"
            referencedSchema: "public"
          }
        ]
      }
      bookings: {
        Row: {
          id: string
          patient_id: string
          status: Database["public"]["Enums"]["booking_status"]
          preferred_time_slot: string | null
          accepted_by_physio_id: string | null
          accepted_at: string | null
          checked_in_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          patient_id: string
          status?: Database["public"]["Enums"]["booking_status"]
          preferred_time_slot?: string | null
          accepted_by_physio_id?: string | null
          accepted_at?: string | null
          checked_in_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          patient_id?: string
          status?: Database["public"]["Enums"]["booking_status"]
          preferred_time_slot?: string | null
          accepted_by_physio_id?: string | null
          accepted_at?: string | null
          checked_in_at?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedSchema: "public"
          },
          {
            foreignKeyName: "bookings_accepted_by_physio_id_fkey"
            columns: ["accepted_by_physio_id"]
            isOneToOne: false
            referencedRelation: "physios"
            referencedSchema: "public"
          }
        ]
      }
      assessments: {
        Row: {
          id: string
          patient_id: string
          booking_id: string
          physio_id: string | null
          chief_complaint: string | null
          subjective_assessment: string | null
          special_tests: string | null
          investigations_findings: string | null
          short_term_goals: string | null
          long_term_goals: string | null
          management_plan: string | null
          home_exercises: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          patient_id: string
          booking_id: string
          physio_id?: string | null
          chief_complaint?: string | null
          subjective_assessment?: string | null
          special_tests?: string | null
          investigations_findings?: string | null
          short_term_goals?: string | null
          long_term_goals?: string | null
          management_plan?: string | null
          home_exercises?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          patient_id?: string
          booking_id?: string
          physio_id?: string | null
          chief_complaint?: string | null
          subjective_assessment?: string | null
          special_tests?: string | null
          investigations_findings?: string | null
          short_term_goals?: string | null
          long_term_goals?: string | null
          management_plan?: string | null
          home_exercises?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedSchema: "public"
          },
          {
            foreignKeyName: "assessments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedSchema: "public"
          },
          {
            foreignKeyName: "assessments_physio_id_fkey"
            columns: ["physio_id"]
            isOneToOne: false
            referencedRelation: "physios"
            referencedSchema: "public"
          }
        ]
      }
      body_chart_markers: {
        Row: {
          id: string
          assessment_id: string
          view: Database["public"]["Enums"]["body_view"]
          x: number
          y: number
          note: string | null
          created_at: string
        }
        Insert: {
          id?: string
          assessment_id: string
          view: Database["public"]["Enums"]["body_view"]
          x: number
          y: number
          note?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          assessment_id?: string
          view?: Database["public"]["Enums"]["body_view"]
          x?: number
          y?: number
          note?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "body_chart_markers_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedSchema: "public"
          }
        ]
      }
      packages: {
        Row: {
          id: string
          patient_id: string
          booking_id: string | null
          type: Database["public"]["Enums"]["package_type"]
          total_days: number
          price: number
          created_at: string
        }
        Insert: {
          id?: string
          patient_id: string
          booking_id?: string | null
          type: Database["public"]["Enums"]["package_type"]
          total_days?: number
          price: number
          created_at?: string
        }
        Update: {
          id?: string
          patient_id?: string
          booking_id?: string | null
          type?: Database["public"]["Enums"]["package_type"]
          total_days?: number
          price?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "packages_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedSchema: "public"
          },
          {
            foreignKeyName: "packages_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedSchema: "public"
          }
        ]
      }
      follow_ups: {
        Row: {
          id: string
          package_id: string
          day_number: number
          notes: string | null
          physio_id: string | null
          session_start: string | null
          session_end: string | null
          completed_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          package_id: string
          day_number: number
          notes?: string | null
          physio_id?: string | null
          session_start?: string | null
          session_end?: string | null
          completed_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          package_id?: string
          day_number?: number
          notes?: string | null
          physio_id?: string | null
          session_start?: string | null
          session_end?: string | null
          completed_at?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "follow_ups_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedSchema: "public"
          },
          {
            foreignKeyName: "follow_ups_physio_id_fkey"
            columns: ["physio_id"]
            isOneToOne: false
            referencedRelation: "physios"
            referencedSchema: "public"
          }
        ]
      }
      payments: {
        Row: {
          id: string
          patient_id: string
          package_id: string | null
          amount: number
          mode: Database["public"]["Enums"]["payment_mode"]
          utr_reference: string | null
          created_at: string
        }
        Insert: {
          id?: string
          patient_id: string
          package_id?: string | null
          amount: number
          mode: Database["public"]["Enums"]["payment_mode"]
          utr_reference?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          patient_id?: string
          package_id?: string | null
          amount?: number
          mode?: Database["public"]["Enums"]["payment_mode"]
          utr_reference?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedSchema: "public"
          },
          {
            foreignKeyName: "payments_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedSchema: "public"
          }
        ]
      }
      notifications: {
        Row: {
          id: string
          patient_id: string
          type: Database["public"]["Enums"]["notification_type"]
          message: string
          sent_at: string | null
          status: string | null
          created_at: string
        }
        Insert: {
          id?: string
          patient_id: string
          type: Database["public"]["Enums"]["notification_type"]
          message: string
          sent_at?: string | null
          status?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          patient_id?: string
          type?: Database["public"]["Enums"]["notification_type"]
          message?: string
          sent_at?: string | null
          status?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedSchema: "public"
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["user_role"]
      }
    }
    Enums: {
      user_role: "physio" | "admin" | "super_admin"
      booking_status: "pending" | "accepted" | "checked_in" | "in_progress" | "completed" | "cancelled"
      body_view: "front" | "back"
      package_type: "single" | "package"
      payment_mode: "online" | "cash" | "other"
      notification_type: "booking_accepted" | "followup_day_complete" | "package_complete"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
