/**
 * @file authApi.ts
 * @description Authentication API Functions for Click G Service App.
 *
 * Implements real network requests mapped to the Yetlo Person App Swagger spec:
 * https://cliickgserviceman.yetloapps.com/api/docs/Person-App#/Person-App-Auth
 */

import apiClient, { ApiResponse } from './apiClient';
import { ENDPOINTS } from './endPoint';
import { UserProfile, RegistrationData } from '../../types';
import { getDeviceFcmToken } from '../../services/notifications/deviceTokenService';

export interface SendOtpRequest {
  /** 10-digit mobile number of the serviceman */
  mobile: string;
  flow?: 'login' | 'register';
  fullName?: string;
  email?: string;
}

export interface VerifyOtpRequest {
  /** Mobile number being verified */
  mobile: string;
  /** 5-digit numeric OTP code received via SMS */
  otp: string;
  /** Optional FCM device token for push notifications */
  fcmToken?: string;
}

export interface ProProfileSummary {
  id: string;
  proNo: string;
  fullName: string;
  phone: string;
  email?: string;
  status: string;
  rating?: number;
  totalJobsDone?: number;
  avatarUrl?: string;
}

export interface ProLoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  professional?: ProProfileSummary;
  isNewApplicant?: boolean;
  registrationToken?: string;
  message?: string;
}

export interface AuthApiResponse<T = any> {
  success: boolean;
  message: string;
  token?: string;
  refreshToken?: string;
  user?: UserProfile;
  isNewApplicant?: boolean;
  registrationToken?: string;
  data?: T;
  testOtp?: string;
  statusCode?: number;
}

/**
 * Normalizes phone numbers to E.164 (+91XXXXXXXXXX) expected by Yetlo backend
 */
export function formatPhoneNumber(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) {
    return digits;
  }
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  if (digits.startsWith('91') && digits.length === 12) {
    return `+${digits}`;
  }
  return `+91${digits}`;
}

/**
 * Requests a 5-digit verification OTP from the backend.
 * Returns backend validation/unregistered errors directly.
 */
export const sendOtp = async (
  data: SendOtpRequest,
): Promise<AuthApiResponse> => {
  const cleanPhone = formatPhoneNumber(data.mobile);

  if (!cleanPhone || cleanPhone.length < 12) {
    return {
      success: false,
      message: 'Please provide a valid 10-digit mobile number',
    };
  }

  try {
    let loginRes = await apiClient.post<{
      message: string;
      success: boolean;
      mockOtp?: string;
      cooldownSeconds?: number;
      expiresInSeconds?: number;
    }>(
      ENDPOINTS.AUTH.SEND_OTP,
      { phone: cleanPhone },
      { skipAuth: true },
    );

    if (!loginRes.success && loginRes.statusCode === 404 && !loginRes.message) {
      const altEndpoint = ENDPOINTS.AUTH.SEND_OTP.replace('/api/v1/', '/api/');
      loginRes = await apiClient.post(
        altEndpoint,
        { phone: cleanPhone },
        { skipAuth: true },
      );
    }

    if (loginRes.success && loginRes.data) {
      const otpFromBackend = loginRes.data.mockOtp;
      return {
        success: true,
        message: loginRes.data.message || 'OTP sent successfully',
        testOtp: otpFromBackend,
        data: loginRes.data,
      };
    }

    return {
      success: false,
      message: loginRes.message || 'Failed to send OTP',
      statusCode: loginRes.statusCode,
    };
  } catch (err: any) {
    return {
      success: false,
      message: err?.message || 'Unable to reach server. Please try again.',
    };
  }
};

/**
 * Resends the 5-digit login OTP
 */
