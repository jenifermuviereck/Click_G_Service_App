/**
 * @file supportApi.ts
 * @description Help & Support API for Click G Service App.
 *
 * Mapped to Swagger Person-App-Support endpoint:
 * https://cliickgserviceman.yetloapps.com/api/docs/person-app#/Person-App-Support/PersonSupportController_getHelpAndSupport
 */

import apiClient, { ApiResponse } from './apiClient';
import { ENDPOINTS } from './endPoint';

export interface SupportFaqItem {
  id?: string;
  question: string;
  answer: string;
}

export interface HelpAndSupportData {
  phone?: string;
  supportPhone?: string;
  email?: string;
  supportEmail?: string;
  workingHours?: string;
  hours?: string;
  availability?: string;
  faqs?: SupportFaqItem[];
  commonQuestions?: SupportFaqItem[];
  questions?: SupportFaqItem[];
}

/**
 * Retrieves dynamic Help & Support contact details and common questions.
 * Optionally filters FAQs by keyword `q`.
 */
export const getHelpAndSupport = async (
  q?: string,
): Promise<ApiResponse<HelpAndSupportData>> => {
  const query = q && q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
  return apiClient.get<HelpAndSupportData>(`${ENDPOINTS.SUPPORT.GET}${query}`);
};

export default {
  getHelpAndSupport,
};
