import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { PingConfig, loadConfig } from './config/index.js';
import { createProvider } from './providers/index.js';
import { createTools } from './tools/index.js';
import { BaseProvider } from './types/provider.js';
import { PingTool } from './types/tool.js';
import { logger } from './utils/logger.js';
import { stateManager } from './utils/state.js';

export class PingServer {
  private server: Server;
  private provider: BaseProvider;
  private config: PingConfig;

  constructor() {
    this.config = loadConfig();
    this.provider = createProvider(this.config);
    this.server = new Server(
      {
        name: 'ping',
        version: '0.1.0',
        description: 'AIUpTo Ping - The missing interrupt layer between autonomous AI agents and human decision-makers'
      },
      {
        capabilities: {
          tools: {}
        }
      }
    );

    this.setupHandlers();
  }

  private setupHandlers(): void {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      const tools = createTools(this.provider);
      return {
        tools: tools.map(tool => ({
          name: tool.name,
          description: tool.description,
          inputSchema: {
            type: 'object',
            properties: {},
            additionalProperties: true
          }
        }))
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const tools = createTools(this.provider);
      const tool = tools.find(t => t.name === request.params.name);

      if (!tool) {
        throw new Error(`Unknown tool: ${request.params.name}`);
      }

      logger.info(`Executing tool: ${request.params.name}`);
      logger.debug('Tool arguments:', request.params.arguments);

      try {
        // Validate input using Zod schema
        const validatedInput = tool.inputSchema.parse(request.params.arguments);
        const result = await tool.handler(validatedInput);
        logger.debug('Tool result:', result);
        return result;
      } catch (error) {
        logger.error(`Tool execution failed: ${request.params.name}`, error as Error);
        throw error;
      }
    });
  }

  async start(): Promise<void> {
    try {
      logger.info('Starting Ping MCP server...');
      logger.info(`Configuration: Provider=${this.config.provider}, Port=${this.config.port}`);

      // Create transport and connect (don't initialize provider yet)
      const transport = new StdioServerTransport();
      await this.server.connect(transport);

      logger.info('Ping MCP server started successfully');
      logger.info(`Provider: ${this.provider.name} (will initialize on first use)`);
      logger.info('Available tools: notify_user, wait_for_response, ask_decision, end_conversation');
      logger.info('Server is ready to accept MCP requests');

    } catch (error) {
      logger.error('Failed to start Ping MCP server', error as Error);
      throw error;
    }
  }

  async stop(): Promise<void> {
    try {
      // Clean up state
      stateManager.cleanup();
      logger.info('Ping MCP server stopped');
    } catch (error) {
      logger.error('Error stopping Ping MCP server', error as Error);
    }
  }
}

// Handle process signals for graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Received SIGINT, shutting down gracefully...');
  stateManager.cleanup();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM, shutting down gracefully...');
  stateManager.cleanup();
  process.exit(0);
});