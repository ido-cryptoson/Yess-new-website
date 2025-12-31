# HubSpot to SendGrid Lead Sync Agent

An automated agent that synchronizes specific leads from HubSpot CRM to SendGrid email marketing platform.

## Features

- ✅ Fetch contacts from specific HubSpot lists or all contacts
- ✅ Filter contacts by lifecycle stage and lead status
- ✅ Automatic deduplication of contacts
- ✅ Batch processing for efficient API usage
- ✅ Support for one-time sync or continuous scheduled syncing
- ✅ Detailed logging and error reporting
- ✅ Preserves custom fields from HubSpot

## Prerequisites

- Node.js 18+ or TypeScript runtime
- HubSpot account with API access
- SendGrid account with API access

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd hubspot-sendgrid-agent
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Configure your `.env` file with your API credentials:

```env
# HubSpot Configuration
HUBSPOT_ACCESS_TOKEN=your_hubspot_access_token_here

# SendGrid Configuration
SENDGRID_API_KEY=your_sendgrid_api_key_here

# Agent Configuration (optional)
HUBSPOT_LIST_IDS=123,456,789
LIFECYCLE_STAGES=lead,marketingqualifiedlead
LEAD_STATUS=NEW,OPEN
SYNC_INTERVAL_MINUTES=0
```

## Configuration

### HubSpot Setup

1. Go to HubSpot Settings → Integrations → Private Apps
2. Create a new private app
3. Grant the following scopes:
   - `crm.lists.read`
   - `crm.objects.contacts.read`
4. Copy the access token to your `.env` file

### SendGrid Setup

1. Go to SendGrid Settings → API Keys
2. Create a new API key with "Full Access" or at minimum:
   - Marketing Campaigns: Full Access
3. Copy the API key to your `.env` file

### Environment Variables

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `HUBSPOT_ACCESS_TOKEN` | Yes | HubSpot private app access token | `pat-na1-xxx...` |
| `SENDGRID_API_KEY` | Yes | SendGrid API key | `SG.xxx...` |
| `HUBSPOT_LIST_IDS` | No | Comma-separated HubSpot list IDs to sync. Leave empty to sync all contacts. | `123,456,789` |
| `LIFECYCLE_STAGES` | No | Filter by lifecycle stage (comma-separated) | `lead,marketingqualifiedlead,salesqualifiedlead` |
| `LEAD_STATUS` | No | Filter by lead status (comma-separated) | `NEW,OPEN,IN_PROGRESS` |
| `SYNC_INTERVAL_MINUTES` | No | How often to run sync (0 = one-time) | `60` |

## Usage

### Build the project

```bash
npm run build
```

### Run one-time sync

```bash
npm start
```

### Run in development mode

```bash
npm run dev
```

### Run continuous sync

Set `SYNC_INTERVAL_MINUTES` in your `.env` file to a value greater than 0, then:

```bash
npm start
```

## How It Works

1. **Fetch Contacts**: The agent fetches contacts from specified HubSpot lists (or all contacts if no lists are specified)

2. **Apply Filters**: Contacts are filtered based on:
   - Must have a valid email address
   - Lifecycle stage (if specified in config)
   - Lead status (if specified in config)

3. **Deduplicate**: Removes duplicate contacts based on email address

4. **Sync to SendGrid**: Uploads contacts to SendGrid in batches of 1000 using the Marketing Campaigns API

5. **Report**: Displays summary of sync results including successes and failures

## Data Mapping

The following fields are mapped from HubSpot to SendGrid:

| HubSpot Property | SendGrid Field | Notes |
|------------------|----------------|-------|
| `email` | `email` | Required |
| `firstname` | `first_name` | Optional |
| `lastname` | `last_name` | Optional |
| `company` | `company` | Optional |
| `phone` | `phone_number` | Optional |
| `id` | Custom field: `hubspot_id` | For reference |
| `lifecyclestage` | Custom field: `lifecycle_stage` | For segmentation |
| `hs_lead_status` | Custom field: `lead_status` | For segmentation |

## Example Output

```
HubSpot to SendGrid Lead Sync Agent

Configuration:
  HubSpot Lists: 123, 456
  Lifecycle Stages Filter: lead, marketingqualifiedlead
  Lead Status Filter: NEW, OPEN
  Sync Interval: One-time

=== Starting HubSpot to SendGrid Sync ===

Step 1: Fetching contacts from HubSpot...
Fetching contacts from list: 123
Fetching contacts from list: 456
Fetched 1,543 contacts from HubSpot

Step 2: Applying filters...
Filtered 1,543 contacts down to 987 matching criteria

Step 3: Syncing contacts to SendGrid...
Successfully uploaded batch 1 (987 contacts)

=== Sync Complete ===
Total processed: 987
Successfully synced: 987
Failed: 0

One-time sync completed. Exiting.
```

## Error Handling

- Invalid or missing API credentials will cause the agent to exit with an error
- Network errors during API calls are logged but don't stop the entire sync
- Failed contact uploads are tracked and reported at the end
- Batch processing ensures one failed batch doesn't affect others

## Troubleshooting

### "HUBSPOT_ACCESS_TOKEN is required"
Make sure you've created a `.env` file and added your HubSpot access token.

### "SendGrid API error: 401"
Your SendGrid API key is invalid or doesn't have the required permissions.

### "No contacts found"
- Check that your HubSpot list IDs are correct
- Verify that the lists contain contacts
- If not using list IDs, check that you have contacts in your HubSpot account

### Contacts not appearing in SendGrid
- Check the SendGrid Marketing → Contacts section
- It may take a few minutes for contacts to appear
- Check the sync output for any failed contacts

## Development

### Project Structure

```
.
├── src/
│   ├── agent.ts              # Main agent orchestration logic
│   ├── config.ts             # Configuration loader
│   ├── hubspot-client.ts     # HubSpot API client
│   ├── sendgrid-client.ts    # SendGrid API client
│   ├── types.ts              # TypeScript type definitions
│   └── index.ts              # Entry point
├── .env.example              # Example environment variables
├── package.json              # Dependencies and scripts
├── tsconfig.json             # TypeScript configuration
└── README.md                 # This file
```

### Adding Custom Fields

To sync additional HubSpot properties to SendGrid:

1. Update the `fetchContactsByIds()` method in `src/hubspot-client.ts` to include the property
2. Update the `convertContact()` method in `src/sendgrid-client.ts` to map the field

## License

MIT

## Support

For issues or questions, please open an issue on the repository.
