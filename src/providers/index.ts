import { BaseProvider } from '../types/provider.js';
import { PingConfig } from '../config/index.js';
import { TeamsProvider } from './teams/index.js';
import { logger } from '../utils/logger.js';

export function createProvider(config: PingConfig): BaseProvider {
  logger.info(`Creating provider: ${config.provider}`);

  switch (config.provider) {
    case 'teams':
      return new TeamsProvider(config.teams);

    default:
      throw new Error(`Unsupported provider: ${config.provider}. Only 'teams' is supported in V1.`);
  }
}