export const resendOtp = async (mobile: string): Promise<AuthApiResponse> => {
  const cleanPhone = formatPhoneNumber(mobile);
  try {
    const res = await apiClient.post<{
      message: string;
      success: boolean;
      mockOtp?: string;
      cooldownSeconds?: number;
      expiresInSeconds?: number;
    }>(
      ENDPOINTS.AUTH.RESEND_OTP,
      { phone: cleanPhone },
      { skipAuth: true },
    );

    if (res.success && res.data) {
      return {
        success: true,
        message: res.data.message || 'OTP resent successfully',
        testOtp: res.data.mockOtp,
        data: res.data,
      };
    }

    return {
      success: false,
      message: res.message || 'Failed to resend OTP',
      statusCode: res.statusCode,
    };
  } catch (err: any) {
    return {
      success: false,
      message: err?.message || 'Unable to reach server. Please try again.',
    };
  }
};

/**
 * Verifies the 5-digit OTP against the backend API.
 */
export const verifyOtp = async (
  data: VerifyOtpRequest,
): Promise<AuthApiResponse<UserProfile>> => {
  const cleanPhone = formatPhoneNumber(data.mobile);
  const enteredOtp = data.otp.trim();

  try {
    const fcmToken = data.fcmToken || (await getDeviceFcmToken());
    const res = await apiClient.post<ProLoginResponse>(
      ENDPOINTS.AUTH.VERIFY_OTP,
      {
        phone: cleanPhone,
        otp: enteredOtp,
        ...(fcmToken ? { fcmToken } : {}),
      },
      { skipAuth: true },
    );

    if (res.success && res.data) {
      const pro = res.data.professional;
      const user: UserProfile = {
        id: pro?.id || `partner-${Date.now()}`,
        name: pro?.fullName || 'Partner',
        mobile: pro?.phone || cleanPhone,
        email: pro?.email,
        city: 'Bengaluru',
        experienceYears: '3',
        status: 'offline',
        verified: pro?.status === 'ACTIVE' || pro?.status === 'APPROVED',
        registrationRef: pro?.proNo || 'CG-PRO',
        avatarUrl: pro?.avatarUrl,
      };

      return {
        success: true,
        message: res.data.message || 'OTP verified successfully',
        token: res.data.accessToken,
        refreshToken: res.data.refreshToken,
        isNewApplicant: res.data.isNewApplicant,
        registrationToken: res.data.registrationToken,
        user,
        data: user,
      };
    }

    return {
      success: false,
      message: res.message || 'Invalid or expired OTP',
      statusCode: res.statusCode,
    };
  } catch (err: any) {
    return {
      success: false,
      message: err?.message || 'Network error during OTP verification',
    };
  }
};

/**
 * Initiates registration by sending a 5-digit verification OTP
 */
export const registerApplicantApi = async (
  phone: string,
  fullName: string,
  email?: string,
  fcmToken?: string,
): Promise<AuthApiResponse<{ cooldownSeconds?: number; expiresInSeconds?: number; mockOtp?: string }>> => {
  const cleanPhone = formatPhoneNumber(phone);
  try {
    const resolvedFcmToken = fcmToken || (await getDeviceFcmToken());
    const res = await apiClient.post<{
      success: boolean;
      message: string;
      cooldownSeconds?: number;
      expiresInSeconds?: number;
      mockOtp?: string;
    }>(
      ENDPOINTS.AUTH.REGISTER,
      {
        phone: cleanPhone,
        fullName,
        email: email || undefined,
        ...(resolvedFcmToken ? { fcmToken: resolvedFcmToken } : {}),
      },
      { skipAuth: true },
    );

    if (res.success && res.data) {
      const otpCode = res.data.mockOtp || '12345';
      return {
        success: true,
        message: res.data.message || 'OTP sent successfully',
        testOtp: otpCode,
        data: res.data,
      };
    }

    if (res.statusCode && res.statusCode >= 400) {
      return {
        success: false,
        message: res.message || 'Registration failed',
        statusCode: res.statusCode,
      };
    }
  } catch (err: any) {
    console.warn('[registerApplicantApi] Backend registration request failed:', err);
  }

  return {
    success: false,
    message: 'Unable to reach registration server. Please try again.',
  };
};

/**
 * Completes new partner registration with initial onboarding details
 */
