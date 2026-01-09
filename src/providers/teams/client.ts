import axios, { AxiosInstance } from 'axios';
import { TeamsAuth } from './auth.js';
import { TeamsMessage, TeamsConversation } from '../../types/teams.js';
import { logger } from '../../utils/logger.js';

export class TeamsClient {
  private auth: TeamsAuth;
  private httpClient: AxiosInstance;
  private baseUrl = 'https://graph.microsoft.com/v1.0';

  constructor(auth: TeamsAuth) {
    this.auth = auth;
    this.httpClient = axios.create({
      baseURL: this.baseUrl,
      timeout: 30000
    });

    // Add auth interceptor
    this.httpClient.interceptors.request.use(async (config) => {
      const token = await this.auth.getAccessToken();
      config.headers.Authorization = `Bearer ${token}`;
      return config;
    });

    // Add response interceptor for error handling
    this.httpClient.interceptors.response.use(
      (response) => response,
      (error) => {
        logger.error('Teams API error', error);
        if (error.response?.status === 401) {
          // Clear cached token on auth error
          this.auth.clearCache();
        }
        throw error;
      }
    );
  }

  /**
   * Create a new chat conversation with a user
   */
  async createChat(userId: string): Promise<TeamsConversation> {
    try {
      const response = await this.httpClient.post('/chats', {
        chatType: 'oneOnOne',
        members: [
          {
            '@odata.type': '#microsoft.graph.aadUserConversationMember',
            'user@odata.bind': `https://graph.microsoft.com/v1.0/users('${userId}')`
          }
        ]
      });

      logger.debug('Created Teams chat', { chatId: response.data.id, userId });

      return {
        id: response.data.id,
        tenantId: response.data.tenantId,
        members: response.data.members || []
      };
    } catch (error) {
      logger.error('Failed to create Teams chat', error as Error);
      throw new Error(`Failed to create Teams chat: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Send a message to a chat
   */
  async sendMessage(chatId: string, message: string): Promise<TeamsMessage> {
    try {
      const response = await this.httpClient.post(`/chats/${chatId}/messages`, {
        body: {
          content: message,
          contentType: 'text'
        }
      });

      logger.debug('Sent Teams message', { chatId, messageId: response.data.id });

      return {
        id: response.data.id,
        text: response.data.body?.content || message,
        from: {
          id: response.data.from?.user?.id || 'bot',
          name: response.data.from?.user?.displayName
        },
        timestamp: response.data.createdDateTime,
        conversationId: chatId
      };
    } catch (error) {
      logger.error('Failed to send Teams message', error as Error);
      throw new Error(`Failed to send Teams message: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get messages from a chat (for polling responses)
   */
  async getMessages(chatId: string, since?: Date): Promise<TeamsMessage[]> {
    try {
      let url = `/chats/${chatId}/messages?$top=50&$orderby=createdDateTime desc`;

      if (since) {
        const filter = `createdDateTime gt ${since.toISOString()}`;
        url += `&$filter=${encodeURIComponent(filter)}`;
      }

      const response = await this.httpClient.get(url);

      const messages: TeamsMessage[] = response.data.value.map((msg: any) => ({
        id: msg.id,
        text: msg.body?.content || '',
        from: {
          id: msg.from?.user?.id || 'unknown',
          name: msg.from?.user?.displayName
        },
        timestamp: msg.createdDateTime,
        conversationId: chatId
      }));

      logger.debug('Retrieved Teams messages', { chatId, count: messages.length });
      return messages;
    } catch (error) {
      logger.error('Failed to get Teams messages', error as Error);
      throw new Error(`Failed to get Teams messages: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Send a message with action buttons (for decisions)
   */
  async sendMessageWithActions(
    chatId: string,
    message: string,
    actions: Array<{ id: string; title: string; description?: string }>
  ): Promise<TeamsMessage> {
    try {
      // Create adaptive card with action buttons
      const adaptiveCard = {
        type: 'message',
        attachments: [
          {
            contentType: 'application/vnd.microsoft.card.adaptive',
            content: {
              type: 'AdaptiveCard',
              version: '1.3',
              body: [
                {
                  type: 'TextBlock',
                  text: message,
                  wrap: true
                }
              ],
              actions: actions.map(action => ({
                type: 'Action.Submit',
                title: action.title,
                data: {
                  action: 'decision',
                  optionId: action.id,
                  optionLabel: action.title
                }
              }))
            }
          }
        ]
      };

      const response = await this.httpClient.post(`/chats/${chatId}/messages`, adaptiveCard);

      logger.debug('Sent Teams message with actions', { chatId, messageId: response.data.id, actionCount: actions.length });

      return {
        id: response.data.id,
        text: message,
        from: {
          id: response.data.from?.user?.id || 'bot',
          name: response.data.from?.user?.displayName
        },
        timestamp: response.data.createdDateTime,
        conversationId: chatId
      };
    } catch (error) {
      logger.error('Failed to send Teams message with actions', error as Error);
      throw new Error(`Failed to send Teams message with actions: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}