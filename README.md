# AIUpTo Ping

> *When AI work is done — or stuck — it's up to you.*

AIUpTo Ping is the missing interrupt layer between autonomous AI agents and human decision-makers. It allows AI agents (starting with Claude Code via MCP) to interrupt, notify, and hand control to humans at the right moment using enterprise communication platforms.

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your Microsoft Teams credentials
   ```

3. **Build and run**
   ```bash
   npm run build
   npm start
   ```

4. **Install with Claude Code**

   **🎉 Recommended: Plugin Installation**
   ```bash
   # Install as Claude Code plugin (includes slash commands)
   /plugin install aiupto-ping@aiupto

   # Or from local directory
   /plugin install /path/to/ping
   ```

   **Alternative: MCP Server Installation**
   ```bash
   # Install as MCP server only (no slash commands)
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

   See [PLUGIN.md](PLUGIN.md) for detailed plugin installation and usage.

## Core Concepts

### The Problem
Modern AI agents can run long tasks and make partial decisions, but lack a clean, universal way to re-engage humans in real time. Current options like polling dashboards, email notifications, or custom bots are insufficient.

### The Solution
AIUpTo Ping provides a minimal, composable interrupt layer with four core operations:

- **notify_user** - Send messages and create conversations
- **wait_for_response** - Wait for user replies with timeout
- **ask_decision** - Present structured choices to users
- **end_conversation** - Clean up conversation resources

## Microsoft Teams Setup

### Prerequisites
- Microsoft 365 tenant with admin access
- Azure App Registration with Microsoft Graph permissions

### Required Permissions
Your Azure app needs these Microsoft Graph permissions:
- `Chat.ReadWrite`
- `ChatMessage.Send`
- `User.Read`

### Environment Configuration
```bash
PING_PROVIDER=teams
PING_TEAMS_TENANT_ID=your-tenant-id
PING_TEAMS_CLIENT_ID=your-client-id
PING_TEAMS_CLIENT_SECRET=your-client-secret
PING_TEAMS_USER_ID=your-user-id
PING_TEAMS_BOT_ID=your-bot-id
PING_TEAMS_BOT_PASSWORD=your-bot-password
PING_PORT=3333
PING_LOG_LEVEL=info
```

## Plugin Features

### Slash Commands (Plugin Mode Only)

When installed as a plugin, you get these helpful slash commands:

- `/aiupto-ping:notify` - Get help with sending notifications
- `/aiupto-ping:ask-decision` - Get help with structured decisions
- `/aiupto-ping:wait-response` - Get help with waiting for responses
- `/aiupto-ping:end-conversation` - Get help with ending conversations
- `/aiupto-ping:setup` - Microsoft Teams setup guide

## MCP Tools

### notify_user
Send a notification message to a user. Creates a new conversation if none exists.

```typescript
{
  "message": "Task completed successfully!",
  "conversationId": "optional-existing-conversation",
  "userId": "optional-user-id",
  "timeout": 30000
}
```

### wait_for_response
Wait for a response from the user in an existing conversation.

```typescript
{
  "conversationId": "conversation-id",
  "timeoutMs": 300000
}
```

### ask_decision
Ask the user to make a decision from predefined options.

```typescript
{
  "conversationId": "conversation-id",
  "question": "Which deployment environment?",
  "options": [
    {
      "id": "staging",
      "label": "Staging",
      "description": "Deploy to staging environment"
    },
    {
      "id": "production",
      "label": "Production",
      "description": "Deploy to production environment"
    }
  ],
  "timeout": 300000
}
```

### end_conversation
End a conversation and clean up resources.

```typescript
{
  "conversationId": "conversation-id"
}
```

## Architecture

```
Claude Code
    │
    ▼
Ping MCP Plugin (stdio)
    │
    ▼
Ping MCP Server (local)
    │
    ├── Provider Interface
    │       └── Teams Provider (V1)
    │
    ▼
Microsoft Teams
```

## Development

### Scripts
- `npm run build` - Build TypeScript
- `npm run dev` - Run in development mode
- `npm start` - Run built server
- `npm run clean` - Clean build artifacts

### Project Structure
```
src/
├── index.ts              # Entry point
├── server.ts             # MCP server implementation
├── config/               # Environment configuration
├── providers/            # Provider implementations
│   ├── base.ts          # Provider interface
│   ├── teams/           # Teams provider
│   └── index.ts         # Provider factory
├── tools/               # MCP tool implementations
├── types/               # TypeScript type definitions
└── utils/               # Utilities (logging, state)
```

## Limitations (V1)

This MVP intentionally excludes:
- ❌ Voice calls or video meetings
- ❌ Scheduling capabilities
- ❌ Analytics dashboards
- ❌ Multiple provider support (Teams only)
- ❌ Persistent storage (in-memory only)
- ❌ UI or web interface

## V2 Roadmap (Not Implemented)

Future versions may include:
- Slack provider
- Discord provider
- Email provider
- Persistent conversation storage
- Analytics and metrics
- Voice/video call integration
- Scheduling and calendar integration
- Multi-tenant support

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Claude Code Compatibility

✅ **Fully Compatible with Claude Code**

This MCP server is designed specifically for Claude Code and includes:

- **Stdio Transport**: Uses standard input/output for communication
- **Lazy Initialization**: Provider only initializes when tools are actually used
- **Proper MCP Protocol**: Full compliance with MCP 2024-11-05 specification
- **Error Handling**: Graceful error handling that doesn't crash Claude Code
- **Environment Variables**: Full support for Claude Code's environment variable system

### Verification

You can verify the server works by checking that all four tools are available:
- `notify_user` - Send notifications
- `wait_for_response` - Wait for user input
- `ask_decision` - Present structured choices
- `end_conversation` - Clean up resources

## Support

- GitHub Issues: [github.com/aiupto/ping/issues](https://github.com/aiupto/ping/issues)
- Documentation: [docs.aiupto.com/ping](https://docs.aiupto.com/ping)

---

**AIUpTo Ping is not a chatbot.** It is the missing interrupt layer between autonomous AI agents and human decision-makers.