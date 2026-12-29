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
    PostgrestVersion: "14.15"
  }
  graphql_public: {
    Tables: {

      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      year_end_market_previews: {
        Row: {
          id: string
          workspace_id: string
          target_date: string
          positions: Json
          proposals: Json
          fx_quotes: Json
          created_at: string
        }
        Insert: {
          id?: string
          workspace_id: string
          target_date: string
          positions: Json
          proposals: Json
          fx_quotes: Json
          created_at?: string
        }
        Update: {
          id?: string
          workspace_id?: string
          target_date?: string
          positions?: Json
          proposals?: Json
          fx_quotes?: Json
          created_at?: string
        }
        Relationships: []
      }


      accounts: {
        Row: {
          account_type: Database["public"]["Enums"]["account_type"]
          base_currency: string
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          name: string
          owner_id: string
          provider_id: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          account_type: Database["public"]["Enums"]["account_type"]
          base_currency: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name: string
          owner_id: string
          provider_id: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          account_type?: Database["public"]["Enums"]["account_type"]
          base_currency?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name?: string
          owner_id?: string
          provider_id?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounts_owner_workspace_fk"
            columns: ["workspace_id", "owner_id"]
            isOneToOne: false
            referencedRelation: "owners"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "accounts_provider_workspace_fk"
            columns: ["workspace_id", "provider_id"]
            isOneToOne: false
            referencedRelation: "providers"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "accounts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_classes: {
        Row: {
          code: string
          color_hex: string
          created_at: string
          created_by: string | null
          id: string
          include_in_allocation_chart: boolean
          include_in_xirr: boolean
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
          workspace_id: string
        }
        Insert: {
          code: string
          color_hex: string
          created_at?: string
          created_by?: string | null
          id?: string
          include_in_allocation_chart?: boolean
          include_in_xirr?: boolean
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
          workspace_id: string
        }
        Update: {
          code?: string
          color_hex?: string
          created_at?: string
          created_by?: string | null
          id?: string
          include_in_allocation_chart?: boolean
          include_in_xirr?: boolean
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_classes_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      cash_balance_snapshots: {
        Row: {
          account_id: string
          amount: number
          created_at: string
          created_by: string | null
          currency: string
          fx_rate_to_base: number | null
          id: string
          market_value_base: number | null
          notes: string | null
          snapshot_date: string
          source: Database["public"]["Enums"]["portfolio_data_source"]
          updated_at: string
          workspace_id: string
        }
        Insert: {
          account_id: string
          amount: number
          created_at?: string
          created_by?: string | null
          currency: string
          fx_rate_to_base?: number | null
          id?: string
          market_value_base?: number | null
          notes?: string | null
          snapshot_date: string
          source?: Database["public"]["Enums"]["portfolio_data_source"]
          updated_at?: string
          workspace_id: string
        }
        Update: {
          account_id?: string
          amount?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          fx_rate_to_base?: number | null
          id?: string
          market_value_base?: number | null
          notes?: string | null
          snapshot_date?: string
          source?: Database["public"]["Enums"]["portfolio_data_source"]
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cash_balance_snapshots_account_workspace_fk"
            columns: ["workspace_id", "account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "cash_balance_snapshots_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_market_open_sync_items: {
        Row: {
          created_at: string
          currency: string | null
          error_message: string | null
          id: string
          instrument_id: string
          metadata: Json
          open_price: number | null
          provider: string | null
          provider_symbol: string | null
          provider_timestamp: string | null
          run_id: string
          status: string
          trading_date: string | null
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          currency?: string | null
          error_message?: string | null
          id?: string
          instrument_id: string
          metadata?: Json
          open_price?: number | null
          provider?: string | null
          provider_symbol?: string | null
          provider_timestamp?: string | null
          run_id: string
          status: string
          trading_date?: string | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          currency?: string | null
          error_message?: string | null
          id?: string
          instrument_id?: string
          metadata?: Json
          open_price?: number | null
          provider?: string | null
          provider_symbol?: string | null
          provider_timestamp?: string | null
          run_id?: string
          status?: string
          trading_date?: string | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_market_open_sync_items_instrument_workspace_fk"
            columns: ["workspace_id", "instrument_id"]
            isOneToOne: false
            referencedRelation: "instruments"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "daily_market_open_sync_items_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "daily_market_open_sync_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_market_open_sync_runs: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          instrument_failure_count: number
          instrument_skipped_count: number
          instrument_success_count: number
          market_region: string
          notes: string | null
          started_at: string
          status: string
          trading_date: string
          trigger_source: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          instrument_failure_count?: number
          instrument_skipped_count?: number
          instrument_success_count?: number
          market_region: string
          notes?: string | null
          started_at?: string
          status: string
          trading_date: string
          trigger_source?: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          instrument_failure_count?: number
          instrument_skipped_count?: number
          instrument_success_count?: number
          market_region?: string
          notes?: string | null
          started_at?: string
          status?: string
          trading_date?: string
          trigger_source?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_market_open_sync_runs_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      exchange_channels: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exchange_channels_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      exchange_rates: {
        Row: {
          created_at: string
          created_by: string | null
          from_currency: string
          id: string
          notes: string | null
          rate: number
          rate_date: string
          source: Database["public"]["Enums"]["portfolio_data_source"]
          to_currency: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          from_currency: string
          id?: string
          notes?: string | null
          rate: number
          rate_date: string
          source?: Database["public"]["Enums"]["portfolio_data_source"]
          to_currency: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          from_currency?: string
          id?: string
          notes?: string | null
          rate?: number
          rate_date?: string
          source?: Database["public"]["Enums"]["portfolio_data_source"]
          to_currency?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exchange_rates_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      instrument_daily_open_prices: {
        Row: {
          created_at: string
          currency: string
          fetched_at: string
          id: string
          instrument_id: string
          metadata: Json
          open_price: number
          provider: string
          provider_symbol: string
          provider_timestamp: string | null
          trading_date: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          currency: string
          fetched_at?: string
          id?: string
          instrument_id: string
          metadata?: Json
          open_price: number
          provider: string
          provider_symbol: string
          provider_timestamp?: string | null
          trading_date: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          currency?: string
          fetched_at?: string
          id?: string
          instrument_id?: string
          metadata?: Json
          open_price?: number
          provider?: string
          provider_symbol?: string
          provider_timestamp?: string | null
          trading_date?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "instrument_daily_open_prices_instrument_workspace_fk"
            columns: ["workspace_id", "instrument_id"]
            isOneToOne: false
            referencedRelation: "instruments"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "instrument_daily_open_prices_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      instrument_prices: {
        Row: {
          created_at: string
          created_by: string | null
          currency: string
          id: string
          instrument_id: string
          notes: string | null
          price: number
          price_date: string
          source: Database["public"]["Enums"]["portfolio_data_source"]
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          currency: string
          id?: string
          instrument_id: string
          notes?: string | null
          price: number
          price_date: string
          source?: Database["public"]["Enums"]["portfolio_data_source"]
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          instrument_id?: string
          notes?: string | null
          price?: number
          price_date?: string
          source?: Database["public"]["Enums"]["portfolio_data_source"]
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "instrument_prices_instrument_workspace_fk"
            columns: ["workspace_id", "instrument_id"]
            isOneToOne: false
            referencedRelation: "instruments"
            referencedColumns: ["workspace_id", "id"]
          },
        ]
      }
      instruments: {
        Row: {
          asset_class_id: string
          created_at: string
          created_by: string | null
          default_currency: string
          exchange: string | null
          id: string
          instrument_kind: Database["public"]["Enums"]["instrument_kind"]
          is_active: boolean
          isin: string | null
          name: string
          ticker: string | null
          tracking_mode: Database["public"]["Enums"]["instrument_tracking_mode"]
          updated_at: string
          workspace_id: string
        }
        Insert: {
          asset_class_id: string
          created_at?: string
          created_by?: string | null
          default_currency: string
          exchange?: string | null
          id?: string
          instrument_kind?: Database["public"]["Enums"]["instrument_kind"]
          is_active?: boolean
          isin?: string | null
          name: string
          ticker?: string | null
          tracking_mode?: Database["public"]["Enums"]["instrument_tracking_mode"]
          updated_at?: string
          workspace_id: string
        }
        Update: {
          asset_class_id?: string
          created_at?: string
          created_by?: string | null
          default_currency?: string
          exchange?: string | null
          id?: string
          instrument_kind?: Database["public"]["Enums"]["instrument_kind"]
          is_active?: boolean
          isin?: string | null
          name?: string
          ticker?: string | null
          tracking_mode?: Database["public"]["Enums"]["instrument_tracking_mode"]
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "instruments_asset_class_workspace_fk"
            columns: ["workspace_id", "asset_class_id"]
            isOneToOne: false
            referencedRelation: "asset_classes"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "instruments_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      market_data_instrument_sources: {
        Row: {
          created_at: string
          id: string
          instrument_id: string
          is_enabled: boolean
          notes: string | null
          priority: number
          provider: string
          provider_symbol: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          instrument_id: string
          is_enabled?: boolean
          notes?: string | null
          priority: number
          provider: string
          provider_symbol: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          instrument_id?: string
          is_enabled?: boolean
          notes?: string | null
          priority?: number
          provider?: string
          provider_symbol?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "market_data_instrument_sources_instrument_workspace_fk"
            columns: ["workspace_id", "instrument_id"]
            isOneToOne: false
            referencedRelation: "instruments"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "market_data_instrument_sources_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      market_data_sync_items: {
        Row: {
          created_at: string
          currency: string | null
          error_message: string | null
          id: string
          instrument_id: string | null
          item_key: string
          item_type: string
          provider: string
          provider_symbol: string | null
          raw_metadata: Json | null
          run_id: string
          source_date: string | null
          status: string
          value: number | null
          workspace_id: string
        }
        Insert: {
          created_at?: string
          currency?: string | null
          error_message?: string | null
          id?: string
          instrument_id?: string | null
          item_key: string
          item_type: string
          provider: string
          provider_symbol?: string | null
          raw_metadata?: Json | null
          run_id: string
          source_date?: string | null
          status: string
          value?: number | null
          workspace_id: string
        }
        Update: {
          created_at?: string
          currency?: string | null
          error_message?: string | null
          id?: string
          instrument_id?: string | null
          item_key?: string
          item_type?: string
          provider?: string
          provider_symbol?: string | null
          raw_metadata?: Json | null
          run_id?: string
          source_date?: string | null
          status?: string
          value?: number | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "market_data_sync_items_instrument_workspace_fk"
            columns: ["workspace_id", "instrument_id"]
            isOneToOne: false
            referencedRelation: "instruments"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "market_data_sync_items_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "market_data_sync_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "market_data_sync_items_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      market_data_sync_runs: {
        Row: {
          completed_at: string | null
          created_at: string
          fx_failure_count: number
          fx_success_count: number
          id: string
          instrument_failure_count: number
          instrument_success_count: number
          market_data_through_date: string
          notes: string | null
          started_at: string
          status: string
          target_saturday: string
          trigger_source: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          fx_failure_count?: number
          fx_success_count?: number
          id?: string
          instrument_failure_count?: number
          instrument_success_count?: number
          market_data_through_date: string
          notes?: string | null
          started_at?: string
          status: string
          target_saturday: string
          trigger_source?: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          fx_failure_count?: number
          fx_success_count?: number
          id?: string
          instrument_failure_count?: number
          instrument_success_count?: number
          market_data_through_date?: string
          notes?: string | null
          started_at?: string
          status?: string
          target_saturday?: string
          trigger_source?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "market_data_sync_runs_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      owners: {
        Row: {
          created_at: string
          created_by: string | null
          display_name: string
          id: string
          is_active: boolean
          sort_order: number
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          display_name: string
          id?: string
          is_active?: boolean
          sort_order?: number
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          display_name?: string
          id?: string
          is_active?: boolean
          sort_order?: number
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "owners_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_contribution_baselines: {
        Row: {
          baseline_date: string
          created_at: string
          created_by: string | null
          cumulative_contributions_base: number
          id: string
          notes: string | null
          updated_at: string
          workspace_id: string
        }
        Insert: {
          baseline_date: string
          created_at?: string
          created_by?: string | null
          cumulative_contributions_base: number
          id?: string
          notes?: string | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          baseline_date?: string
          created_at?: string
          created_by?: string | null
          cumulative_contributions_base?: number
          id?: string
          notes?: string | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_contribution_baselines_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_funding_route_steps: {
        Row: {
          created_at: string
          created_by: string | null
          exchange_channel_id: string | null
          fee_amount: number | null
          fee_currency: string | null
          from_amount: number | null
          from_currency: string | null
          from_location: string | null
          funding_route_id: string
          id: string
          notes: string | null
          occurred_at: string | null
          sequence_no: number
          step_date: string
          step_type: string
          to_amount: number | null
          to_currency: string | null
          to_location: string | null
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          exchange_channel_id?: string | null
          fee_amount?: number | null
          fee_currency?: string | null
          from_amount?: number | null
          from_currency?: string | null
          from_location?: string | null
          funding_route_id: string
          id?: string
          notes?: string | null
          occurred_at?: string | null
          sequence_no: number
          step_date: string
          step_type: string
          to_amount?: number | null
          to_currency?: string | null
          to_location?: string | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          exchange_channel_id?: string | null
          fee_amount?: number | null
          fee_currency?: string | null
          from_amount?: number | null
          from_currency?: string | null
          from_location?: string | null
          funding_route_id?: string
          id?: string
          notes?: string | null
          occurred_at?: string | null
          sequence_no?: number
          step_date?: string
          step_type?: string
          to_amount?: number | null
          to_currency?: string | null
          to_location?: string | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_funding_route_steps_channel_fk"
            columns: ["workspace_id", "exchange_channel_id"]
            isOneToOne: false
            referencedRelation: "exchange_channels"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "portfolio_funding_route_steps_route_fk"
            columns: ["workspace_id", "funding_route_id"]
            isOneToOne: false
            referencedRelation: "portfolio_funding_routes"
            referencedColumns: ["workspace_id", "id"]
          },
        ]
      }
      portfolio_funding_routes: {
        Row: {
          base_currency: string
          completed_at: string | null
          contribution_amount_base: number
          contribution_date: string
          contribution_executed_at: string | null
          created_at: string
          created_by: string | null
          description: string | null
          destination_account_id: string
          id: string
          notes: string | null
          owner_id: string
          status: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          base_currency: string
          completed_at?: string | null
          contribution_amount_base: number
          contribution_date: string
          contribution_executed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          destination_account_id: string
          id?: string
          notes?: string | null
          owner_id: string
          status?: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          base_currency?: string
          completed_at?: string | null
          contribution_amount_base?: number
          contribution_date?: string
          contribution_executed_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          destination_account_id?: string
          id?: string
          notes?: string | null
          owner_id?: string
          status?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_funding_routes_destination_account_fk"
            columns: ["workspace_id", "destination_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "portfolio_funding_routes_owner_fk"
            columns: ["workspace_id", "owner_id"]
            isOneToOne: false
            referencedRelation: "owners"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "portfolio_funding_routes_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_legacy_external_flows: {
        Row: {
          amount_base: number
          base_currency: string
          created_at: string
          created_by: string | null
          external_reference: string
          flow_date: string
          flow_type: string
          id: string
          notes: string | null
          source: Database["public"]["Enums"]["portfolio_data_source"]
          updated_at: string
          workspace_id: string
        }
        Insert: {
          amount_base: number
          base_currency?: string
          created_at?: string
          created_by?: string | null
          external_reference: string
          flow_date: string
          flow_type: string
          id?: string
          notes?: string | null
          source?: Database["public"]["Enums"]["portfolio_data_source"]
          updated_at?: string
          workspace_id: string
        }
        Update: {
          amount_base?: number
          base_currency?: string
          created_at?: string
          created_by?: string | null
          external_reference?: string
          flow_date?: string
          flow_type?: string
          id?: string
          notes?: string | null
          source?: Database["public"]["Enums"]["portfolio_data_source"]
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_legacy_external_flows_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_operation_entries: {
        Row: {
          account_id: string
          base_cash_delta: number | null
          base_value_delta: number | null
          cash_delta: number
          component: Database["public"]["Enums"]["portfolio_operation_component"]
          created_at: string
          created_by: string | null
          currency: string
          fx_rate_to_base: number | null
          id: string
          instrument_id: string | null
          memo: string | null
          operation_id: string
          quantity_delta: number
          sequence_no: number
          unit_price: number | null
          updated_at: string
          value_delta: number
          workspace_id: string
        }
        Insert: {
          account_id: string
          base_cash_delta?: number | null
          base_value_delta?: number | null
          cash_delta?: number
          component?: Database["public"]["Enums"]["portfolio_operation_component"]
          created_at?: string
          created_by?: string | null
          currency: string
          fx_rate_to_base?: number | null
          id?: string
          instrument_id?: string | null
          memo?: string | null
          operation_id: string
          quantity_delta?: number
          sequence_no?: number
          unit_price?: number | null
          updated_at?: string
          value_delta?: number
          workspace_id: string
        }
        Update: {
          account_id?: string
          base_cash_delta?: number | null
          base_value_delta?: number | null
          cash_delta?: number
          component?: Database["public"]["Enums"]["portfolio_operation_component"]
          created_at?: string
          created_by?: string | null
          currency?: string
          fx_rate_to_base?: number | null
          id?: string
          instrument_id?: string | null
          memo?: string | null
          operation_id?: string
          quantity_delta?: number
          sequence_no?: number
          unit_price?: number | null
          updated_at?: string
          value_delta?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_operation_entries_account_workspace_fk"
            columns: ["workspace_id", "account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "portfolio_operation_entries_instrument_workspace_fk"
            columns: ["workspace_id", "instrument_id"]
            isOneToOne: false
            referencedRelation: "instruments"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "portfolio_operation_entries_operation_workspace_fk"
            columns: ["workspace_id", "operation_id"]
            isOneToOne: false
            referencedRelation: "portfolio_operation_legs"
            referencedColumns: ["workspace_id", "operation_id"]
          },
          {
            foreignKeyName: "portfolio_operation_entries_operation_workspace_fk"
            columns: ["workspace_id", "operation_id"]
            isOneToOne: false
            referencedRelation: "portfolio_operations"
            referencedColumns: ["workspace_id", "id"]
          },
        ]
      }
      portfolio_operations: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          executed_at: string | null
          external_reference: string | null
          funding_route_id: string | null
          id: string
          notes: string | null
          operation_date: string
          operation_type: Database["public"]["Enums"]["portfolio_operation_type"]
          source: Database["public"]["Enums"]["portfolio_data_source"]
          status: Database["public"]["Enums"]["portfolio_operation_status"]
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          executed_at?: string | null
          external_reference?: string | null
          funding_route_id?: string | null
          id?: string
          notes?: string | null
          operation_date: string
          operation_type: Database["public"]["Enums"]["portfolio_operation_type"]
          source?: Database["public"]["Enums"]["portfolio_data_source"]
          status?: Database["public"]["Enums"]["portfolio_operation_status"]
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          executed_at?: string | null
          external_reference?: string | null
          funding_route_id?: string | null
          id?: string
          notes?: string | null
          operation_date?: string
          operation_type?: Database["public"]["Enums"]["portfolio_operation_type"]
          source?: Database["public"]["Enums"]["portfolio_data_source"]
          status?: Database["public"]["Enums"]["portfolio_operation_status"]
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_operations_funding_route_fk"
            columns: ["workspace_id", "funding_route_id"]
            isOneToOne: false
            referencedRelation: "portfolio_funding_routes"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "portfolio_operations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_report_items: {
        Row: {
          account_currency: string
          account_id: string
          account_name: string
          account_type: string
          asset_class_code: string | null
          asset_class_color: string | null
          asset_class_id: string | null
          asset_class_name: string | null
          asset_class_sort_order: number | null
          created_at: string
          currency: string
          id: string
          instrument_exchange: string | null
          instrument_id: string
          instrument_kind: string
          instrument_name: string
          instrument_ticker: string | null
          item_type: string
          market_value: number
          market_value_base: number
          owner_id: string
          owner_name: string
          provider_id: string
          provider_name: string
          quantity: number | null
          report_run_id: string
          source_snapshot_date: string
          source_snapshot_id: string
          tracking_mode: string
          unit_price: number | null
          workspace_id: string
        }
        Insert: {
          account_currency: string
          account_id: string
          account_name: string
          account_type: string
          asset_class_code?: string | null
          asset_class_color?: string | null
          asset_class_id?: string | null
          asset_class_name?: string | null
          asset_class_sort_order?: number | null
          created_at?: string
          currency: string
          id?: string
          instrument_exchange?: string | null
          instrument_id: string
          instrument_kind: string
          instrument_name: string
          instrument_ticker?: string | null
          item_type: string
          market_value: number
          market_value_base: number
          owner_id: string
          owner_name: string
          provider_id: string
          provider_name: string
          quantity?: number | null
          report_run_id: string
          source_snapshot_date: string
          source_snapshot_id: string
          tracking_mode: string
          unit_price?: number | null
          workspace_id: string
        }
        Update: {
          account_currency?: string
          account_id?: string
          account_name?: string
          account_type?: string
          asset_class_code?: string | null
          asset_class_color?: string | null
          asset_class_id?: string | null
          asset_class_name?: string | null
          asset_class_sort_order?: number | null
          created_at?: string
          currency?: string
          id?: string
          instrument_exchange?: string | null
          instrument_id?: string
          instrument_kind?: string
          instrument_name?: string
          instrument_ticker?: string | null
          item_type?: string
          market_value?: number
          market_value_base?: number
          owner_id?: string
          owner_name?: string
          provider_id?: string
          provider_name?: string
          quantity?: number | null
          report_run_id?: string
          source_snapshot_date?: string
          source_snapshot_id?: string
          tracking_mode?: string
          unit_price?: number | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_report_items_report_run_id_fkey"
            columns: ["report_run_id"]
            isOneToOne: false
            referencedRelation: "portfolio_monthly_report_history"
            referencedColumns: ["report_run_id"]
          },
          {
            foreignKeyName: "portfolio_report_items_report_run_id_fkey"
            columns: ["report_run_id"]
            isOneToOne: false
            referencedRelation: "portfolio_report_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portfolio_report_items_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_report_runs: {
        Row: {
          is_year_end_checkpoint: boolean | null
          as_of_date: string
          base_currency: string
          contribution_baseline_date: string | null
          contribution_baseline_id: string | null
          created_at: string
          created_by: string | null
          cumulative_contributions_base: number | null
          generated_at: string | null
          id: string
          item_count: number
          prepared_at: string
          report_type: string
          revision: number
          status: string
          total_value_base: number
          workspace_id: string
        }
        Insert: {
          as_of_date: string
          base_currency: string
          contribution_baseline_date?: string | null
          contribution_baseline_id?: string | null
          created_at?: string
          created_by?: string | null
          cumulative_contributions_base?: number | null
          generated_at?: string | null
          id?: string
          item_count?: number
          prepared_at?: string
          report_type: string
          revision: number
          status?: string
          total_value_base?: number
          workspace_id: string
        }
        Update: {
          as_of_date?: string
          base_currency?: string
          contribution_baseline_date?: string | null
          contribution_baseline_id?: string | null
          created_at?: string
          created_by?: string | null
          cumulative_contributions_base?: number | null
          generated_at?: string | null
          id?: string
          item_count?: number
          prepared_at?: string
          report_type?: string
          revision?: number
          status?: string
          total_value_base?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_report_runs_contribution_baseline_id_fkey"
            columns: ["contribution_baseline_id"]
            isOneToOne: false
            referencedRelation: "portfolio_contribution_baseline_history"
            referencedColumns: ["baseline_id"]
          },
          {
            foreignKeyName: "portfolio_report_runs_contribution_baseline_id_fkey"
            columns: ["contribution_baseline_id"]
            isOneToOne: false
            referencedRelation: "portfolio_contribution_baselines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portfolio_report_runs_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_value_history_points: {
        Row: {
          as_of_date: string
          base_currency: string
          created_at: string
          cumulative_contributions_base: number | null
          id: string
          notes: string | null
          source: string
          total_value_base: number
          updated_at: string
          workspace_id: string
        }
        Insert: {
          as_of_date: string
          base_currency: string
          created_at?: string
          cumulative_contributions_base?: number | null
          id?: string
          notes?: string | null
          source?: string
          total_value_base: number
          updated_at?: string
          workspace_id: string
        }
        Update: {
          as_of_date?: string
          base_currency?: string
          created_at?: string
          cumulative_contributions_base?: number | null
          id?: string
          notes?: string | null
          source?: string
          total_value_base?: number
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_value_history_points_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_weekly_report_items: {
        Row: {
          asset_class_code: string | null
          asset_class_color: string
          asset_class_id: string | null
          asset_class_name: string
          asset_class_sort_order: number
          bought_base: number
          buy_quantity: number
          created_at: string
          id: string
          instrument_id: string
          instrument_name: string
          instrument_ticker: string | null
          net_quantity: number
          net_value_base: number
          operation_count: number
          operation_ids: Json
          report_run_id: string
          sell_quantity: number
          sold_base: number
          workspace_id: string
        }
        Insert: {
          asset_class_code?: string | null
          asset_class_color: string
          asset_class_id?: string | null
          asset_class_name: string
          asset_class_sort_order?: number
          bought_base?: number
          buy_quantity?: number
          created_at?: string
          id?: string
          instrument_id: string
          instrument_name: string
          instrument_ticker?: string | null
          net_quantity?: number
          net_value_base?: number
          operation_count?: number
          operation_ids?: Json
          report_run_id: string
          sell_quantity?: number
          sold_base?: number
          workspace_id: string
        }
        Update: {
          asset_class_code?: string | null
          asset_class_color?: string
          asset_class_id?: string | null
          asset_class_name?: string
          asset_class_sort_order?: number
          bought_base?: number
          buy_quantity?: number
          created_at?: string
          id?: string
          instrument_id?: string
          instrument_name?: string
          instrument_ticker?: string | null
          net_quantity?: number
          net_value_base?: number
          operation_count?: number
          operation_ids?: Json
          report_run_id?: string
          sell_quantity?: number
          sold_base?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_weekly_report_items_asset_class_id_fkey"
            columns: ["asset_class_id"]
            isOneToOne: false
            referencedRelation: "asset_classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portfolio_weekly_report_items_instrument_id_fkey"
            columns: ["instrument_id"]
            isOneToOne: false
            referencedRelation: "instruments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portfolio_weekly_report_items_report_run_id_fkey"
            columns: ["report_run_id"]
            isOneToOne: false
            referencedRelation: "portfolio_weekly_report_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portfolio_weekly_report_items_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_weekly_report_runs: {
        Row: {
          base_currency: string
          bought_base: number
          created_at: string
          external_contributions_base: number
          from_date: string
          fx_rates: Json
          generated_at: string
          id: string
          item_count: number
          net_trading_base: number
          sold_base: number
          to_date: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          base_currency: string
          bought_base?: number
          created_at?: string
          external_contributions_base?: number
          from_date: string
          fx_rates?: Json
          generated_at?: string
          id?: string
          item_count?: number
          net_trading_base?: number
          sold_base?: number
          to_date: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          base_currency?: string
          bought_base?: number
          created_at?: string
          external_contributions_base?: number
          from_date?: string
          fx_rates?: Json
          generated_at?: string
          id?: string
          item_count?: number
          net_trading_base?: number
          sold_base?: number
          to_date?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_weekly_report_runs_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_xirr_cash_flow_items: {
        Row: {
          amount_base: number
          base_currency: string
          created_at: string
          description: string | null
          flow_date: string
          flow_kind: string
          id: string
          legacy_external_flow_id: string | null
          operation_id: string | null
          sequence_no: number
          source_kind: string
          workspace_id: string
          xirr_snapshot_id: string
        }
        Insert: {
          amount_base: number
          base_currency: string
          created_at?: string
          description?: string | null
          flow_date: string
          flow_kind: string
          id?: string
          legacy_external_flow_id?: string | null
          operation_id?: string | null
          sequence_no: number
          source_kind: string
          workspace_id: string
          xirr_snapshot_id: string
        }
        Update: {
          amount_base?: number
          base_currency?: string
          created_at?: string
          description?: string | null
          flow_date?: string
          flow_kind?: string
          id?: string
          legacy_external_flow_id?: string | null
          operation_id?: string | null
          sequence_no?: number
          source_kind?: string
          workspace_id?: string
          xirr_snapshot_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_xirr_cash_flow_items_legacy_external_flow_id_fkey"
            columns: ["legacy_external_flow_id"]
            isOneToOne: false
            referencedRelation: "portfolio_legacy_external_flows"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portfolio_xirr_cash_flow_items_operation_id_fkey"
            columns: ["operation_id"]
            isOneToOne: false
            referencedRelation: "portfolio_operation_legs"
            referencedColumns: ["operation_id"]
          },
          {
            foreignKeyName: "portfolio_xirr_cash_flow_items_operation_id_fkey"
            columns: ["operation_id"]
            isOneToOne: false
            referencedRelation: "portfolio_operations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portfolio_xirr_cash_flow_items_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portfolio_xirr_cash_flow_items_xirr_snapshot_id_fkey"
            columns: ["xirr_snapshot_id"]
            isOneToOne: false
            referencedRelation: "portfolio_xirr_snapshots"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_xirr_snapshots: {
        Row: {
          as_of_date: string
          calculation_version: string
          cash_flow_count: number | null
          created_at: string
          created_by: string | null
          external_reference: string
          id: string
          notes: string | null
          report_run_id: string | null
          source: Database["public"]["Enums"]["portfolio_data_source"]
          terminal_cash_value_base: number | null
          terminal_invested_value_base: number | null
          terminal_value_base: number | null
          updated_at: string
          workspace_id: string
          xirr_rate: number
        }
        Insert: {
          as_of_date: string
          calculation_version: string
          cash_flow_count?: number | null
          created_at?: string
          created_by?: string | null
          external_reference: string
          id?: string
          notes?: string | null
          report_run_id?: string | null
          source?: Database["public"]["Enums"]["portfolio_data_source"]
          terminal_cash_value_base?: number | null
          terminal_invested_value_base?: number | null
          terminal_value_base?: number | null
          updated_at?: string
          workspace_id: string
          xirr_rate: number
        }
        Update: {
          as_of_date?: string
          calculation_version?: string
          cash_flow_count?: number | null
          created_at?: string
          created_by?: string | null
          external_reference?: string
          id?: string
          notes?: string | null
          report_run_id?: string | null
          source?: Database["public"]["Enums"]["portfolio_data_source"]
          terminal_cash_value_base?: number | null
          terminal_invested_value_base?: number | null
          terminal_value_base?: number | null
          updated_at?: string
          workspace_id?: string
          xirr_rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_xirr_snapshots_report_run_id_fkey"
            columns: ["report_run_id"]
            isOneToOne: false
            referencedRelation: "portfolio_monthly_report_history"
            referencedColumns: ["report_run_id"]
          },
          {
            foreignKeyName: "portfolio_xirr_snapshots_report_run_id_fkey"
            columns: ["report_run_id"]
            isOneToOne: false
            referencedRelation: "portfolio_report_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portfolio_xirr_snapshots_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      position_snapshots: {
        Row: {
          account_id: string
          created_at: string
          created_by: string | null
          currency: string
          fx_rate_to_base: number | null
          id: string
          instrument_id: string
          market_value: number
          market_value_base: number | null
          notes: string | null
          quantity: number | null
          snapshot_date: string
          source: Database["public"]["Enums"]["portfolio_data_source"]
          unit_price: number | null
          updated_at: string
          workspace_id: string
        }
        Insert: {
          account_id: string
          created_at?: string
          created_by?: string | null
          currency: string
          fx_rate_to_base?: number | null
          id?: string
          instrument_id: string
          market_value: number
          market_value_base?: number | null
          notes?: string | null
          quantity?: number | null
          snapshot_date: string
          source?: Database["public"]["Enums"]["portfolio_data_source"]
          unit_price?: number | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          account_id?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          fx_rate_to_base?: number | null
          id?: string
          instrument_id?: string
          market_value?: number
          market_value_base?: number | null
          notes?: string | null
          quantity?: number | null
          snapshot_date?: string
          source?: Database["public"]["Enums"]["portfolio_data_source"]
          unit_price?: number | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "position_snapshots_account_workspace_fk"
            columns: ["workspace_id", "account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "position_snapshots_instrument_workspace_fk"
            columns: ["workspace_id", "instrument_id"]
            isOneToOne: false
            referencedRelation: "instruments"
            referencedColumns: ["workspace_id", "id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      providers: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          name: string
          provider_type: Database["public"]["Enums"]["provider_type"]
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name: string
          provider_type: Database["public"]["Enums"]["provider_type"]
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name?: string
          provider_type?: Database["public"]["Enums"]["provider_type"]
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "providers_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_members: {
        Row: {
          created_at: string
          created_by: string | null
          role: Database["public"]["Enums"]["workspace_role"]
          updated_at: string
          user_id: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          role: Database["public"]["Enums"]["workspace_role"]
          updated_at?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          role?: Database["public"]["Enums"]["workspace_role"]
          updated_at?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_members_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          base_currency: string
          created_at: string
          created_by: string | null
          detailed_tracking_start_date: string | null
          id: string
          name: string
          timezone: string
          updated_at: string
        }
        Insert: {
          base_currency?: string
          created_at?: string
          created_by?: string | null
          detailed_tracking_start_date?: string | null
          id?: string
          name: string
          timezone?: string
          updated_at?: string
        }
        Update: {
          base_currency?: string
          created_at?: string
          created_by?: string | null
          detailed_tracking_start_date?: string | null
          id?: string
          name?: string
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      portfolio_cash_balance_snapshot_history: {
        Row: {
          account_currency: string | null
          account_id: string | null
          account_name: string | null
          amount: number | null
          created_at: string | null
          currency: string | null
          fx_rate_to_base: number | null
          market_value_base: number | null
          notes: string | null
          owner_id: string | null
          owner_name: string | null
          provider_id: string | null
          provider_name: string | null
          snapshot_date: string | null
          snapshot_id: string | null
          source: Database["public"]["Enums"]["portfolio_data_source"] | null
          updated_at: string | null
          workspace_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cash_balance_snapshots_account_workspace_fk"
            columns: ["workspace_id", "account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "cash_balance_snapshots_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_contribution_baseline_history: {
        Row: {
          baseline_date: string | null
          baseline_id: string | null
          created_at: string | null
          cumulative_contributions_base: number | null
          notes: string | null
          updated_at: string | null
          workspace_id: string | null
        }
        Insert: {
          baseline_date?: string | null
          baseline_id?: string | null
          created_at?: string | null
          cumulative_contributions_base?: number | null
          notes?: string | null
          updated_at?: string | null
          workspace_id?: string | null
        }
        Update: {
          baseline_date?: string | null
          baseline_id?: string | null
          created_at?: string | null
          cumulative_contributions_base?: number | null
          notes?: string | null
          updated_at?: string | null
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_contribution_baselines_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_current_cash_balances: {
        Row: {
          account_currency: string | null
          account_id: string | null
          account_name: string | null
          base_cash_balance: number | null
          cash_balance: number | null
          currency: string | null
          first_activity_date: string | null
          last_activity_date: string | null
          owner_id: string | null
          owner_name: string | null
          provider_id: string | null
          provider_name: string | null
          workspace_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_operation_entries_account_workspace_fk"
            columns: ["workspace_id", "account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["workspace_id", "id"]
          },
        ]
      }
      portfolio_current_reported_balances: {
        Row: {
          account_currency: string | null
          account_id: string | null
          account_name: string | null
          base_reported_balance: number | null
          currency: string | null
          first_activity_date: string | null
          instrument_id: string | null
          instrument_name: string | null
          instrument_ticker: string | null
          last_activity_date: string | null
          owner_id: string | null
          owner_name: string | null
          provider_id: string | null
          provider_name: string | null
          reported_balance: number | null
          workspace_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "position_snapshots_account_workspace_fk"
            columns: ["workspace_id", "account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "position_snapshots_instrument_workspace_fk"
            columns: ["workspace_id", "instrument_id"]
            isOneToOne: false
            referencedRelation: "instruments"
            referencedColumns: ["workspace_id", "id"]
          },
        ]
      }
      portfolio_current_unit_positions: {
        Row: {
          account_currency: string | null
          account_id: string | null
          account_name: string | null
          first_activity_date: string | null
          instrument_currency: string | null
          instrument_exchange: string | null
          instrument_id: string | null
          instrument_name: string | null
          instrument_ticker: string | null
          last_activity_date: string | null
          owner_id: string | null
          owner_name: string | null
          provider_id: string | null
          provider_name: string | null
          quantity: number | null
          workspace_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_operation_entries_account_workspace_fk"
            columns: ["workspace_id", "account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "portfolio_operation_entries_instrument_workspace_fk"
            columns: ["workspace_id", "instrument_id"]
            isOneToOne: false
            referencedRelation: "instruments"
            referencedColumns: ["workspace_id", "id"]
          },
        ]
      }
      portfolio_current_valued_unit_positions: {
        Row: {
          account_currency: string | null
          account_id: string | null
          account_name: string | null
          first_activity_date: string | null
          instrument_currency: string | null
          instrument_exchange: string | null
          instrument_id: string | null
          instrument_name: string | null
          instrument_ticker: string | null
          last_activity_date: string | null
          owner_id: string | null
          owner_name: string | null
          provider_id: string | null
          provider_name: string | null
          quantity: number | null
          snapshot_id: string | null
          valuation_currency: string | null
          valuation_date: string | null
          valuation_fx_rate_to_base: number | null
          valuation_market_value: number | null
          valuation_market_value_base: number | null
          valuation_notes: string | null
          valuation_quantity: number | null
          valuation_quantity_difference: number | null
          valuation_source:
            | Database["public"]["Enums"]["portfolio_data_source"]
            | null
          valuation_status: string | null
          valuation_unit_price: number | null
          workspace_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_operation_entries_account_workspace_fk"
            columns: ["workspace_id", "account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "portfolio_operation_entries_instrument_workspace_fk"
            columns: ["workspace_id", "instrument_id"]
            isOneToOne: false
            referencedRelation: "instruments"
            referencedColumns: ["workspace_id", "id"]
          },
        ]
      }
      portfolio_latest_cash_balance_snapshots: {
        Row: {
          account_currency: string | null
          account_id: string | null
          account_name: string | null
          amount: number | null
          created_at: string | null
          currency: string | null
          first_snapshot_date: string | null
          fx_rate_to_base: number | null
          market_value_base: number | null
          notes: string | null
          owner_id: string | null
          owner_name: string | null
          provider_id: string | null
          provider_name: string | null
          snapshot_date: string | null
          snapshot_id: string | null
          source: Database["public"]["Enums"]["portfolio_data_source"] | null
          updated_at: string | null
          workspace_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cash_balance_snapshots_account_workspace_fk"
            columns: ["workspace_id", "account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "cash_balance_snapshots_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_latest_position_snapshots: {
        Row: {
          account_currency: string | null
          account_id: string | null
          account_name: string | null
          created_at: string | null
          currency: string | null
          first_snapshot_date: string | null
          fx_rate_to_base: number | null
          instrument_id: string | null
          instrument_name: string | null
          instrument_ticker: string | null
          market_value: number | null
          market_value_base: number | null
          notes: string | null
          owner_id: string | null
          owner_name: string | null
          provider_id: string | null
          provider_name: string | null
          quantity: number | null
          snapshot_date: string | null
          snapshot_id: string | null
          source: Database["public"]["Enums"]["portfolio_data_source"] | null
          tracking_mode:
            | Database["public"]["Enums"]["instrument_tracking_mode"]
            | null
          unit_price: number | null
          updated_at: string | null
          workspace_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "position_snapshots_account_workspace_fk"
            columns: ["workspace_id", "account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "position_snapshots_instrument_workspace_fk"
            columns: ["workspace_id", "instrument_id"]
            isOneToOne: false
            referencedRelation: "instruments"
            referencedColumns: ["workspace_id", "id"]
          },
        ]
      }
      portfolio_monthly_report_history: {
        Row: {
          as_of_date: string | null
          base_currency: string | null
          created_at: string | null
          generated_at: string | null
          item_count: number | null
          prepared_at: string | null
          report_run_id: string | null
          revision: number | null
          status: string | null
          total_value_base: number | null
          workspace_id: string | null
        }
        Insert: {
          as_of_date?: string | null
          base_currency?: string | null
          created_at?: string | null
          generated_at?: string | null
          item_count?: number | null
          prepared_at?: string | null
          report_run_id?: string | null
          revision?: number | null
          status?: string | null
          total_value_base?: number | null
          workspace_id?: string | null
        }
        Update: {
          as_of_date?: string | null
          base_currency?: string | null
          created_at?: string | null
          generated_at?: string | null
          item_count?: number | null
          prepared_at?: string | null
          report_run_id?: string | null
          revision?: number | null
          status?: string | null
          total_value_base?: number | null
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_report_runs_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_operation_legs: {
        Row: {
          account_base_currency: string | null
          account_id: string | null
          account_name: string | null
          base_cash_delta: number | null
          base_value_delta: number | null
          cash_delta: number | null
          component:
            | Database["public"]["Enums"]["portfolio_operation_component"]
            | null
          currency: string | null
          description: string | null
          entry_id: string | null
          executed_at: string | null
          executed_at_local: string | null
          fx_rate_to_base: number | null
          instrument_id: string | null
          instrument_name: string | null
          instrument_ticker: string | null
          notes: string | null
          operation_created_at: string | null
          operation_date: string | null
          operation_id: string | null
          operation_time_local: string | null
          operation_type:
            | Database["public"]["Enums"]["portfolio_operation_type"]
            | null
          owner_id: string | null
          owner_name: string | null
          provider_id: string | null
          provider_name: string | null
          quantity_delta: number | null
          sequence_no: number | null
          source: Database["public"]["Enums"]["portfolio_data_source"] | null
          status:
            | Database["public"]["Enums"]["portfolio_operation_status"]
            | null
          unit_price: number | null
          value_delta: number | null
          workspace_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_operations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_position_snapshot_history: {
        Row: {
          account_currency: string | null
          account_id: string | null
          account_name: string | null
          created_at: string | null
          currency: string | null
          fx_rate_to_base: number | null
          instrument_id: string | null
          instrument_name: string | null
          instrument_ticker: string | null
          market_value: number | null
          market_value_base: number | null
          notes: string | null
          owner_id: string | null
          owner_name: string | null
          provider_id: string | null
          provider_name: string | null
          quantity: number | null
          snapshot_date: string | null
          snapshot_id: string | null
          source: Database["public"]["Enums"]["portfolio_data_source"] | null
          tracking_mode:
            | Database["public"]["Enums"]["instrument_tracking_mode"]
            | null
          unit_price: number | null
          updated_at: string | null
          workspace_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "position_snapshots_account_workspace_fk"
            columns: ["workspace_id", "account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["workspace_id", "id"]
          },
          {
            foreignKeyName: "position_snapshots_instrument_workspace_fk"
            columns: ["workspace_id", "instrument_id"]
            isOneToOne: false
            referencedRelation: "instruments"
            referencedColumns: ["workspace_id", "id"]
          },
        ]
      }
    }
    Functions: {
      get_year_end_market_request_status: {
        Args: {
          p_workspace_id: string
          p_target_date: string
        }
        Returns: string
      }
      request_year_end_market_preview: {
        Args: {
          p_workspace_id: string
          p_target_date: string
        }
        Returns: number
      }
      apply_year_end_market_preview: {
        Args: { p_preview_id: string }
        Returns: number
      }
      expected_year_end_prior_session: {
        Args: { p_date: string; p_exchange: string }
        Returns: string
      }
      stage_year_end_market_preview: {
        Args: {
          p_workspace_id: string
          p_target_date: string
          p_proposals: Json
          p_fx_quotes: Json
        }
        Returns: string
      }

      apply_monthly_market_proposals: {
        Args: { p_as_of_date: string; p_workspace_id: string }
        Returns: number
      }
      create_cash_operation: {
        Args: {
          p_account_id: string
          p_amount: number
          p_currency: string
          p_description?: string
          p_notes?: string
          p_operation_date: string
          p_operation_time?: string
          p_operation_type: Database["public"]["Enums"]["portfolio_operation_type"]
        }
        Returns: string
      }
      create_completed_funding_route: {
        Args: {
          p_contribution_amount_base: number
          p_contribution_date: string
          p_contribution_time?: string
          p_description?: string
          p_destination_account_id: string
          p_destination_amount: number
          p_destination_currency: string
          p_destination_date: string
          p_destination_time?: string
          p_notes?: string
          p_owner_id: string
          p_steps: Json
          p_workspace_id: string
        }
        Returns: string
      }
      create_completed_funding_route_with_deposit_time: {
        Args: {
          p_contribution_amount_base: number
          p_contribution_date: string
          p_contribution_time?: string
          p_deposit_date: string
          p_deposit_time?: string
          p_description?: string
          p_destination_account_id: string
          p_destination_amount: number
          p_destination_currency: string
          p_destination_date: string
          p_destination_time?: string
          p_notes?: string
          p_owner_id: string
          p_steps: Json
          p_workspace_id: string
        }
        Returns: string
      }
      create_currency_exchange: {
        Args: {
          p_base_value?: number
          p_description?: string
          p_from_account_id: string
          p_from_amount: number
          p_from_currency: string
          p_notes?: string
          p_operation_date: string
          p_operation_time?: string
          p_to_account_id: string
          p_to_amount: number
          p_to_currency: string
        }
        Returns: string
      }
      create_funding_route_trade: {
        Args: {
          p_account_id: string
          p_actual_cash_amount: number
          p_base_value?: number
          p_cash_currency: string
          p_description?: string
          p_fee_amount?: number
          p_funding_route_id: string
          p_instrument_id: string
          p_notes?: string
          p_operation_date: string
          p_operation_time?: string
          p_operation_type: Database["public"]["Enums"]["portfolio_operation_type"]
          p_quantity: number
          p_tax_amount?: number
        }
        Returns: string
      }
      create_internal_transfer: {
        Args: {
          p_amount: number
          p_currency: string
          p_description?: string
          p_from_account_id: string
          p_notes?: string
          p_operation_date: string
          p_operation_time?: string
          p_to_account_id: string
        }
        Returns: string
      }
      create_monthly_report_run: {
        Args: { p_as_of_date: string; p_workspace_id: string }
        Returns: string
      }
      create_monthly_report_run_with_xirr: {
        Args: { p_as_of_date: string; p_workspace_id: string }
        Returns: string
      }
      create_opening_cash_balance: {
        Args: {
          p_account_id: string
          p_amount: number
          p_base_value?: number
          p_currency: string
          p_description?: string
          p_notes?: string
          p_operation_date: string
          p_operation_time?: string
        }
        Returns: string
      }
      create_opening_reported_balance: {
        Args: {
          p_account_id: string
          p_base_value?: number
          p_currency: string
          p_description?: string
          p_instrument_id: string
          p_notes?: string
          p_operation_date: string
          p_operation_time?: string
          p_value_amount: number
        }
        Returns: string
      }
      create_opening_units_position: {
        Args: {
          p_account_id: string
          p_description?: string
          p_instrument_id: string
          p_notes?: string
          p_operation_date: string
          p_operation_time?: string
          p_quantity: number
        }
        Returns: string
      }
      create_trade_operation: {
        Args: {
          p_account_id: string
          p_actual_cash_amount: number
          p_base_value?: number
          p_cash_currency: string
          p_description?: string
          p_fee_amount?: number
          p_instrument_id: string
          p_notes?: string
          p_operation_date: string
          p_operation_time?: string
          p_operation_type: Database["public"]["Enums"]["portfolio_operation_type"]
          p_quantity: number
          p_tax_amount?: number
        }
        Returns: string
      }
      create_workspace: {
        Args: {
          p_base_currency?: string
          p_detailed_tracking_start_date?: string
          p_name: string
          p_timezone?: string
        }
        Returns: string
      }
      get_monthly_market_proposals: {
        Args: { p_as_of_date: string; p_workspace_id: string }
        Returns: {
          account_id: string
          account_name: string
          currency: string
          existing_snapshot_date: string
          existing_valuation_status: string
          fx_rate_date: string
          fx_rate_to_base: number
          instrument_exchange: string
          instrument_id: string
          instrument_name: string
          instrument_ticker: string
          market_value: number
          market_value_base: number
          owner_name: string
          proposal_status: string
          provider_name: string
          quantity: number
          quote_date: string
          quote_notes: string
          quote_provider: string
          quote_provider_symbol: string
          unit_price: number
        }[]
      }
      get_portfolio_cash_balances_as_of: {
        Args: { p_as_of_date: string; p_workspace_id: string }
        Returns: {
          account_currency: string
          account_id: string
          account_name: string
          as_of_date: string
          base_cash_balance: number
          cash_balance: number
          currency: string
          first_activity_date: string
          last_activity_date: string
          owner_id: string
          owner_name: string
          provider_id: string
          provider_name: string
          workspace_id: string
        }[]
      }
      get_portfolio_reported_balances_as_of: {
        Args: { p_as_of_date: string; p_workspace_id: string }
        Returns: {
          account_currency: string
          account_id: string
          account_name: string
          as_of_date: string
          base_reported_balance: number
          currency: string
          first_snapshot_date: string
          instrument_id: string
          instrument_name: string
          instrument_ticker: string
          owner_id: string
          owner_name: string
          provider_id: string
          provider_name: string
          reported_balance: number
          snapshot_date: string
          snapshot_id: string
          workspace_id: string
        }[]
      }
      get_portfolio_unit_positions_as_of: {
        Args: { p_as_of_date: string; p_workspace_id: string }
        Returns: {
          account_currency: string
          account_id: string
          account_name: string
          as_of_date: string
          first_activity_date: string
          instrument_currency: string
          instrument_exchange: string
          instrument_id: string
          instrument_name: string
          instrument_ticker: string
          last_activity_date: string
          owner_id: string
          owner_name: string
          provider_id: string
          provider_name: string
          quantity: number
          snapshot_id: string
          valuation_currency: string
          valuation_date: string
          valuation_market_value: number
          valuation_market_value_base: number
          valuation_quantity: number
          valuation_quantity_difference: number
          valuation_status: string
          valuation_unit_price: number
          workspace_id: string
        }[]
      }
      invoke_daily_market_open_sync: {
        Args: { p_region: string }
        Returns: number
      }
      replace_weekly_operation_report: {
        Args: {
          p_bought_base: number
          p_from_date: string
          p_fx_rates: Json
          p_items: Json
          p_sold_base: number
          p_to_date: string
          p_workspace_id: string
        }
        Returns: string
      }
      update_manual_trade_operation: {
        Args: {
          p_account_id: string
          p_actual_cash_amount: number
          p_base_value?: number
          p_cash_currency: string
          p_description?: string
          p_fee_amount?: number
          p_instrument_id: string
          p_operation_date: string
          p_operation_id: string
          p_operation_time?: string
          p_operation_type: Database["public"]["Enums"]["portfolio_operation_type"]
          p_quantity: number
          p_tax_amount?: number
        }
        Returns: string
      }
      upsert_cash_balance_snapshot: {
        Args: {
          p_account_id: string
          p_amount: number
          p_currency: string
          p_market_value_base?: number
          p_notes?: string
          p_snapshot_date: string
        }
        Returns: string
      }
      upsert_contribution_baseline: {
        Args: {
          p_baseline_date: string
          p_cumulative_contributions_base: number
          p_notes?: string
          p_workspace_id: string
        }
        Returns: string
      }
      upsert_position_snapshot: {
        Args: {
          p_account_id: string
          p_currency: string
          p_instrument_id: string
          p_market_value: number
          p_market_value_base?: number
          p_notes?: string
          p_quantity?: number
          p_snapshot_date: string
          p_unit_price?: number
        }
        Returns: string
      }
    }
    Enums: {
      account_type:
        | "brokerage_pln"
        | "brokerage_foreign"
        | "ike"
        | "ikze"
        | "oki"
        | "ppk"
        | "bonds"
        | "crypto"
        | "other"
      instrument_kind:
        | "stock"
        | "etf"
        | "reit"
        | "crypto"
        | "government_bond"
        | "ppk_fund"
        | "other"
      instrument_tracking_mode: "units" | "balance"
      portfolio_data_source:
        | "manual"
        | "import"
        | "market_data"
        | "broker_sync"
        | "system"
        | "automatic"
      portfolio_operation_component:
        | "principal"
        | "fee"
        | "tax"
        | "income"
        | "transfer"
        | "adjustment"
      portfolio_operation_status: "draft" | "posted" | "voided"
      portfolio_operation_type:
        | "opening_position"
        | "deposit"
        | "withdrawal"
        | "internal_transfer"
        | "currency_exchange"
        | "buy"
        | "sell"
        | "dividend"
        | "interest"
        | "fee"
        | "tax"
        | "balance_adjustment"
        | "quantity_adjustment"
        | "other"
      provider_type:
        | "brokerage"
        | "bank"
        | "fund_manager"
        | "crypto_platform"
        | "other"
      workspace_role: "admin" | "editor" | "viewer"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      account_type: [
        "brokerage_pln",
        "brokerage_foreign",
        "ike",
        "ikze",
        "oki",
        "ppk",
        "bonds",
        "crypto",
        "other",
      ],
      instrument_kind: [
        "stock",
        "etf",
        "reit",
        "crypto",
        "government_bond",
        "ppk_fund",
        "other",
      ],
      instrument_tracking_mode: ["units", "balance"],
      portfolio_data_source: [
        "manual",
        "import",
        "market_data",
        "broker_sync",
        "system",
        "automatic",
      ],
      portfolio_operation_component: [
        "principal",
        "fee",
        "tax",
        "income",
        "transfer",
        "adjustment",
      ],
      portfolio_operation_status: ["draft", "posted", "voided"],
      portfolio_operation_type: [
        "opening_position",
        "deposit",
        "withdrawal",
        "internal_transfer",
        "currency_exchange",
        "buy",
        "sell",
        "dividend",
        "interest",
        "fee",
        "tax",
        "balance_adjustment",
        "quantity_adjustment",
        "other",
      ],
      provider_type: [
        "brokerage",
        "bank",
        "fund_manager",
        "crypto_platform",
        "other",
      ],
      workspace_role: ["admin", "editor", "viewer"],
    },
  },
} as const
