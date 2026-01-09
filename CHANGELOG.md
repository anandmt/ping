# Changelog

All notable changes to AIUpTo Ping will be documented in this file.

## [0.1.0] - 2025-01-09

### Added
- Initial MVP implementation
- Microsoft Teams provider with full MCP integration
- Four core MCP tools: `notify_user`, `wait_for_response`, `ask_decision`, `end_conversation`
- Provider abstraction layer for future extensibility
- In-memory conversation state management
- Comprehensive error handling and logging
- TypeScript implementation with full type safety
- Environment-based configuration
- Adaptive Cards support for structured decisions
- Real-time message polling for responses
- Graceful conversation cleanup
- Detailed documentation and examples

### Claude Code Plugin Features
- Complete plugin structure with `.claude-plugin/plugin.json`
- Marketplace configuration with `.claude-plugin/marketplace.json`
- Five slash commands: `/aiupto-ping:notify`, `/aiupto-ping:ask-decision`, `/aiupto-ping:wait-response`, `/aiupto-ping:end-conversation`, `/aiupto-ping:setup`
- Automatic MCP server configuration via `.mcp.json`
- Plugin installation support: `/plugin install aiupto-ping`
- Lazy provider initialization for faster startup
- Plugin-specific documentation in `PLUGIN.md`

### Technical Details
- Built with TypeScript and Node.js
- Uses @modelcontextprotocol/sdk for MCP server implementation
- Microsoft Graph API integration via @azure/msal-node
- Zod schemas for input validation
- Axios for HTTP client with retry logic
- In-memory state management (no database required)

### Limitations
- Teams provider only (V1 scope)
- In-memory state (no persistence)
- Text-only interactions
- No UI or dashboard
- No analytics or metrics

## [Unreleased - V2 Roadmap]

### Planned Features
- Slack provider
- Discord provider
- Email provider
- Persistent conversation storage
- Analytics and metrics dashboard
- Voice/video call integration
- Scheduling and calendar integration
- Multi-tenant support
- REST API for direct integration
- Webhook support for external triggers