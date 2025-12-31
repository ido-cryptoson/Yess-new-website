export interface HubSpotContact {
  id: string;
  properties: {
    email?: string;
    firstname?: string;
    lastname?: string;
    company?: string;
    phone?: string;
    lifecyclestage?: string;
    hs_lead_status?: string;
    [key: string]: any;
  };
}

export interface SendGridContact {
  email: string;
  first_name?: string;
  last_name?: string;
  company?: string;
  phone_number?: string;
  custom_fields?: {
    [key: string]: any;
  };
}

export interface SyncResult {
  totalProcessed: number;
  successfullySynced: number;
  failed: number;
  errors: Array<{ email: string; error: string }>;
}
