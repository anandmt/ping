export class PingError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'PingError';
  }
}

export class ProviderError extends PingError {
  constructor(message: string, public provider: string, code?: string) {
    super(`[${provider}] ${message}`, code);
    this.name = 'ProviderError';
  }
}

export class ConfigurationError extends PingError {
  constructor(message: string) {
    super(`Configuration error: ${message}`);
    this.name = 'ConfigurationError';
  }
}

export class ConversationError extends PingError {
  constructor(message: string, public conversationId: string) {
    super(`Conversation ${conversationId}: ${message}`);
    this.name = 'ConversationError';
  }
}

export class TimeoutError extends PingError {
  constructor(message: string, public timeoutMs: number) {
    super(`${message} (timeout: ${timeoutMs}ms)`);
    this.name = 'TimeoutError';
  }
}