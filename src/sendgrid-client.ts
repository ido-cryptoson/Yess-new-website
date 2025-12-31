import sgClient from '@sendgrid/client';
import { HubSpotContact, SendGridContact } from './types';
import { AgentConfig } from './config';

export class SendGridClient {
  private config: AgentConfig;

  constructor(config: AgentConfig) {
    this.config = config;
    sgClient.setApiKey(config.sendgrid.apiKey);
  }

  /**
   * Convert HubSpot contact to SendGrid contact format
   */
  private convertContact(hubspotContact: HubSpotContact): SendGridContact {
    return {
      email: hubspotContact.properties.email!,
      first_name: hubspotContact.properties.firstname,
      last_name: hubspotContact.properties.lastname,
      company: hubspotContact.properties.company,
      phone_number: hubspotContact.properties.phone,
      custom_fields: {
        hubspot_id: hubspotContact.id,
        lifecycle_stage: hubspotContact.properties.lifecyclestage,
        lead_status: hubspotContact.properties.hs_lead_status,
      },
    };
  }

  /**
   * Add or update contacts in SendGrid
   * Uses the Marketing Campaigns API
   */
  async syncContacts(hubspotContacts: HubSpotContact[]): Promise<{
    successful: number;
    failed: Array<{ email: string; error: string }>;
  }> {
    const sendgridContacts = hubspotContacts.map(contact =>
      this.convertContact(contact)
    );

    const successful = 0;
    const failed: Array<{ email: string; error: string }> = [];

    // SendGrid allows up to 30,000 contacts per request, but we'll batch at 1000 for safety
    const batchSize = 1000;

    for (let i = 0; i < sendgridContacts.length; i += batchSize) {
      const batch = sendgridContacts.slice(i, i + batchSize);

      try {
        await this.uploadContactBatch(batch);
        console.log(
          `Successfully uploaded batch ${Math.floor(i / batchSize) + 1} (${batch.length} contacts)`
        );
      } catch (error: any) {
        console.error(`Error uploading batch:`, error.message);
        batch.forEach(contact => {
          failed.push({
            email: contact.email,
            error: error.message || 'Unknown error',
          });
        });
      }
    }

    return {
      successful: sendgridContacts.length - failed.length,
      failed,
    };
  }

  /**
   * Upload a batch of contacts to SendGrid
   */
  private async uploadContactBatch(contacts: SendGridContact[]): Promise<void> {
    const request = {
      url: '/v3/marketing/contacts',
      method: 'PUT' as const,
      body: {
        contacts: contacts.map(contact => {
          const sgContact: any = {
            email: contact.email,
          };

          if (contact.first_name) sgContact.first_name = contact.first_name;
          if (contact.last_name) sgContact.last_name = contact.last_name;
          if (contact.company) sgContact.company = contact.company;
          if (contact.phone_number) sgContact.phone_number = contact.phone_number;

          // Add custom fields if they exist
          if (contact.custom_fields) {
            Object.assign(sgContact, contact.custom_fields);
          }

          return sgContact;
        }),
      },
    };

    const [response] = await sgClient.request(request);

    if (response.statusCode !== 202) {
      throw new Error(
        `SendGrid API error: ${response.statusCode} - ${JSON.stringify(response.body)}`
      );
    }
  }

  /**
   * Get all SendGrid lists (for reference/debugging)
   */
  async getLists(): Promise<any[]> {
    try {
      const request = {
        url: '/v3/marketing/lists',
        method: 'GET' as const,
      };

      const [response] = await sgClient.request(request);
      return (response.body as any).result || [];
    } catch (error: any) {
      console.error('Error fetching SendGrid lists:', error.message);
      return [];
    }
  }

  /**
   * Add contacts to a specific SendGrid list (optional)
   */
  async addContactsToList(
    contactIds: string[],
    listId: string
  ): Promise<void> {
    try {
      const request = {
        url: `/v3/marketing/lists/${listId}/contacts`,
        method: 'POST' as const,
        body: {
          contact_ids: contactIds,
        },
      };

      await sgClient.request(request);
      console.log(`Added ${contactIds.length} contacts to list ${listId}`);
    } catch (error: any) {
      console.error('Error adding contacts to list:', error.message);
      throw error;
    }
  }
}
