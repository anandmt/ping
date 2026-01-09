export interface ConversationContext {
  id: string;
  userId: string;
  provider: string;
  metadata: Record<string, any>;
  createdAt: Date;
  lastActivity: Date;
}

export interface MessageOptions {
  timeout?: number;
  retries?: number;
}

export interface DecisionOption {
  id: string;
  label: string;
  description?: string;
}

export interface DecisionRequest {
  question: string;
  options: DecisionOption[];
  timeout?: number;
}

export interface DecisionResponse {
  selectedOptionId: string;
  selectedOption: DecisionOption;
  timestamp: Date;
}

export abstract class BaseProvider {
  abstract readonly name: string;

  /**
   * Initialize the provider with configuration
   */
  abstract initialize(): Promise<void>;

  /**
   * Send a message to the user and return immediately
   */
  abstract sendMessage(
    conversationId: string,
    message: string,
    options?: MessageOptions
  ): Promise<void>;

  /**
   * Wait for a response from the user
   */
  abstract waitForReply(
    conversationId: string,
    timeoutMs?: number
  ): Promise<string>;

  /**
   * Ask the user to make a decision from predefined options
   */
  abstract askDecision(
    conversationId: string,
    request: DecisionRequest
  ): Promise<DecisionResponse>;

  /**
   * End a conversation and clean up resources
   */
  abstract endConversation(conversationId: string): Promise<void>;

  /**
   * Create a new conversation context
   */
  abstract createConversation(userId: string): Promise<ConversationContext>;
}