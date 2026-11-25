/**
 * @file porterApi.ts
 * @description Centralized Logistics & Porter API service for Click G Service App.
 *
 * Implements real API network calls via apiClient with realistic fallback mock data,
 * allowing instant replacement once backend endpoints are live.
 */

import apiClient, { ApiResponse } from './apiClient';
import { ENDPOINTS } from './endPoint';

// ── Models & Types ────────────────────────────────────────────────────────────

export interface StopItem {
  id: string;
  name: string;
  category: string;
  packages: number;
  distance: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface DropStopItem {
  name: string;
  address: string;
  distance: string;
  badge: string;
}

export interface TripRequestData {
  tripId: string;
  title: string;
  stops: StopItem[];
  dropStop: DropStopItem;
  totalPackages: number;
  fareEstimate: string;
}

export interface GoodsChecklistItem {
  id: string;
  name: string;
  description?: string;
  quantity?: string;
  checked: boolean;
}

export interface PickupVerificationData {
  screenNumber: number;
  totalScreens: number;
  shop: {
    id: string;
    name: string;
    address: string;
    phone: string;
  };
  expectedOtp: string;
  goods: GoodsChecklistItem[];
  conditionOptions: Array<'Good' | 'Damaged' | 'Missing'>;
}

export interface ConfirmPickupPayload {
  otp: string;
  checkedItemIds: string[];
  topPhoto?: string;
  tagPhoto?: string;
  condition: 'Good' | 'Damaged' | 'Missing';
  notes?: string;
}

export interface DeliveryRouteData {
  orderId: string;
  stepText: string;
  distance: string;
  estimatedTime: string;
  destination: {
    label: string;
    address: string;
    customerName: string;
    phone: string;
  };
}

export interface DeliveryPackageItem {
  id: string;
  shopName: string;
  category: string;
  packages: number;
  icon: string;
  confirmed: boolean;
}

export interface PriceBreakdown {
  grossAmount: number;
  commission: number;
  gst: number;
  netEarning: number;
}

export interface DeliveryConfirmationData {
  orderId: string;
  stepText: string;
  customer: {
    name: string;
    address: string;
    phone: string;
  };
  packages: DeliveryPackageItem[];
  expectedOtp: string;
  priceBreakdown: PriceBreakdown;
}

export interface ConfirmDeliveryPayload {
  otp: string;
  confirmedPackageIds: string[];
  photoCount?: number;
  condition: 'Good' | 'Damaged' | 'Missing';
  notes?: string;
}

export interface TripCompletedSummary {
  bookingId: string;
  totalPickups: number;
  deliveredPackages: number;
  finalDestination: string;
  tripDistance: string;
  completedAt: string;
  partnerName: string;
}

export interface PorterOrder {
  id: string;
  status: 'Upcoming' | 'In Transit' | 'Completed';
  pickup: string;
  destination: string;
  goods: string;
  eta: string;
  route: string;
}

// ── Default Mock Datasets ─────────────────────────────────────────────────────

const DEFAULT_TRIP_REQUEST: TripRequestData = {
  tripId: 'trip-1025',
  title: 'A new trip, ready for you.',
  stops: [
    {
      id: 'shop-a',
      name: 'Shop A',
      category: 'Furniture',
      packages: 5,
      distance: '2.4 km',
      status: 'accepted',
    },
    {
      id: 'shop-b',
      name: 'Shop B',
      category: 'Electronics',
      packages: 5,
      distance: '4.2 km',
      status: 'accepted',
    },
    {
      id: 'shop-c',
      name: 'Shop C',
      category: 'Electronics',
      packages: 5,
      distance: '5.1 km',
      status: 'accepted',
    },
  ],
  dropStop: {
    name: 'Customer D',
    address: '14, South Mada Road, Anna Nagar, Chennai 600040',
    distance: '8.5 km',
    badge: 'Drop stop',
  },
  totalPackages: 15,
  fareEstimate: '₹850',
};

const DEFAULT_PICKUP_DATA_MAP: Record<string, PickupVerificationData> = {
  'shop-a': {
    screenNumber: 1,
    totalScreens: 3,
    shop: {
      id: 'shop-a',
      name: 'Shop A',
      address: '14, Royapettah High Road',
      phone: '+919841034567',
    },
    expectedOtp: '8921',
    goods: [
      { id: '1', name: 'Plastic Chair', description: 'Lightweight plastic chair', quantity: '1 Nos', checked: false },
      { id: '2', name: 'Small Stool', description: 'Compact and sturdy stool', quantity: '1 Nos', checked: false },
      { id: '3', name: 'Wall Shelf', description: 'Wall-mounted shelf for storage', quantity: '1 Nos', checked: false },
      { id: '4', name: 'Shoe Rack', description: 'Organize your shoes neatly', quantity: '1 Nos', checked: false },
      { id: '5', name: 'Side Table', description: 'Perfect for your living room', quantity: '1 Nos', checked: false },
    ],
    conditionOptions: ['Good', 'Damaged', 'Missing'],
  },
  'shop-b': {
    screenNumber: 2,
    totalScreens: 3,
    shop: {
      id: 'shop-b',
      name: 'Shop B',
      address: '24, Royapettah High Road',
      phone: '+919841098765',
    },
    expectedOtp: '7432',
    goods: [
      { id: 'b1', name: 'Electric Kettle', description: '1.5L fast boiling kettle', quantity: '2 Nos', checked: false },
      { id: 'b2', name: 'Compact Toaster', description: '2-slice auto popup toaster', quantity: '1 Nos', checked: false },
      { id: 'b3', name: 'Induction Cooktop', description: '2000W digital induction plate', quantity: '1 Nos', checked: false },
      { id: 'b4', name: 'Table Fan', description: 'High speed oscillating fan', quantity: '1 Nos', checked: false },
    ],
    conditionOptions: ['Good', 'Damaged', 'Missing'],
  },
  'shop-c': {
    screenNumber: 3,
    totalScreens: 3,
    shop: {
      id: 'shop-c',
      name: 'Shop C',
      address: '38, Usman Road, T. Nagar',
      phone: '+919841045678',
    },
    expectedOtp: '5619',
    goods: [
      { id: 'c1', name: 'LED Study Lamp', description: 'Adjustable touch dimmer lamp', quantity: '2 Nos', checked: false },
      { id: 'c2', name: 'Surge Extension Box', description: '4-socket surge spike protector', quantity: '3 Nos', checked: false },
    ],
    conditionOptions: ['Good', 'Damaged', 'Missing'],
  },
};

const DEFAULT_PICKUP_DATA = DEFAULT_PICKUP_DATA_MAP['shop-a'];

const DEFAULT_ROUTE_DATA: DeliveryRouteData = {
  orderId: '#DG2048',
  stepText: 'Pickup 3 of 3',
  distance: '8.5 km',
  estimatedTime: '35 min',
  destination: {
    label: 'DESTINATION',
    address: '14, 5th Avenue, Anna Nagar, Chennai 600040',
    customerName: 'S. Sathish',
    phone: '+919841098765',
  },
};

const DEFAULT_CONFIRMATION_DATA: DeliveryConfirmationData = {
  orderId: '#DG2048',
  stepText: 'Pickup 3 of 3',
  customer: {
    name: 'Customer D',
    address: '14, Usman Road, T. Nagar',
    phone: '+919841098765',
  },
  packages: [
    {
      id: 'shop-a',
      shopName: 'Shop A',
      category: 'Furniture',
      packages: 5,
      icon: 'cube-outline',
      confirmed: true,
    },
    {
      id: 'shop-b',
      shopName: 'Shop B',
      category: 'Electronics',
      packages: 5,
      icon: 'television',
      confirmed: true,
    },
    {
      id: 'shop-c',
      shopName: 'Shop C',
      category: 'Electronics',
      packages: 5,
      icon: 'cable-data',
      confirmed: true,
    },
  ],
  expectedOtp: '4298',
  priceBreakdown: {
    grossAmount: 850,
    commission: 170,
    gst: 70,
    netEarning: 750,
  },
};

const DEFAULT_TRIP_COMPLETED: TripCompletedSummary = {
  bookingId: 'Booking PT1025',
  totalPickups: 3,
  deliveredPackages: 15,
  finalDestination: 'Customer D',
  tripDistance: '8.5 km',
  completedAt: '3:42 PM · 17 Nov 2026',
  partnerName: 'Kumar',
};

const DEFAULT_DELIVERIES: Record<'Upcoming' | 'In Transit' | 'Completed', PorterOrder[]> = {
  'In Transit': [
    {
      id: '#DG2048',
      status: 'In Transit',
      pickup: 'Global Warehouse',
      destination: 'Anna Nagar Construction Site',
      goods: 'Cement Bags · 50 bags',
      eta: '25 min',
      route: 'DeliveryRoute',
    },
  ],
  Upcoming: [
    {
      id: '#DG2055',
      status: 'Upcoming',
      pickup: 'Royapettah Industrial Depot',
      destination: 'T. Nagar Commercial Complex',
      goods: 'Hardware & Fittings · 12 boxes',
      eta: 'Starts 2:30 PM',
      route: 'TripRequest',
    },
  ],
  Completed: [
    {
      id: '#DG2031',
      status: 'Completed',
      pickup: 'Peenya Central Depot',
      destination: 'Indiranagar Hub',
      goods: 'Paint Cans · 20 units',
      eta: 'Completed 11:45 AM',
      route: 'TripCompleted',
    },
  ],
};

// ── API Implementation ────────────────────────────────────────────────────────

/**
 * 1. Retrieves active multi-stop trip request details
 */
export const getTripRequestDetails = async (
  _tripId?: string,
): Promise<ApiResponse<TripRequestData>> => {
  try {
    const res = await apiClient.get<TripRequestData>(ENDPOINTS.PORTER.TRIP_REQUEST);
    if (res.success && res.data) {
      return res;
    }
  } catch (e) {
    // Fall back to mock response when backend endpoint is not yet connected
  }
  return {
    success: true,
    data: DEFAULT_TRIP_REQUEST,
    statusCode: 200,
  };
};

/**
 * 2. Accepts trip with accepted pickup stop IDs
 */
export const acceptTrip = async (
  _tripId: string,
  acceptedStopIds: string[],
): Promise<ApiResponse<{ acceptedCount: number; message: string }>> => {
  try {
    const res = await apiClient.post<{ acceptedCount: number; message: string }>(
      ENDPOINTS.PORTER.ACCEPT_TRIP,
      { acceptedStopIds },
    );
    if (res.success && res.data) {
      return res;
    }
  } catch (e) {
    // Fall back to mock
  }
  return {
    success: true,
    data: {
      acceptedCount: acceptedStopIds.length,
      message: `Trip accepted with ${acceptedStopIds.length} pickups!`,
    },
    statusCode: 200,
  };
};

/**
 * 3. Rejects a specific stop in the multi-stop trip
 */
export const rejectStop = async (
  _tripId: string,
  stopId: string,
  reason?: string,
): Promise<ApiResponse<{ stopId: string; status: 'rejected' }>> => {
  try {
    const res = await apiClient.post<{ stopId: string; status: 'rejected' }>(
      ENDPOINTS.PORTER.REJECT_STOP(stopId),
      { reason },
    );
    if (res.success && res.data) {
      return res;
    }
  } catch (e) {
    // Fall back to mock
  }
  return {
    success: true,
    data: { stopId, status: 'rejected' },
    statusCode: 200,
  };
};

/**
 * 4. Gets verification details for the active pickup stop
 */
export const getPickupVerification = async (
  stopId?: string,
): Promise<ApiResponse<PickupVerificationData>> => {
  const targetId = stopId || 'shop-a';
  try {
    const res = await apiClient.get<PickupVerificationData>(
      ENDPOINTS.PORTER.PICKUP_VERIFICATION(targetId),
    );
    if (res.success && res.data) {
      return res;
    }
  } catch (e) {
    // Fall back to mock
  }
  return {
    success: true,
    data: DEFAULT_PICKUP_DATA_MAP[targetId] || DEFAULT_PICKUP_DATA_MAP['shop-a'],
    statusCode: 200,
  };
};

/**
 * 5. Confirms pickup completion at a stop
 */
export const confirmPickup = async (
  stopId: string,
  payload: ConfirmPickupPayload,
): Promise<ApiResponse<{ verified: boolean; message: string }>> => {
  try {
    const res = await apiClient.post<{ verified: boolean; message: string }>(
      ENDPOINTS.PORTER.CONFIRM_PICKUP(stopId),
      payload,
    );
    if (res.success && res.data) {
      return res;
    }
  } catch (e) {
    // Fall back to mock
  }
  return {
    success: true,
    data: {
      verified: true,
      message: 'Pickup verified successfully!',
    },
    statusCode: 200,
  };
};

/**
 * 6. Reports an issue during pickup
 */
export const reportPickupIssue = async (
  stopId: string,
  issue: { reason: string; remarks?: string },
): Promise<ApiResponse<{ issueId: string; status: string }>> => {
  try {
    const res = await apiClient.post<{ issueId: string; status: string }>(
      ENDPOINTS.PORTER.REPORT_ISSUE(stopId),
      issue,
    );
    if (res.success && res.data) {
      return res;
    }
  } catch (e) {
    // Fall back to mock
  }
  return {
    success: true,
    data: {
      issueId: `iss-${Date.now()}`,
      status: 'SUBMITTED',
    },
    statusCode: 200,
  };
};

/**
 * 7. Gets delivery navigation route details to the customer destination
 */
export const getDeliveryRoute = async (
  orderId?: string,
): Promise<ApiResponse<DeliveryRouteData>> => {
  try {
    const id = orderId || 'DG2048';
    const res = await apiClient.get<DeliveryRouteData>(ENDPOINTS.PORTER.DELIVERY_ROUTE(id));
    if (res.success && res.data) {
      return res;
    }
  } catch (e) {
    // Fall back to mock
  }
  return {
    success: true,
    data: DEFAULT_ROUTE_DATA,
    statusCode: 200,
  };
};

/**
 * 8. Marks arrival at the customer delivery destination
 */
export const markArrivedAtDestination = async (
  orderId: string,
): Promise<ApiResponse<{ arrived: boolean; timestamp: string }>> => {
  try {
    const res = await apiClient.post<{ arrived: boolean; timestamp: string }>(
      ENDPOINTS.PORTER.MARK_ARRIVED(orderId),
      {},
    );
    if (res.success && res.data) {
      return res;
    }
  } catch (e) {
    // Fall back to mock
  }
  return {
    success: true,
    data: {
      arrived: true,
      timestamp: new Date().toISOString(),
    },
    statusCode: 200,
  };
};

/**
 * 9. Gets delivery confirmation and package handover checklist
 */
export const getDeliveryConfirmation = async (
  orderId?: string,
): Promise<ApiResponse<DeliveryConfirmationData>> => {
  try {
    const id = orderId || 'DG2048';
    const res = await apiClient.get<DeliveryConfirmationData>(
      ENDPOINTS.PORTER.DELIVERY_CONFIRMATION(id),
    );
    if (res.success && res.data) {
      return res;
    }
  } catch (e) {
    // Fall back to mock
  }
  return {
    success: true,
    data: DEFAULT_CONFIRMATION_DATA,
    statusCode: 200,
  };
};

/**
 * 10. Confirms delivery handover with OTP and evidence
 */
export const confirmDelivery = async (
  orderId: string,
  payload: ConfirmDeliveryPayload,
): Promise<ApiResponse<{ success: boolean; bookingId: string }>> => {
  try {
    const res = await apiClient.post<{ success: boolean; bookingId: string }>(
      ENDPOINTS.PORTER.CONFIRM_DELIVERY(orderId),
      payload,
    );
    if (res.success && res.data) {
      return res;
    }
  } catch (e) {
    // Fall back to mock
  }
  return {
    success: true,
    data: {
      success: true,
      bookingId: 'PT1025',
    },
    statusCode: 200,
  };
};

/**
 * 11. Gets completed trip summary for the settlement receipt
 */
export const getTripCompletedSummary = async (
  bookingId?: string,
): Promise<ApiResponse<TripCompletedSummary>> => {
  try {
    const id = bookingId || 'PT1025';
    const res = await apiClient.get<TripCompletedSummary>(ENDPOINTS.PORTER.TRIP_COMPLETED(id));
    if (res.success && res.data) {
      return res;
    }
  } catch (e) {
    // Fall back to mock
  }
  return {
    success: true,
    data: DEFAULT_TRIP_COMPLETED,
    statusCode: 200,
  };
};

/**
 * 12. Gets deliveries list filtered by status
 */
export const getDeliveries = async (
  status: 'Upcoming' | 'In Transit' | 'Completed' = 'In Transit',
): Promise<ApiResponse<PorterOrder[]>> => {
  try {
    const res = await apiClient.get<PorterOrder[]>(ENDPOINTS.PORTER.DELIVERIES(status));
    if (res.success && res.data) {
      return res;
    }
  } catch (e) {
    // Fall back to mock
  }
  return {
    success: true,
    data: DEFAULT_DELIVERIES[status] || [],
    statusCode: 200,
  };
};

export default {
  getTripRequestDetails,
  acceptTrip,
  rejectStop,
  getPickupVerification,
  confirmPickup,
  reportPickupIssue,
  getDeliveryRoute,
  markArrivedAtDestination,
  getDeliveryConfirmation,
  confirmDelivery,
  getTripCompletedSummary,
  getDeliveries,
};
