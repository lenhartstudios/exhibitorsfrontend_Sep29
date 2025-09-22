import { generateEmail, normalizeContact } from './api';
import { enrichContact } from './enrichmentApi';
import { EmailGenerationParams, Contact, GenerateEmailApiResponse, EnrichContactApiResponse } from '../types';

export interface AuthenticatedApiService {
  generateEmail: (params: EmailGenerationParams) => Promise<GenerateEmailApiResponse>;
  enrichContact: (contact: Contact) => Promise<EnrichContactApiResponse>;
  normalizeContact: (contact: Contact) => Promise<Contact>;
}

export const authenticatedGenerateEmail = async (
  params: EmailGenerationParams,
  token: string | null,
): Promise<GenerateEmailApiResponse> => {
  console.log('Using token for email generation:', token ? 'Token present' : 'No token');
  return generateEmail(params, token || undefined);
};

export const authenticatedNormalizeContact = async (contact: Contact, token: string | null): Promise<Contact> => {
  console.log('Using token for contact normalization:', token ? 'Token present' : 'No token');
  return normalizeContact(contact, token || undefined);
};

export const authenticatedEnrichContact = async (
  contact: Contact,
  token: string | null,
): Promise<EnrichContactApiResponse> => {
  console.log('Using token for contact enrichment:', token ? 'Token present' : 'No token');
  return enrichContact(contact, token || undefined);
};

/**
 * Creates an authenticated API service instance that can be passed to store methods
 */
export const createAuthenticatedApiService = (getToken: () => Promise<string | null>): AuthenticatedApiService => {
  return {
    generateEmail: async (params: EmailGenerationParams) => {
      const token = await getToken();
      return authenticatedGenerateEmail(params, token);
    },
    enrichContact: async (contact: Contact) => {
      const token = await getToken();
      return authenticatedEnrichContact(contact, token);
    },
    normalizeContact: async (contact: Contact) => {
      const token = await getToken();
      return authenticatedNormalizeContact(contact, token);
    },
  };
};
