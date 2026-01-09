import { BaseProvider } from '../types/provider.js';
import { PingTool } from '../types/tool.js';
import { createNotifyUserTool } from './notify-user.js';
import { createWaitForResponseTool } from './wait-for-response.js';
import { createAskDecisionTool } from './ask-decision.js';
import { createEndConversationTool } from './end-conversation.js';

export function createTools(provider: BaseProvider): PingTool[] {
  return [
    createNotifyUserTool(provider),
    createWaitForResponseTool(provider),
    createAskDecisionTool(provider),
    createEndConversationTool(provider)
  ];
}