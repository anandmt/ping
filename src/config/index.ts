import { config } from 'dotenv';
import { TeamsConfig } from '../types/teams.js';
import { ConfigurationError } from '../utils/errors.js';

config();

export interface PingConfig {
  provider: string;
  port: number;
  logLevel: string;
  teams: TeamsConfig;
}

function validateRequiredEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new ConfigurationError(`Required environment variable ${key} is not set`);
  }
  return value;
}

function getTeamsConfig(): TeamsConfig {
  return {
    tenantId: validateRequiredEnv('PING_TEAMS_TENANT_ID'),
    clientId: validateRequiredEnv('PING_TEAMS_CLIENT_ID'),
    clientSecret: validateRequiredEnv('PING_TEAMS_CLIENT_SECRET'),
    userId: validateRequiredEnv('PING_TEAMS_USER_ID'),
    botId: validateRequiredEnv('PING_TEAMS_BOT_ID'),
    botPassword: validateRequiredEnv('PING_TEAMS_BOT_PASSWORD')
  };
}

export function loadConfig(): PingConfig {
  const provider = process.env.PING_PROVIDER || 'teams';

  if (provider !== 'teams') {
    throw new ConfigurationError(`Unsupported provider: ${provider}. Only 'teams' is supported in V1.`);
  }

  return {
    provider,
    port: parseInt(process.env.PING_PORT || '3333'),
    logLevel: process.env.PING_LOG_LEVEL || 'info',
    teams: getTeamsConfig()
  };
}