import { Client } from '@hubspot/api-client';
import { HubSpotContact } from './types';
import { AgentConfig } from './config';

export class HubSpotClient {
  private client: Client;
  private config: AgentConfig;

  constructor(config: AgentConfig) {
    this.config = config;
    this.client = new Client({ accessToken: config.hubspot.accessToken });
  }

  /**
   * Fetch contacts from specific HubSpot lists
   */
  async fetchContactsFromLists(): Promise<HubSpotContact[]> {
    const allContacts: HubSpotContact[] = [];

    if (this.config.hubspot.listIds.length === 0) {
      console.log('No list IDs configured, fetching all contacts with filters...');
      return this.fetchAllContacts();
    }

    for (const listId of this.config.hubspot.listIds) {
      console.log(`Fetching contacts from list: ${listId}`);
      try {
        const contacts = await this.fetchContactsFromList(listId);
        allContacts.push(...contacts);
      } catch (error: any) {
        console.error(`Error fetching contacts from list ${listId}:`, error.message);
      }
    }

    return this.deduplicateContacts(allContacts);
  }

  /**
   * Fetch contacts from a single HubSpot list
   */
  private async fetchContactsFromList(listId: string): Promise<HubSpotContact[]> {
    const contacts: HubSpotContact[] = [];
    let after: string | undefined;

    do {
      try {
        const response = await this.client.crm.lists.membershipsApi.getPage(
          listId,
          after,
          undefined,
          100
        );

        // Fetch full contact details for each member
        if (response.results && response.results.length > 0) {
          const contactIds = response.results.map((member: any) => member.id);
          const batchContacts = await this.fetchContactsByIds(contactIds);
          contacts.push(...batchContacts);
        }

        after = response.paging?.next?.after;
      } catch (error: any) {
        console.error(`Error in pagination for list ${listId}:`, error.message);
        break;
      }
    } while (after);

    return contacts;
  }

  /**
   * Fetch contacts by their IDs
   */
  private async fetchContactsByIds(contactIds: string[]): Promise<HubSpotContact[]> {
    const contacts: HubSpotContact[] = [];

    // Process in batches of 100 (HubSpot API limit)
    for (let i = 0; i < contactIds.length; i += 100) {
      const batch = contactIds.slice(i, i + 100);

      try {
        const response = await this.client.crm.contacts.batchApi.read({
          properties: [
            'email',
            'firstname',
            'lastname',
            'company',
            'phone',
            'lifecyclestage',
            'hs_lead_status',
          ],
          inputs: batch.map(id => ({ id })),
        });

        if (response.results) {
          contacts.push(...(response.results as any[]));
        }
      } catch (error: any) {
        console.error('Error fetching contact batch:', error.message);
      }
    }

    return contacts;
  }

  /**
   * Fetch all contacts with filters applied
   */
  private async fetchAllContacts(): Promise<HubSpotContact[]> {
    const contacts: HubSpotContact[] = [];
    let after: string | undefined;

    do {
      try {
        const response = await this.client.crm.contacts.basicApi.getPage(
          100,
          after,
          [
            'email',
            'firstname',
            'lastname',
            'company',
            'phone',
            'lifecyclestage',
            'hs_lead_status',
          ]
        );

        if (response.results) {
          contacts.push(...(response.results as any[]));
        }

        after = response.paging?.next?.after;
      } catch (error: any) {
        console.error('Error fetching contacts:', error.message);
        break;
      }
    } while (after);

    return contacts;
  }

  /**
   * Apply filters to contacts based on configuration
   */
  filterContacts(contacts: HubSpotContact[]): HubSpotContact[] {
    return contacts.filter(contact => {
      // Filter by email (required)
      if (!contact.properties.email) {
        return false;
      }

      // Filter by lifecycle stage
      if (
        this.config.filters.lifecycleStages &&
        this.config.filters.lifecycleStages.length > 0
      ) {
        const stage = contact.properties.lifecyclestage?.toLowerCase();
        if (!stage || !this.config.filters.lifecycleStages.includes(stage)) {
          return false;
        }
      }

      // Filter by lead status
      if (
        this.config.filters.leadStatus &&
        this.config.filters.leadStatus.length > 0
      ) {
        const status = contact.properties.hs_lead_status?.toUpperCase();
        if (!status || !this.config.filters.leadStatus.includes(status)) {
          return false;
        }
      }

      return true;
    });
  }

  /**
   * Remove duplicate contacts based on email
   */
  private deduplicateContacts(contacts: HubSpotContact[]): HubSpotContact[] {
    const seen = new Set<string>();
    return contacts.filter(contact => {
      const email = contact.properties.email?.toLowerCase();
      if (!email || seen.has(email)) {
        return false;
      }
      seen.add(email);
      return true;
    });
  }
}
