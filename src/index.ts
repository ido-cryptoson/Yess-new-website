import { loadConfig } from './config';
import { HubSpotSendGridAgent } from './agent';

async function main() {
  try {
    console.log('HubSpot to SendGrid Lead Sync Agent\n');

    // Load configuration
    const config = loadConfig();

    // Display configuration (without sensitive data)
    console.log('Configuration:');
    console.log(`  HubSpot Lists: ${config.hubspot.listIds.join(', ') || 'All contacts'}`);
    console.log(`  Lifecycle Stages Filter: ${config.filters.lifecycleStages?.join(', ') || 'None'}`);
    console.log(`  Lead Status Filter: ${config.filters.leadStatus?.join(', ') || 'None'}`);
    console.log(`  Sync Interval: ${config.syncIntervalMinutes > 0 ? `${config.syncIntervalMinutes} minutes` : 'One-time'}\n`);

    // Initialize and run agent
    const agent = new HubSpotSendGridAgent(config);
    await agent.run();
  } catch (error: any) {
    console.error('Fatal error:', error.message);
    process.exit(1);
  }
}

main();
