/**
 * @file bannersApi.ts
 * @description Promotional Banners API for Click G Service App.
 *
 * Mapped to Swagger Person-App-Banners endpoint:
 * https://cliickgserviceman.yetloapps.com/api/docs/person-app#/Person-App-Banners
 */

import apiClient, { ApiResponse } from './apiClient';
import { ENDPOINTS } from './endPoint';

export interface PersonAppBannerItem {
  id: string;
  title: string;
  imageUrl: string;
  priority: number;
  createdAt: string;
}

export interface PaginatedBannersResponse {
  items: PersonAppBannerItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

/**
 * Lists active Serviceperson App banners ordered by priority.
 */
export const getBanners = async (
  page = 1,
  limit = 20,
): Promise<ApiResponse<PaginatedBannersResponse>> => {
  return apiClient.get<PaginatedBannersResponse>(
    `${ENDPOINTS.BANNERS.LIST}?page=${page}&limit=${limit}`,
  );
};

export default {
  getBanners,
};
