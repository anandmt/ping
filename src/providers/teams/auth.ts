import { ConfidentialClientApplication, ClientCredentialRequest } from '@azure/msal-node';
import { TeamsConfig, TeamsAuthToken } from '../../types/teams.js';
import { logger } from '../../utils/logger.js';

export class TeamsAuth {
  private msalClient: ConfidentialClientApplication;
  private config: TeamsConfig;
  private cachedToken: TeamsAuthToken | null = null;

  constructor(config: TeamsConfig) {
    this.config = config;
    this.msalClient = new ConfidentialClientApplication({
      auth: {
        clientId: config.clientId,
        clientSecret: config.clientSecret,
        authority: `https://login.microsoftonline.com/${config.tenantId}`
      }
    });
  }

  async getAccessToken(): Promise<string> {
    // Return cached token if still valid
    if (this.cachedToken && this.cachedToken.expiresAt > new Date()) {
      return this.cachedToken.accessToken;
    }

    try {
      const clientCredentialRequest: ClientCredentialRequest = {
        scopes: ['https://graph.microsoft.com/.default']
      };

      const response = await this.msalClient.acquireTokenByClientCredential(clientCredentialRequest);

      if (!response || !response.accessToken) {
        throw new Error('Failed to acquire access token');
      }

      // Cache the token
      this.cachedToken = {
        accessToken: response.accessToken,
        expiresAt: response.expiresOn || new Date(Date.now() + 3600000) // 1 hour fallback
      };

      logger.debug('Successfully acquired Teams access token');
      return response.accessToken;
    } catch (error) {
      logger.error('Failed to acquire Teams access token', error as Error);
      throw new Error(`Teams authentication failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  clearCache(): void {
    this.cachedToken = null;
  }
}