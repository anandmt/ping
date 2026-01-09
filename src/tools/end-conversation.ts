import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { EndConversationInputSchema, type EndConversationInput } from '../types/mcp.js';
import { BaseProvider } from '../types/provider.js';
import { PingTool } from '../types/tool.js';
import { logger } from '../utils/logger.js';

export function createEndConversationTool(provider: BaseProvider): PingTool {
  return {
    name: 'end_conversation',
    description: 'End a conversation and clean up resources.',
    inputSchema: EndConversationInputSchema,
    handler: async (input: EndConversationInput) => {
      try {
        logger.debug('end_conversation called', input);

        // Ensure provider is initialized
        await provider.initialize();

        await provider.endConversation(input.conversationId);

        logger.info(`Conversation ${input.conversationId} ended successfully`);

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                conversationId: input.conversationId,
                message: 'Conversation ended successfully'
              })
            }
          ]
        } as CallToolResult;
      } catch (error) {
        logger.error('Error in end_conversation', error as Error);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: false,
                conversationId: input.conversationId,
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