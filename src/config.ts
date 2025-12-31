import * as dotenv from 'dotenv';

dotenv.config();

export interface AgentConfig {
  hubspot: {
    accessToken: string;
    listIds: string[];
  };
  sendgrid: {
    apiKey: string;
  };
  filters: {
    lifecycleStages?: string[];
    leadStatus?: string[];
  };
  syncIntervalMinutes: number;
}

function parseArrayEnv(value: string | undefined): string[] {
  if (!value) return [];
  return value.split(',').map(item => item.trim()).filter(Boolean);
}

export function loadConfig(): AgentConfig {
  const hubspotToken = process.env.HUBSPOT_ACCESS_TOKEN;
  const sendgridKey = process.env.SENDGRID_API_KEY;

  if (!hubspotToken) {
    throw new Error('HUBSPOT_ACCESS_TOKEN is required in .env file');
  }

  if (!sendgridKey) {
    throw new Error('SENDGRID_API_KEY is required in .env file');
  }

  return {
    hubspot: {
      accessToken: hubspotToken,
      listIds: parseArrayEnv(process.env.HUBSPOT_LIST_IDS),
    },
    sendgrid: {
      apiKey: sendgridKey,
    },
    filters: {
      lifecycleStages: parseArrayEnv(process.env.LIFECYCLE_STAGES),
      leadStatus: parseArrayEnv(process.env.LEAD_STATUS),
    },
    syncIntervalMinutes: parseInt(process.env.SYNC_INTERVAL_MINUTES || '0', 10),
  };
}
