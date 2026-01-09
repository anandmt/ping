import { ConversationContext } from '../types/provider.js';

/**
 * Simple in-memory state management for conversations
 * In production, this could be replaced with Redis or a database
 */
class StateManager {
  private conversations = new Map<string, ConversationContext>();
  private pendingResponses = new Map<string, {
    resolve: (value: string) => void;
    reject: (error: Error) => void;
    timeout?: NodeJS.Timeout;
  }>();

  storeConversation(conversation: ConversationContext): void {
    this.conversations.set(conversation.id, conversation);
  }

  getConversation(id: string): ConversationContext | undefined {
    return this.conversations.get(id);
  }

  updateConversationActivity(id: string): void {
    const conversation = this.conversations.get(id);
    if (conversation) {
      conversation.lastActivity = new Date();
    }
  }

  removeConversation(id: string): void {
    this.conversations.delete(id);
    this.clearPendingResponse(id);
  }

  setPendingResponse(
    conversationId: string,
    resolve: (value: string) => void,
    reject: (error: Error) => void,
    timeoutMs?: number
  ): void {
    // Clear any existing pending response
    this.clearPendingResponse(conversationId);

    const pending: {
      resolve: (value: string) => void;
      reject: (error: Error) => void;
      timeout?: NodeJS.Timeout;
    } = { resolve, reject };

    if (timeoutMs && timeoutMs > 0) {
      pending.timeout = setTimeout(() => {
        this.clearPendingResponse(conversationId);
        reject(new Error(`Timeout waiting for response after ${timeoutMs}ms`));
      }, timeoutMs);
    }

    this.pendingResponses.set(conversationId, pending);
  }

  resolvePendingResponse(conversationId: string, response: string): boolean {
    const pending = this.pendingResponses.get(conversationId);
    if (pending) {
      if (pending.timeout) {
        clearTimeout(pending.timeout);
      }
      this.pendingResponses.delete(conversationId);
      pending.resolve(response);
      return true;
    }
    return false;
  }

  clearPendingResponse(conversationId: string): void {
    const pending = this.pendingResponses.get(conversationId);
    if (pending) {
      if (pending.timeout) {
        clearTimeout(pending.timeout);
      }
      this.pendingResponses.delete(conversationId);
    }
  }

  getAllConversations(): ConversationContext[] {
    return Array.from(this.conversations.values());
  }

  cleanup(): void {
    // Clear all timeouts
    for (const pending of this.pendingResponses.values()) {
      if (pending.timeout) {
        clearTimeout(pending.timeout);
      }
    }
    this.conversations.clear();
    this.pendingResponses.clear();
  }
}

export const stateManager = new StateManager();