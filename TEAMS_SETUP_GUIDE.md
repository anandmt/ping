# Microsoft Teams Setup Guide

This guide walks you through obtaining all the configuration values needed for AIUpTo Ping to work with Microsoft Teams.

## Prerequisites

- Microsoft 365 tenant with admin access
- Azure subscription (can be free tier)
- Admin permissions to create Azure App Registrations
- Access to Microsoft Teams

## Step-by-Step Configuration

### Step 1: Create Azure App Registration

1. **Go to Azure Portal**
   - Navigate to [https://portal.azure.com](https://portal.azure.com)
   - Sign in with your admin account

2. **Create App Registration**
   - Go to "Azure Active Directory" → "App registrations"
   - Click "New registration"
   - Fill in the details:
     - **Name**: `AIUpTo Ping Bot`
     - **Supported account types**: `Accounts in this organizational directory only`
     - **Redirect URI**: Leave blank for now
   - Click "Register"

3. **Note Down Values**
   - After creation, you'll see the app overview page
   - **Copy and save these values:**
     - `Application (client) ID` → This is your **PING_TEAMS_CLIENT_ID**
     - `Directory (tenant) ID` → This is your **PING_TEAMS_TENANT_ID**

### Step 2: Create Client Secret

1. **Generate Client Secret**
   - In your app registration, go to "Certificates & secrets"
   - Click "New client secret"
   - Add description: `AIUpTo Ping Secret`
   - Set expiration: `24 months` (recommended)
   - Click "Add"

2. **Save the Secret**
   - **IMPORTANT**: Copy the secret **Value** immediately (not the ID)
   - This is your **PING_TEAMS_CLIENT_SECRET**
   - ⚠️ **You cannot retrieve this value again after leaving the page**

### Step 3: Configure API Permissions

1. **Add Microsoft Graph Permissions**
   - Go to "API permissions" in your app registration
   - Click "Add a permission"
   - Select "Microsoft Graph"
   - Choose "Application permissions" (not Delegated)

2. **Add Required Permissions**
   - Search for and add these permissions:
     - `Chat.ReadWrite` - Read and write to chats
     - `ChatMessage.Send` - Send chat messages
     - `User.Read.All` - Read user profiles
   - Click "Add permissions"

3. **Grant Admin Consent**
   - Click "Grant admin consent for [Your Organization]"
   - Click "Yes" to confirm
   - Verify all permissions show "Granted for [Your Organization]"

### Step 4: Get User ID

1. **Find Your User ID**
   - Go to "Azure Active Directory" → "Users"
   - Search for your username or the user who will receive notifications
   - Click on the user
   - Copy the **Object ID** → This is your **PING_TEAMS_USER_ID**

   **Alternative method using Microsoft Graph Explorer:**
   - Go to [https://developer.microsoft.com/en-us/graph/graph-explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)
   - Sign in and run: `GET https://graph.microsoft.com/v1.0/me`
   - Copy the `id` field → This is your **PING_TEAMS_USER_ID**

### Step 5: Create Bot Registration (Optional but Recommended)

1. **Go to Bot Framework**
   - Navigate to [https://dev.botframework.com/](https://dev.botframework.com/)
   - Sign in with the same account

2. **Create New Bot**
   - Click "Create a Bot"
   - Choose "Register an existing bot built using Bot Framework SDK v4"
   - Fill in:
     - **Bot name**: `AIUpTo Ping Bot`
     - **Bot handle**: `aiupto-ping-bot` (must be unique)
     - **Messaging endpoint**: Leave blank for now
     - **Microsoft App ID**: Use the same Client ID from Step 1
   - Click "Register"

3. **Get Bot Information**
   - After creation, note:
     - **Bot ID** → This is your **PING_TEAMS_BOT_ID** (same as Client ID)
     - Go to "Settings" → "Manage" → "Certificates & secrets"
     - The client secret you created → This is your **PING_TEAMS_BOT_PASSWORD** (same as client secret)

### Step 6: Configure Environment Variables

Create your `.env` file with all the values:

```bash
# Provider Configuration
PING_PROVIDER=teams

# Microsoft Teams Configuration
PING_TEAMS_TENANT_ID=your-tenant-id-from-step-1
PING_TEAMS_CLIENT_ID=your-client-id-from-step-1
PING_TEAMS_CLIENT_SECRET=your-client-secret-from-step-2
PING_TEAMS_USER_ID=your-user-id-from-step-4
PING_TEAMS_BOT_ID=your-client-id-from-step-1
PING_TEAMS_BOT_PASSWORD=your-client-secret-from-step-2

# Server Configuration
PING_PORT=3333
PING_LOG_LEVEL=info
```

## Configuration Values Summary

| Environment Variable | Where to Find | Example Format |
|---------------------|---------------|----------------|
| `PING_TEAMS_TENANT_ID` | Azure App Registration → Overview → Directory (tenant) ID | `12345678-1234-1234-1234-123456789012` |
| `PING_TEAMS_CLIENT_ID` | Azure App Registration → Overview → Application (client) ID | `87654321-4321-4321-4321-210987654321` |
| `PING_TEAMS_CLIENT_SECRET` | Azure App Registration → Certificates & secrets → Client secret Value | `abcdef123456789~ABCDEFghijklmnop` |
| `PING_TEAMS_USER_ID` | Azure AD → Users → [User] → Object ID | `11111111-2222-3333-4444-555555555555` |
| `PING_TEAMS_BOT_ID` | Same as CLIENT_ID | `87654321-4321-4321-4321-210987654321` |
| `PING_TEAMS_BOT_PASSWORD` | Same as CLIENT_SECRET | `abcdef123456789~ABCDEFghijklmnop` |

## Testing Your Configuration

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Test with a simple notification**
   ```bash
   # Start the server
   npm start

   # In another terminal, test the MCP tool
   # (This requires Claude Code or MCP client)
   ```

3. **Verify in Teams**
   - Check that you receive a test message in Microsoft Teams
   - The message should appear as a chat from the bot

## Troubleshooting

### Common Issues

**Error: "AADSTS700016: Application with identifier 'xxx' was not found"**
- Check that `PING_TEAMS_CLIENT_ID` is correct
- Ensure the app registration exists in the correct tenant

**Error: "AADSTS7000215: Invalid client secret is provided"**
- Check that `PING_TEAMS_CLIENT_SECRET` is correct
- Ensure the secret hasn't expired
- Create a new secret if needed

**Error: "Insufficient privileges to complete the operation"**
- Verify all API permissions are granted
- Ensure admin consent was provided
- Check that you're using Application permissions, not Delegated

**Error: "User not found"**
- Verify `PING_TEAMS_USER_ID` is correct
- Ensure the user exists in the same tenant
- Check that the user has a Teams license

### Verification Checklist

- [ ] App registration created with correct name
- [ ] Client ID and Tenant ID copied correctly
- [ ] Client secret created and copied (not expired)
- [ ] All three API permissions added and admin consented
- [ ] User ID found and copied correctly
- [ ] Environment variables set in `.env` file
- [ ] Project builds without errors
- [ ] Test notification received in Teams

## Security Notes

- **Never commit `.env` file to version control**
- **Store secrets securely** (use Azure Key Vault in production)
- **Rotate client secrets regularly** (every 12-24 months)
- **Use least privilege** - only grant required permissions
- **Monitor app usage** through Azure AD logs

## Next Steps

After configuration:

1. Test the plugin with Claude Code: `/plugin install /path/to/ping`
2. Try the slash commands: `/aiupto-ping:setup`
3. Test MCP tools with real workflows
4. Set up monitoring and logging for production use

## Support

If you encounter issues:

1. Check the troubleshooting section above
2. Verify all steps were followed correctly
3. Check Azure AD logs for authentication errors
4. Review the project logs for detailed error messages
5. Open an issue on GitHub with error details and configuration (without secrets)

---

**Remember**: Keep your client secret secure and never share it publicly!