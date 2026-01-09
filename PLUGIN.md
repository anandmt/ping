# AIUpTo Ping - Claude Code Plugin

This document covers the Claude Code plugin-specific features and installation.

## Plugin Structure

```
ping/
├── .claude-plugin/
│   ├── plugin.json          # Plugin manifest
│   └── marketplace.json     # Marketplace configuration
├── .mcp.json               # MCP server configuration
├── commands/               # Slash commands
│   ├── notify.md
│   ├── ask-decision.md
│   ├── wait-response.md
│   ├── end-conversation.md
│   └── setup.md
├── src/                    # MCP server source code
└── dist/                   # Built MCP server
```

## Installation Methods

### Method 1: Direct Plugin Installation

```bash
# Install from GitHub
/plugin install aiupto-ping@aiupto

# Or install from local directory
/plugin install /path/to/ping
```

### Method 2: Marketplace Installation

```bash
# Add the AIUpTo marketplace
/plugin marketplace add aiupto/ping

# Install the plugin
/plugin install aiupto-ping@aiupto-marketplace
```

### Method 3: Manual MCP Installation (Fallback)

```bash
# Add as MCP server directly
claude mcp add --transport stdio \
  --env PING_PROVIDER=teams \
  --env PING_TEAMS_TENANT_ID=your-tenant-id \
  --env PING_TEAMS_CLIENT_ID=your-client-id \
  --env PING_TEAMS_CLIENT_SECRET=your-client-secret \
  --env PING_TEAMS_USER_ID=your-user-id \
  --env PING_TEAMS_BOT_ID=your-bot-id \
  --env PING_TEAMS_BOT_PASSWORD=your-bot-password \
  ping-server -- node dist/index.js
```

## Plugin Features

### Slash Commands

Once installed, these slash commands become available:

- `/aiupto-ping:notify` - Send notifications to users
- `/aiupto-ping:ask-decision` - Present structured choices
- `/aiupto-ping:wait-response` - Wait for user input
- `/aiupto-ping:end-conversation` - Clean up conversations
- `/aiupto-ping:setup` - Configuration help

### MCP Tools

The plugin provides these MCP tools for programmatic use:

- `notify_user` - Send messages and create conversations
- `wait_for_response` - Wait for user replies with timeout
- `ask_decision` - Present structured choices to users
- `end_conversation` - Clean up conversation resources

## Configuration

### Environment Variables

Set these in your Claude Code environment or plugin configuration:

```bash
PING_PROVIDER=teams
PING_TEAMS_TENANT_ID=your-tenant-id
PING_TEAMS_CLIENT_ID=your-client-id
PING_TEAMS_CLIENT_SECRET=your-client-secret
PING_TEAMS_USER_ID=your-user-id
PING_TEAMS_BOT_ID=your-bot-id
PING_TEAMS_BOT_PASSWORD=your-bot-password
PING_LOG_LEVEL=info
```

### Plugin-specific Configuration

The plugin automatically configures the MCP server through `.mcp.json`. No additional setup needed beyond environment variables.

## Usage Examples

### Basic Notification

```bash
# Use slash command for guidance
/aiupto-ping:notify

# Then use MCP tool
notify_user({
  "message": "Deployment completed successfully!",
  "userId": "devops@company.com"
})
```

### Decision Workflow

```bash
# Get help with the command
/aiupto-ping:ask-decision

# Use the MCP tool
ask_decision({
  "conversationId": "conv-123",
  "question": "Should we proceed with the deployment?",
  "options": [
    {"id": "yes", "label": "Proceed", "description": "Continue with deployment"},
    {"id": "no", "label": "Stop", "description": "Cancel deployment"}
  ]
})
```

## Plugin vs MCP Server

| Feature | Plugin Mode | MCP Server Mode |
|---------|-------------|-----------------|
| Installation | `/plugin install` | `claude mcp add` |
| Slash Commands | ✅ Available | ❌ Not available |
| MCP Tools | ✅ Available | ✅ Available |
| Auto-updates | ✅ Yes | ❌ Manual |
| Marketplace | ✅ Yes | ❌ No |
| Configuration | Plugin settings | Environment vars |

## Troubleshooting

### Plugin Not Loading

1. Check plugin is installed: `/plugin list`
2. Verify environment variables are set
3. Check logs for errors
4. Try reinstalling: `/plugin uninstall aiupto-ping && /plugin install aiupto-ping`

### MCP Tools Not Working

1. Verify Microsoft Teams credentials
2. Check Azure app permissions
3. Test with `/aiupto-ping:setup` command
4. Check MCP server logs

### Slash Commands Missing

1. Ensure plugin is properly installed (not just MCP server)
2. Restart Claude Code
3. Check plugin manifest is valid
4. Verify commands directory structure

## Development

To modify the plugin:

1. Edit source files
2. Run `npm run build`
3. Test with `/plugin reload aiupto-ping`
4. Submit PR to update marketplace

## Support

- Plugin Issues: [GitHub Issues](https://github.com/aiupto/ping/issues)
- Claude Code Plugin Docs: [Plugin Documentation](https://code.claude.com/docs/en/plugins)
- Microsoft Teams Setup: Use `/aiupto-ping:setup` command