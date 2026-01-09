import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { NotifyUserInputSchema, type NotifyUserInput } from '../types/mcp.js';
import { BaseProvider } from '../types/provider.js';
import { PingTool } from '../types/tool.js';
import { logger } from '../utils/logger.js';
import { loadConfig } from '../config/index.js';

export function createNotifyUserTool(provider: BaseProvider): PingTool {
  return {
    name: 'notify_user',
    description: 'Send a notification message to a user. Creates a new conversation if conversationId is not provided.',
    inputSchema: NotifyUserInputSchema,
    handler: async (input: NotifyUserInput) => {
      try {
        logger.debug('notify_user called', input);

        // Ensure provider is initialized
        await provider.initialize();

        let conversationId = input.conversationId;

        // Create new conversation if none provided
        if (!conversationId) {
          const config = loadConfig();
          const userId = input.userId || config.teams.userId;
          const conversation = await provider.createConversation(userId);
          conversationId = conversation.id;
          logger.info(`Created new conversation: ${conversationId}`);
        }

        // Send the message
        await provider.sendMessage(
          conversationId,
          input.message,
          { timeout: input.timeout }
        );

        logger.info(`Message sent to conversation ${conversationId}`);

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                conversationId,
                message: 'Message sent successfully'
              })
            }
          ]
        } as CallToolResult;
      } catch (error) {
        logger.error('Error in notify_user', error as Error);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
              })
            }
          ],
          isError: true
        } as CallToolResult;
      }
    }
  };
}