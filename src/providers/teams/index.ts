import { v4 as uuidv4 } from 'uuid';
import { BaseProvider, ConversationContext, MessageOptions, DecisionRequest, DecisionResponse } from '../../types/provider.js';
import { TeamsConfig } from '../../types/teams.js';
import { TeamsAuth } from './auth.js';
import { TeamsClient } from './client.js';
import { stateManager } from '../../utils/state.js';
import { logger } from '../../utils/logger.js';
import { ProviderError, ConversationError, TimeoutError } from '../../utils/errors.js';

export class TeamsProvider extends BaseProvider {
  readonly name = 'teams';
  private auth: TeamsAuth;
  private client: TeamsClient;
  private config: TeamsConfig;
  private initialized = false;

  constructor(config: TeamsConfig) {
    super();
    this.config = config;
    this.auth = new TeamsAuth(config);
    this.client = new TeamsClient(this.auth);
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      // Test authentication by getting a token
      await this.auth.getAccessToken();
      this.initialized = true;
      logger.info('Teams provider initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize Teams provider', error as Error);
      throw new Error(`Teams provider initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async createConversation(userId: string): Promise<ConversationContext> {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      const chat = await this.client.createChat(userId);

      const conversation: ConversationContext = {
        id: chat.id,
        userId,
        provider: this.name,
        metadata: {
          tenantId: chat.tenantId,
          members: chat.members
        },
        createdAt: new Date(),
        lastActivity: new Date()
      };

      stateManager.storeConversation(conversation);
      logger.info(`Created Teams conversation: ${conversation.id}`);

      return conversation;
    } catch (error) {
      logger.error('Failed to create Teams conversation', error as Error);
      throw new Error(`Failed to create Teams conversation: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async sendMessage(conversationId: string, message: string, options?: MessageOptions): Promise<void> {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      await this.client.sendMessage(conversationId, message);
      stateManager.updateConversationActivity(conversationId);
      logger.info(`Message sent to Teams conversation: ${conversationId}`);
    } catch (error) {
      logger.error('Failed to send Teams message', error as Error);
      throw new Error(`Failed to send Teams message: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async waitForReply(conversationId: string, timeoutMs: number = 300000): Promise<string> {
    if (!this.initialized) {
      await this.initialize();
    }

    return new Promise((resolve, reject) => {
      const startTime = new Date();

      // Set up pending response in state manager
      stateManager.setPendingResponse(conversationId, resolve, reject, timeoutMs);

      // Start polling for new messages
      const pollInterval = 2000; // Poll every 2 seconds
      const poll = async () => {
        try {
          const messages = await this.client.getMessages(conversationId, startTime);

          // Look for user messages (not from bot)
          const userMessages = messages.filter(msg =>
            msg.from.id !== 'bot' &&
            msg.from.id !== this.config.botId &&
            new Date(msg.timestamp) > startTime
          );

          if (userMessages.length > 0) {
            // Get the most recent user message
            const latestMessage = userMessages[0];
            stateManager.updateConversationActivity(conversationId);

            // Resolve the pending response
            if (stateManager.resolvePendingResponse(conversationId, latestMessage.text)) {
              return; // Successfully resolved
            }
          }

          // Continue polling if no response yet and not timed out
          const elapsed = Date.now() - startTime.getTime();
          if (elapsed < timeoutMs) {
            setTimeout(poll, pollInterval);
          }
        } catch (error) {
          logger.error('Error polling for Teams messages', error as Error);
          // Continue polling on error, but log it
          setTimeout(poll, pollInterval);
        }
      };

      // Start polling
      setTimeout(poll, pollInterval);
    });
  }

  async askDecision(conversationId: string, request: DecisionRequest): Promise<DecisionResponse> {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      // Send message with action buttons
      const actions = request.options.map(option => ({
        id: option.id,
        title: option.label,
        description: option.description
      }));

      await this.client.sendMessageWithActions(conversationId, request.question, actions);

      // Wait for user to click an action button or send a text response
      const timeoutMs = request.timeout || 300000;
      const startTime = new Date();

      return new Promise((resolve, reject) => {
        stateManager.setPendingResponse(
          conversationId,
          (response: string) => {
            // Try to parse as decision response first
            try {
              const data = JSON.parse(response);
              if (data.action === 'decision' && data.optionId) {
                const selectedOption = request.options.find(opt => opt.id === data.optionId);
                if (selectedOption) {
                  resolve({
                    selectedOptionId: data.optionId,
                    selectedOption,
                    timestamp: new Date()
                  });
                  return;
                }
              }
            } catch {
              // Not JSON, treat as text response
            }

            // Try to match text response to options
            const matchedOption = request.options.find(opt =>
              response.toLowerCase().includes(opt.label.toLowerCase()) ||
              response.toLowerCase().includes(opt.id.toLowerCase())
            );

            if (matchedOption) {
              resolve({
                selectedOptionId: matchedOption.id,
                selectedOption: matchedOption,
                timestamp: new Date()
              });
            } else {
              reject(new Error(`Response "${response}" does not match any available options`));
            }
          },
          reject,
          timeoutMs
        );

        // Start polling for responses
        const pollInterval = 2000;
        const poll = async () => {
          try {
            const messages = await this.client.getMessages(conversationId, startTime);

            // Look for user messages or action responses
            const userMessages = messages.filter(msg =>
              msg.from.id !== 'bot' &&
              msg.from.id !== this.config.botId &&
              new Date(msg.timestamp) > startTime
            );

            if (userMessages.length > 0) {
              const latestMessage = userMessages[0];
              stateManager.updateConversationActivity(conversationId);

              // Try to resolve as decision
              if (stateManager.resolvePendingResponse(conversationId, latestMessage.text)) {
                return;
              }
            }

            // Continue polling if not resolved and not timed out
            const elapsed = Date.now() - startTime.getTime();
            if (elapsed < timeoutMs) {
              setTimeout(poll, pollInterval);
            }
          } catch (error) {
            logger.error('Error polling for decision response', error as Error);
            setTimeout(poll, pollInterval);
          }
        };

        setTimeout(poll, pollInterval);
      });
    } catch (error) {
      logger.error('Failed to ask decision in Teams', error as Error);
      throw new Error(`Failed to ask decision in Teams: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async endConversation(conversationId: string): Promise<void> {
    try {
      // Send a farewell message
      await this.sendMessage(conversationId, '👋 This conversation has been ended. Thank you!');

      // Clean up state
      stateManager.removeConversation(conversationId);

      logger.info(`Teams conversation ended: ${conversationId}`);
    } catch (error) {
      // Still clean up state even if message sending fails
      stateManager.removeConversation(conversationId);
      logger.error('Error ending Teams conversation', error as Error);
      throw new Error(`Failed to end Teams conversation: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}