# Quick Setup Guide

## Step 1: Get HubSpot Access Token

1. Log in to your HubSpot account
2. Click the settings icon in the top navigation
3. Navigate to **Integrations** → **Private Apps**
4. Click **Create a private app**
5. Give it a name like "SendGrid Lead Sync"
6. Go to the **Scopes** tab
7. Enable these scopes:
   - `crm.lists.read` - Read lists
   - `crm.objects.contacts.read` - Read contacts
8. Click **Create app**
9. Copy the access token (starts with `pat-na1-...`)

## Step 2: Get SendGrid API Key

1. Log in to your SendGrid account
2. Go to **Settings** → **API Keys**
3. Click **Create API Key**
4. Choose **Full Access** or create a custom key with:
   - Marketing Campaigns: Full Access
5. Give it a name like "HubSpot Integration"
6. Click **Create & View**
7. Copy the API key (starts with `SG.`)

⚠️ **Important**: Save this key immediately - you won't be able to see it again!

## Step 3: Find Your HubSpot List IDs (Optional)

If you want to sync specific lists:

1. In HubSpot, go to **Contacts** → **Lists**
2. Click on a list you want to sync
3. Look at the URL: `https://app.hubspot.com/contacts/XXXXX/lists/123456`
4. The number after `/lists/` is your list ID (e.g., `123456`)
5. Repeat for any other lists you want to sync

## Step 4: Configure Environment Variables

1. Copy the example file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your credentials:
   ```env
   HUBSPOT_ACCESS_TOKEN=pat-na1-your-token-here
   SENDGRID_API_KEY=SG.your-key-here

   # Optional: Add specific list IDs (comma-separated)
   HUBSPOT_LIST_IDS=123456,789012

   # Optional: Filter by lifecycle stage
   LIFECYCLE_STAGES=lead,marketingqualifiedlead

   # Optional: Filter by lead status
   LEAD_STATUS=NEW,OPEN

   # Optional: Run every X minutes (0 = one-time only)
   SYNC_INTERVAL_MINUTES=0
   ```

## Step 5: Install and Run

```bash
# Install dependencies
npm install

# Run a test sync
npm run dev
```

## Common Use Cases

### Sync specific marketing qualified leads
```env
HUBSPOT_LIST_IDS=123456
LIFECYCLE_STAGES=marketingqualifiedlead
SYNC_INTERVAL_MINUTES=0
```

### Sync all new leads daily
```env
LIFECYCLE_STAGES=lead
LEAD_STATUS=NEW
SYNC_INTERVAL_MINUTES=1440
```

### Sync all contacts from multiple lists
```env
HUBSPOT_LIST_IDS=123,456,789
SYNC_INTERVAL_MINUTES=0
```

## Verify It Worked

1. Run the sync
2. Check the console output for success messages
3. Log in to SendGrid
4. Go to **Marketing** → **Contacts**
5. You should see your HubSpot contacts listed

## Troubleshooting

**No contacts synced?**
- Check that your HubSpot list IDs are correct
- Verify contacts exist in those lists
- Check filter criteria isn't too restrictive

**Authentication errors?**
- Verify API keys are copied correctly (no extra spaces)
- Check HubSpot private app has correct scopes
- Verify SendGrid API key has Marketing permissions

**Still having issues?**
Check the main README.md for detailed troubleshooting.
