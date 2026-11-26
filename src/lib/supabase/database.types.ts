export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Level = "green" | "yellow" | "red";
export type Typology =
  | "adobe"
  | "unreinforced_masonry"
  | "confined_masonry"
  | "rc_frame_infill"
  | "light_frame"
  | "unknown";
export type Element =
  | "load_bearing_wall"
  | "partition_wall"
  | "column"
  | "beam"
  | "slab_ceiling"
  | "foundation_base"
  | "plaster_only"
  | "unknown";
export type Pattern =
  | "diagonal"
  | "x_shape"
  | "horizontal"
  | "vertical"
  | "stair_step"
  | "map_pattern"
  | "unknown";
export type WidthBand =
  | "hairline"
  | "fine"
  | "wide"
  | "very_wide"
  | "unknown";
export type Soil =
  | "firm_flat"
  | "slope"
  | "fill"
  | "riverbank"
  | "unknown";
export type AssessmentStatus = "draft" | "completed";
export type Urgency = "now" | "month" | "plan";
export type PhotoKind = "close" | "context";
export type LeadStatus = "new" | "contacted" | "closed";

export type Database = {
  public: {
    Tables: {
      homes: {
        Row: {
          id: string;
          owner_id: string;
          country_code: string;
          city: string;
          lat_r: number;
          lng_r: number;
          grid_cell_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          country_code: string;
          city: string;
          lat_r: number;
          lng_r: number;
          grid_cell_id: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["homes"]["Insert"]>;
        Relationships: [];
      };
      assessments: {
        Row: {
          id: string;
          home_id: string;
          status: AssessmentStatus;
          current_step: string | null;
          hazard_level: number | null;
          hazard_source: string | null;
          soil: Soil | null;
          typology: Typology | null;
          floors: number | null;
          age_band: string | null;
          answers: Json;
          level: Level | null;
          risk_index: number | null;
          diagnosis: Json | null;
          config_version: string | null;
          is_demo: boolean;
          created_at: string;
          completed_at: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          home_id: string;
          status?: AssessmentStatus;
          current_step?: string | null;
          hazard_level?: number | null;
          hazard_source?: string | null;
          soil?: Soil | null;
          typology?: Typology | null;
          floors?: number | null;
          age_band?: string | null;
          answers?: Json;
          level?: Level | null;
          risk_index?: number | null;
          diagnosis?: Json | null;
          config_version?: string | null;
          is_demo?: boolean;
          created_at?: string;
          completed_at?: string | null;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["assessments"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "assessments_home_id_fkey";
            columns: ["home_id"];
            isOneToOne: false;
            referencedRelation: "homes";
            referencedColumns: ["id"];
          },
        ];
      };
      crack_findings: {
        Row: {
          id: string;
          assessment_id: string;
          label: string | null;
          element: Element | null;
          pattern: Pattern | null;
          width: WidthBand | null;
          growing: boolean | null;
          ai_raw: Json | null;
          confirmed: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          assessment_id: string;
          label?: string | null;
          element?: Element | null;
          pattern?: Pattern | null;
          width?: WidthBand | null;
          growing?: boolean | null;
          ai_raw?: Json | null;
          confirmed?: Json | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["crack_findings"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "crack_findings_assessment_id_fkey";
            columns: ["assessment_id"];
            isOneToOne: false;
            referencedRelation: "assessments";
            referencedColumns: ["id"];
          },
        ];
      };
      crack_photos: {
        Row: {
          id: string;
          finding_id: string;
          path: string;
          kind: PhotoKind;
          quality: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          finding_id: string;
          path: string;
          kind: PhotoKind;
          quality?: Json | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["crack_photos"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "crack_photos_finding_id_fkey";
            columns: ["finding_id"];
            isOneToOne: false;
            referencedRelation: "crack_findings";
            referencedColumns: ["id"];
          },
        ];
      };
      crack_records: {
        Row: {
          id: string;
          finding_id: string;
          width: WidthBand | null;
          photo_path: string | null;
          recorded_at: string;
        };
        Insert: {
          id?: string;
          finding_id: string;
          width?: WidthBand | null;
          photo_path?: string | null;
          recorded_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["crack_records"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "crack_records_finding_id_fkey";
            columns: ["finding_id"];
            isOneToOne: false;
            referencedRelation: "crack_findings";
            referencedColumns: ["id"];
          },
        ];
      };
      report_shares: {
        Row: {
          id: string;
          assessment_id: string;
          token: string;
          revoked_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          assessment_id: string;
          token: string;
          revoked_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["report_shares"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "report_shares_assessment_id_fkey";
            columns: ["assessment_id"];
            isOneToOne: false;
            referencedRelation: "assessments";
            referencedColumns: ["id"];
          },
        ];
      };
      professionals: {
        Row: {
          id: string;
          city: string;
          country_code: string;
          name: string;
          specialty: string | null;
          contact_email: string | null;
          contact_phone: string | null;
          is_sample: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          city: string;
          country_code: string;
          name: string;
          specialty?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          is_sample?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["professionals"]["Insert"]>;
        Relationships: [];
      };
      rate_limits: {
        Row: {
          key: string;
          window_start: string;
          count: number;
        };
        Insert: {
          key: string;
          window_start: string;
          count?: number;
        };
        Update: Partial<Database["public"]["Tables"]["rate_limits"]["Insert"]>;
        Relationships: [];
      };
      geo_cache: {
        Row: {
          query_hash: string;
          payload: Json;
          expires_at: string;
        };
        Insert: {
          query_hash: string;
          payload: Json;
          expires_at: string;
        };
        Update: Partial<Database["public"]["Tables"]["geo_cache"]["Insert"]>;
        Relationships: [];
      };
      quake_cache: {
        Row: {
          cell_id: string;
          payload: Json;
          expires_at: string;
        };
        Insert: {
          cell_id: string;
          payload: Json;
          expires_at: string;
        };
        Update: Partial<Database["public"]["Tables"]["quake_cache"]["Insert"]>;
        Relationships: [];
      };
      leads: {
        Row: {
          id: string;
          assessment_id: string;
          professional_id: string;
          share_id: string | null;
          consent_at: string;
          status: LeadStatus;
        };
        Insert: {
          id?: string;
          assessment_id: string;
          professional_id: string;
          share_id?: string | null;
          consent_at?: string;
          status?: LeadStatus;
        };
        Update: Partial<Database["public"]["Tables"]["leads"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "leads_assessment_id_fkey";
            columns: ["assessment_id"];
            isOneToOne: false;
            referencedRelation: "assessments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leads_professional_id_fkey";
            columns: ["professional_id"];
            isOneToOne: false;
            referencedRelation: "professionals";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_shared_report: {
        Args: { p_token: string };
        Returns: Json;
      };
      hit_rate_limit: {
        Args: { p_key: string; p_window_seconds: number; p_max: number };
        Returns: boolean;
      };
      cache_get: {
        Args: { p_kind: string; p_key: string };
        Returns: Json;
      };
      cache_set: {
        Args: {
          p_kind: string;
          p_key: string;
          p_payload: Json;
          p_ttl_seconds: number;
        };
        Returns: undefined;
      };
      vulnerability_cells: {
        Args: {
          p_city: string;
          p_level?: Level | null;
          p_typology?: Typology | null;
        };
        Returns: {
          grid_cell_id: string;
          center_lat: number;
          center_lng: number;
          total_count: number;
          green_count: number;
          yellow_count: number;
          red_count: number;
          top_typologies: Json;
        }[];
      };
    };
    Enums: {
      level: Level;
      typology: Typology;
      element: Element;
      pattern: Pattern;
      width_band: WidthBand;
      soil: Soil;
      assessment_status: AssessmentStatus;
      urgency: Urgency;
      photo_kind: PhotoKind;
      lead_status: LeadStatus;
    };
    CompositeTypes: Record<string, never>;
  };
};
