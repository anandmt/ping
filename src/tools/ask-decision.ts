import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { AskDecisionInputSchema, type AskDecisionInput } from '../types/mcp.js';
import { BaseProvider } from '../types/provider.js';
import { PingTool } from '../types/tool.js';
import { logger } from '../utils/logger.js';

export function createAskDecisionTool(provider: BaseProvider): PingTool {
  return {
    name: 'ask_decision',
    description: 'Ask the user to make a decision from predefined options.',
    inputSchema: AskDecisionInputSchema,
    handler: async (input: AskDecisionInput) => {
      try {
        logger.debug('ask_decision called', input);

        // Ensure provider is initialized
        await provider.initialize();

        const decisionRequest = {
          question: input.question,
          options: input.options,
          timeout: input.timeout
        };

        const response = await provider.askDecision(input.conversationId, decisionRequest);

        logger.info(`Decision received in conversation ${input.conversationId}: ${response.selectedOptionId}`);

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                conversationId: input.conversationId,
                selectedOptionId: response.selectedOptionId,
                selectedOption: response.selectedOption,
                timestamp: response.timestamp.toISOString()
              })
            }
          ]
        } as CallToolResult;
      } catch (error) {
        logger.error('Error in ask_decision', error as Error);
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