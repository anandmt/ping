import { z } from 'zod';

// MCP Tool Input Schemas
export const NotifyUserInputSchema = z.object({
  message: z.string().describe('The message to send to the user'),
  conversationId: z.string().optional().describe('Existing conversation ID, if any'),
  userId: z.string().optional().describe('User ID to notify (uses default if not provided)'),
  timeout: z.number().optional().describe('Timeout in milliseconds')
});

export const WaitForResponseInputSchema = z.object({
  conversationId: z.string().describe('The conversation ID to wait for response from'),
  timeoutMs: z.number().optional().describe('Timeout in milliseconds (default: 300000)')
});

export const AskDecisionInputSchema = z.object({
  conversationId: z.string().describe('The conversation ID'),
  question: z.string().describe('The question to ask'),
  options: z.array(z.object({
    id: z.string(),
    label: z.string(),
    description: z.string().optional()
  })).describe('Available options for the user to choose from'),
  timeout: z.number().optional().describe('Timeout in milliseconds')
});

export const EndConversationInputSchema = z.object({
  conversationId: z.string().describe('The conversation ID to end')
});

// MCP Tool Response Types
export type NotifyUserInput = z.infer<typeof NotifyUserInputSchema>;
export type WaitForResponseInput = z.infer<typeof WaitForResponseInputSchema>;
export type AskDecisionInput = z.infer<typeof AskDecisionInputSchema>;
export type EndConversationInput = z.infer<typeof EndConversationInputSchema>;