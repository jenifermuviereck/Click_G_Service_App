/**
 * @file policiesApi.ts
 * @description Serviceperson Policies & DPDP Consent API for Click G Service App.
 *
 * Mapped to Swagger Person-App Policies endpoints:
 * https://cliickgserviceman.yetloapps.com/api/docs/person-app
 */

import apiClient, { ApiResponse } from './apiClient';
import { ENDPOINTS } from './endPoint';

export interface PersonPolicyItem {
  id?: string;
  policyId?: string;
  policyVersionId?: string;
  versionId?: string;
  slug: string;
  title: string;
  content?: string;
  body?: string;
  description?: string;
  url?: string;
  consentText?: string;
  version?: string | number;
}

export interface OnboardingPolicyConsentItem {
  slug?: string;
  policyId?: string;
  policyVersionId?: string;
  consentText: string;
  source?: string;
}

export interface AcceptPolicyPayload {
  policyVersionId?: string;
  acceptanceType?: 'INITIAL_ONBOARDING' | 'VERSION_UPDATE' | 'EXPLICIT_RECONSENT';
  consentText: string;
  source?: string;
}

/**
 * Lists all published Serviceperson policies (public, no auth required).
 */
export const getPolicies = async (): Promise<
  ApiResponse<{ items?: PersonPolicyItem[] } | PersonPolicyItem[]>
> => {
  return apiClient.get(ENDPOINTS.POLICIES.LIST, { skipAuth: true });
};

/**
 * Gets a single published Serviceperson policy by slug (public).
 */
export const getPolicyBySlug = async (
  slug: string,
): Promise<ApiResponse<PersonPolicyItem>> => {
  return apiClient.get<PersonPolicyItem>(ENDPOINTS.POLICIES.BY_SLUG(slug), {
    skipAuth: true,
  });
};

/**
 * Gets published policies requiring partner consent or re-consent (authenticated).
 */
export const getPendingConsentPolicies = async (): Promise<
  ApiResponse<{ items?: PersonPolicyItem[] } | PersonPolicyItem[]>
> => {
  return apiClient.get(ENDPOINTS.POLICIES.PENDING_CONSENT);
};

/**
 * Gets authenticated serviceperson consent history.
 */
export const getMyConsents = async (): Promise<ApiResponse> => {
  return apiClient.get(ENDPOINTS.POLICIES.MY_CONSENTS);
};

/**
 * Records DPDP consent acceptance for a Serviceperson policy version.
 */
export const acceptPolicy = async (
  slug: string,
  payload: AcceptPolicyPayload,
): Promise<ApiResponse> => {
  return apiClient.post(ENDPOINTS.POLICIES.ACCEPT(slug), {
    ...payload,
    source: payload.source || 'PERSON_APP_ANDROID',
  });
};

export default {
  getPolicies,
  getPolicyBySlug,
  getPendingConsentPolicies,
  getMyConsents,
  acceptPolicy,
};