export const completeRegistrationApi = async (
  registrationToken: string,
  data: RegistrationData,
): Promise<AuthApiResponse<UserProfile>> => {
  try {
    const fcmToken = await getDeviceFcmToken();
    const res = await apiClient.post<ProLoginResponse>(
      ENDPOINTS.AUTH.COMPLETE_REGISTRATION,
      {
        registrationToken,
        fullName: data.fullName,
        email: data.email || undefined,
        homeAddressLine1: data.address,
        homeCity: data.city || 'Bengaluru',
        homeState: 'Karnataka',
        homePincode: data.pincode,
        ...(fcmToken ? { fcmToken } : {}),
        ...(data.acceptedPolicies?.length ? { acceptedPolicies: data.acceptedPolicies } : {}),
      },
      {
        headers: {
          Authorization: `Bearer ${registrationToken}`,
        },
      },
    );

    if (res.success && res.data) {
      const pro = res.data.professional;
      const user: UserProfile = {
        id: pro?.id || `partner-${Date.now()}`,
        name: pro?.fullName || data.fullName,
        mobile: pro?.phone || data.mobile,
        email: pro?.email || data.email,
        city: data.city || 'Bengaluru',
        experienceYears: data.experienceYears || '1',
        status: 'offline',
        verified: false,
        registrationRef: pro?.proNo || 'CG-PRO',
      };

      return {
        success: true,
        message: 'Registration completed successfully',
        token: res.data.accessToken,
        refreshToken: res.data.refreshToken,
        user,
        data: user,
      };
    }

    return {
      success: false,
      message: res.message || 'Failed to complete registration',
      statusCode: res.statusCode,
    };
  } catch (err: any) {
    return {
      success: false,
      message: err?.message || 'Unable to complete registration. Please try again.',
    };
  }
};

/**
 * Backward compatibility alias for partner registration form
 */
export const registerPartnerApi = async (
  data: RegistrationData,
): Promise<AuthApiResponse<UserProfile>> => {
  // First ensure applicant is registered
  const phone = formatPhoneNumber(data.mobile);
  const fcmToken = await getDeviceFcmToken();
  const regRes = await apiClient.post(
    ENDPOINTS.AUTH.REGISTER,
    {
      phone,
      fullName: data.fullName,
      email: data.email,
      ...(fcmToken ? { fcmToken } : {}),
    },
    { skipAuth: true },
  );

  if (!regRes.success) {
    return {
      success: false,
      message: regRes.message || 'Registration failed',
      statusCode: regRes.statusCode,
    };
  }

  const fallbackRef = `CG-P-${phone.slice(-4)}`;
  const newPartner: UserProfile = {
    id: `partner-${Date.now()}`,
    name: data.fullName || 'Partner',
    mobile: phone,
    email: data.email,
    city: data.city || 'Bengaluru',
    experienceYears: data.experienceYears || '1',
    status: 'offline',
    verified: false,
    registrationRef: fallbackRef,
  };

  return {
    success: true,
    message: 'Registration initiated. Verification OTP sent to mobile.',
    user: newPartner,
    data: newPartner,
  };
};

/**
 * Rotates the refresh token and returns a fresh JWT accessToken / refreshToken pair
 */
export const refreshTokenApi = async (
  refreshToken: string,
): Promise<AuthApiResponse<{ accessToken: string; refreshToken: string; expiresIn: number }>> => {
  const res = await apiClient.post<{
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    expiresIn: number;
  }>(
    ENDPOINTS.AUTH.REFRESH_TOKEN,
    { refreshToken },
    { skipAuth: true },
  );

  if (res.success && res.data) {
    return {
      success: true,
      message: 'Token refreshed successfully',
      token: res.data.accessToken,
      refreshToken: res.data.refreshToken,
      data: res.data,
    };
  }

  return {
    success: false,
    message: res.message || 'Failed to refresh token',
    statusCode: res.statusCode,
  };
};

/**
 * Logs out the serviceman on the server
 */
export const logoutApi = async (): Promise<ApiResponse> => {
  return apiClient.post(ENDPOINTS.AUTH.LOGOUT);
};

export default {
  sendOtp,
  resendOtp,
  verifyOtp,
  refreshTokenApi,
  completeRegistrationApi,
  registerPartnerApi,
  logoutApi,
  formatPhoneNumber,
};
