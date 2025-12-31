import { HubSpotClient } from './hubspot-client';
import { SendGridClient } from './sendgrid-client';
import { AgentConfig } from './config';
import { SyncResult } from './types';

export class HubSpotSendGridAgent {
  private hubspotClient: HubSpotClient;
  private sendgridClient: SendGridClient;
  private config: AgentConfig;

  constructor(config: AgentConfig) {
    this.config = config;
    this.hubspotClient = new HubSpotClient(config);
    this.sendgridClient = new SendGridClient(config);
  }

  /**
   * Main sync operation: fetch leads from HubSpot and send to SendGrid
   */
  async sync(): Promise<SyncResult> {
    console.log('=== Starting HubSpot to SendGrid Sync ===\n');

    try {
      // Step 1: Fetch contacts from HubSpot
      console.log('Step 1: Fetching contacts from HubSpot...');
      let contacts = await this.hubspotClient.fetchContactsFromLists();
      console.log(`Fetched ${contacts.length} contacts from HubSpot\n`);

      if (contacts.length === 0) {
        console.log('No contacts found. Exiting.');
        return {
          totalProcessed: 0,
          successfullySynced: 0,
          failed: 0,
          errors: [],
        };
      }

      // Step 2: Apply filters
      console.log('Step 2: Applying filters...');
      const beforeFilter = contacts.length;
      contacts = this.hubspotClient.filterContacts(contacts);
      console.log(
        `Filtered ${beforeFilter} contacts down to ${contacts.length} matching criteria\n`
      );

      if (contacts.length === 0) {
        console.log('No contacts match filter criteria. Exiting.');
        return {
          totalProcessed: beforeFilter,
          successfullySynced: 0,
          failed: 0,
          errors: [],
        };
      }

      // Step 3: Sync to SendGrid
      console.log('Step 3: Syncing contacts to SendGrid...');
      const result = await this.sendgridClient.syncContacts(contacts);

      // Step 4: Report results
      console.log('\n=== Sync Complete ===');
      console.log(`Total processed: ${contacts.length}`);
      console.log(`Successfully synced: ${result.successful}`);
      console.log(`Failed: ${result.failed.length}`);

      if (result.failed.length > 0) {
        console.log('\nFailed contacts:');
        result.failed.forEach(({ email, error }) => {
          console.log(`  - ${email}: ${error}`);
        });
      }

      return {
        totalProcessed: contacts.length,
        successfullySynced: result.successful,
        failed: result.failed.length,
        errors: result.failed,
      };
    } catch (error: any) {
      console.error('Error during sync:', error.message);
      throw error;
    }
  }

  /**
   * Run the agent continuously based on sync interval
   */
  async run(): Promise<void> {
    // Run initial sync
    await this.sync();

    // If sync interval is configured, run periodically
    if (this.config.syncIntervalMinutes > 0) {
      console.log(
        `\nScheduled to run every ${this.config.syncIntervalMinutes} minutes`
      );

      setInterval(
        async () => {
          console.log('\n--- Running scheduled sync ---');
          await this.sync();
        },
        this.config.syncIntervalMinutes * 60 * 1000
      );
    } else {
      console.log('\nOne-time sync completed. Exiting.');
      process.exit(0);
    }
  }
}
