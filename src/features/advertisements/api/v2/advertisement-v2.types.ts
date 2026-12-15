

interface AdvertisementV2LeadClient {
  id?: number | string;
  name: string;
  phone: string;
  avatar_url?: string;
}

export interface AdvertisementV2Lead {
  id: string | number;
  advertise_id?: string | number;
  client?: AdvertisementV2LeadClient;
  stage?: { key: string; title?: string; label?: string; color?: string };
  appointment?: { date_jalali?: string; time?: string };
  stats?: { calls_count?: number; messages_count?: number };
  engagement_counts?: { call?: number; chat?: number };
  name?: string;
  phone?: string;
  avatar_url?: string | null;
  created_at?: string;
  updated_at?: string;
  scheduled_at?: string | null;
  cancel_reason_id?: number | null;
  cancel_reason_title?: string | null;
  last_engagement_type?: string | null;
  last_engagement_at?: string | null;
  date?: string;
  time?: string;
  details_url?: string;
  status?: string | { new?: boolean };
  status_key?: string;
  status_type?: string;
  chat_count?: number;
  call_count?: number;
  notes?: string;
  last_note?: {
    id?: number | string;
    body?: string;
    content?: string;
    created_at?: string;
  } | null;
  data?: AdvertisementV2Lead;
}

export interface AdvertisementV2LeadCancelReason {
  id: number;
  title: string;
}

export type AdvertisementV2LeadStagePayload =
  | {
      status: "new" | "visit" | "followup" | "visited" | "closed";
      scheduled_at?: string;
      date?: string;
      time?: string;
    }
  | {
      status: "cancel";
      cancel_reason_id: number;
    };

export interface AdvertisementV2LeadNote {
  id: number | string;
  lead_id?: number | string;
  body?: string;
  content?: string;
  created_at: string;
}

export interface AdvertisementV2ActivityMetadata {
  from_status?: string;
  to_status?: string;
  scheduled_at?: string;
  cancel_reason_id?: number;
  cancel_reason_title?: string;
}

export interface AdvertisementV2Activity {
  id: string | number;
  type?: string;
  event_type?: string;
  title?: string;
  description?: string | null;
  occurred_at: string;
  metadata?: AdvertisementV2ActivityMetadata | null;
}

export interface AdvertisementV2OwnerContact {
  owner_contact_name?: string | null;
  owner_contact_phone?: string | null;
  owner_contact_address?: string | null;
}

export interface AdvertisementV2LifecycleEligibility {
  status: boolean;
  expires_at?: string | null;
  expire?: { hours?: number; minutes?: number; total_minutes?: number };
  reason?: string;
  submit_request?: boolean;
  submitted_by?: string;
  agency?: { id: number | string; name: string };
  result?: {
    id?: number | string;
    advertise_id?: number | string;
    agency_id?: number | string;
    agency_name?: string;
    result?: string;
    description?: string;
  } | null;
}

export interface AdvertisementV2DealResultPayload {
  client_name?: string;
  client_phone?: string;
  contract_price?: string;
  commission_amount?: string;
  result: "successful" | "failed" | "unresponsive" | string;
  request_id?: number;
  assignment_id?: number;
  description?: string;
}

export interface AdvertisementV2CheckoutPayload {
  items: string[];
  payment_method: string;
  consultant_id?: string;
  discount_code?: string;
}
