import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { WaitForResponseInputSchema, type WaitForResponseInput } from '../types/mcp.js';
import { BaseProvider } from '../types/provider.js';
import { PingTool } from '../types/tool.js';
import { logger } from '../utils/logger.js';

export function createWaitForResponseTool(provider: BaseProvider): PingTool {
  return {
    name: 'wait_for_response',
    description: 'Wait for a response from the user in an existing conversation.',
    inputSchema: WaitForResponseInputSchema,
    handler: async (input: WaitForResponseInput) => {
      try {
        logger.debug('wait_for_response called', input);

        // Ensure provider is initialized
        await provider.initialize();

        const timeoutMs = input.timeoutMs || 300000; // 5 minutes default
        const response = await provider.waitForReply(input.conversationId, timeoutMs);

        logger.info(`Received response in conversation ${input.conversationId}`);

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                conversationId: input.conversationId,
                response,
                timestamp: new Date().toISOString()
              })
            }
          ]
        } as CallToolResult;
      } catch (error) {
        logger.error('Error in wait_for_response', error as Error);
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