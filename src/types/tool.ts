import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { ZodSchema } from 'zod';

export interface PingTool {
  name: string;
  description: string;
  inputSchema: ZodSchema<any>;
  handler: (input: any) => Promise<CallToolResult>;
}