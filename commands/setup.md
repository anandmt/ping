# Setup Microsoft Teams

Configure Microsoft Teams credentials for AIUpTo Ping.

This command helps you set up the required environment variables for Teams integration.

## Usage

```
/aiupto-ping:setup
```

## Required Configuration

You need to set these environment variables:

```bash
PING_PROVIDER=teams
PING_TEAMS_TENANT_ID=your-tenant-id
PING_TEAMS_CLIENT_ID=your-client-id
PING_TEAMS_CLIENT_SECRET=your-client-secret
PING_TEAMS_USER_ID=your-user-id
PING_TEAMS_BOT_ID=your-bot-id
PING_TEAMS_BOT_PASSWORD=your-bot-password
```

## Prerequisites

1. **Microsoft 365 tenant** with admin access
2. **Azure App Registration** with Microsoft Graph permissions:
   - `Chat.ReadWrite`
   - `ChatMessage.Send`
   - `User.Read`

## Setup Steps

1. Go to Azure Portal → App Registrations
2. Create new registration or use existing
3. Note down the Client ID and Tenant ID
4. Create a client secret in "Certificates & secrets"
5. Add required Microsoft Graph permissions
6. Grant admin consent for the permissions
7. Set the environment variables in your Claude Code configuration

## Testing

After configuration, test with:

```json
{
  "tool": "notify_user",
  "arguments": {
    "message": "Test notification from AIUpTo Ping!",
    "userId": "your-email@company.com"
  }
}
```

## Troubleshooting

- Ensure all permissions are granted and admin consented
- Check that the tenant ID is correct
- Verify the user ID exists in your tenant
- Check logs for authentication errors