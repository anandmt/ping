export interface TeamsConfig {
  tenantId: string;
  clientId: string;
  clientSecret: string;
  userId: string;
  botId: string;
  botPassword: string;
}

export interface TeamsMessage {
  id: string;
  text: string;
  from: {
    id: string;
    name?: string;
  };
  timestamp: string;
  conversationId: string;
}

export interface TeamsConversation {
  id: string;
  tenantId: string;
  members: Array<{
    id: string;
    name?: string;
  }>;
}

export interface TeamsAuthToken {
  accessToken: string;
  expiresAt: Date;
}