/**
 * @file jobsApi.ts
 * @description Assigned Jobs & Service Execution API for Click G Service App.
 *
 * Mapped to Swagger Person-App-Jobs endpoints:
 * https://cliickgserviceman.yetloapps.com/api/docs/Person-App#/Person-App-Jobs
 */

import apiClient, { ApiResponse } from './apiClient';
import { ENDPOINTS } from './endPoint';

export type JobStatus =
  | 'BROADCASTED'
  | 'ASSIGNED'
  | 'ACCEPTED'
  | 'EN_ROUTE'
  | 'ARRIVED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED';

export interface PersonJobAddress {
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  pincode?: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
}

export interface PersonJobItem {
  id: string;
  serviceName: string;
  quantity: number;
  unitPrice?: string;
  totalPrice?: string;
}

export interface PersonJobBooking {
  id: string;
  bookingNo: string;
  serviceDate: string;
  customerName?: string;
  customerPhoneMasked?: string;
  customerNotes?: string;
  address?: PersonJobAddress;
  items?: PersonJobItem[];
}

export interface PersonJobEvidence {
  id: string;
  mediaType: 'BEFORE_WORK' | 'AFTER_WORK' | 'CUSTOMER_SIGNATURE' | 'DAMAGE_RECORD';
  mediaUrl: string;
  notes?: string;
  createdAt: string;
}

export interface PersonJobDetail {
  id: string;
  jobNo: string;
  status: JobStatus;
  startedAt?: string;
  completedAt?: string;
  completionNotes?: string;
  otpAttempts?: number;
  otpVerifiedAt?: string;
  createdAt: string;
  updatedAt: string;
  booking?: PersonJobBooking;
  evidence?: PersonJobEvidence[];
}

export interface PaginatedJobsResponse {
  items: PersonJobDetail[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

export type JobMetricsPeriod = 'today' | 'week' | 'month' | 'all';

export interface JobMetricsFilter {
  period?: JobMetricsPeriod;
  startDate?: string;
  endDate?: string;
}

export interface PersonJobMetricsResponse {
  assignedCount: number;
  acceptRejectCount: number;
  inProgressCount: number;
  pendingCount: number;
  completedCount: number;
  cancelledCount: number;
  reAssignedCount: number;
  totalCount: number;
  startDate?: string | null;
  endDate?: string | null;
}

/**
 * Lists assigned jobs with optional status, search, and date-range filters
 */
export const getJobs = async (
  status?: JobStatus,
  page = 1,
  limit = 20,
  filters?: {
    startDate?: string;
    endDate?: string;
    q?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  },
): Promise<ApiResponse<PaginatedJobsResponse>> => {
  let url = `${ENDPOINTS.JOBS.LIST}?page=${page}&limit=${limit}`;
  if (status) url += `&status=${encodeURIComponent(status)}`;
  if (filters?.startDate) url += `&startDate=${encodeURIComponent(filters.startDate)}`;
  if (filters?.endDate) url += `&endDate=${encodeURIComponent(filters.endDate)}`;
  if (filters?.q) url += `&q=${encodeURIComponent(filters.q)}`;
  if (filters?.sortBy) url += `&sortBy=${encodeURIComponent(filters.sortBy)}`;
  if (filters?.sortOrder) url += `&sortOrder=${encodeURIComponent(filters.sortOrder)}`;
  return apiClient.get<PaginatedJobsResponse>(url);
};

/**
 * Gets dashboard job counts filtered by date range or preset period
 */
export const getJobMetrics = async (
  filters?: JobMetricsFilter,
): Promise<ApiResponse<PersonJobMetricsResponse>> => {
  const params: string[] = [];
  if (filters?.period) params.push(`period=${encodeURIComponent(filters.period)}`);
  if (filters?.startDate) params.push(`startDate=${encodeURIComponent(filters.startDate)}`);
  if (filters?.endDate) params.push(`endDate=${encodeURIComponent(filters.endDate)}`);
  const query = params.length > 0 ? `?${params.join('&')}` : '';
  return apiClient.get<PersonJobMetricsResponse>(`${ENDPOINTS.JOBS.METRICS}${query}`);
};

/**
 * Gets job details by UUID
 */
export const getJobDetail = async (jobId: string): Promise<ApiResponse<PersonJobDetail>> => {
  return apiClient.get<PersonJobDetail>(ENDPOINTS.JOBS.DETAIL(jobId));
};

/**
 * Gets job details by human-readable Job Number (e.g. JB-2026-000001)
 */
export const getJobByNo = async (jobNo: string): Promise<ApiResponse<PersonJobDetail>> => {
  return apiClient.get<PersonJobDetail>(ENDPOINTS.JOBS.BY_NO(jobNo));
};

/**
 * Accepts an assigned job
 */
export const acceptJob = async (jobId: string): Promise<ApiResponse<PersonJobDetail>> => {
  return apiClient.post<PersonJobDetail>(ENDPOINTS.JOBS.ACCEPT(jobId), {});
};

/**
 * Declines an assigned job with a reason
 */
export const declineJob = async (
  jobId: string,
  reason: string,
): Promise<ApiResponse> => {
  return apiClient.post(ENDPOINTS.JOBS.DECLINE(jobId), { reason });
};

/**
 * Signals that the serviceman is en route to customer location
 */
export const transitionEnRoute = async (jobId: string): Promise<ApiResponse> => {
  return apiClient.post(ENDPOINTS.JOBS.EN_ROUTE(jobId), {});
};

/**
 * Signals arrival at the customer location
 */
export const transitionArrived = async (jobId: string): Promise<ApiResponse> => {
  return apiClient.post(ENDPOINTS.JOBS.ARRIVED(jobId), {});
};

/**
 * Verifies customer 4-digit start OTP and begins job execution
 */
export const startJobWithOtp = async (
  jobId: string,
  startOtp: string,
): Promise<ApiResponse<PersonJobDetail>> => {
  return apiClient.post<PersonJobDetail>(ENDPOINTS.JOBS.START(jobId), {
    otp: startOtp.trim(),
  });
};

/**
 * Completes job and records sign-off notes
 */
export const completeJob = async (
  jobId: string,
  completionNotes?: string,
): Promise<ApiResponse<PersonJobDetail>> => {
  return apiClient.post<PersonJobDetail>(ENDPOINTS.JOBS.COMPLETE(jobId), {
    completionNotes: completionNotes || 'Work completed successfully',
  });
};

export interface ExtraWorkItemInput {
  name: string;
  quantity: number;
  unitPrice?: number;
  totalPrice?: number;
}

export interface CreateExtraWorkPayload {
  description?: string;
  additionalCost?: number;
  items?: ExtraWorkItemInput[];
  labourCharges?: number;
  paymentMethod?: 'GATEWAY' | 'CASH' | 'DIRECT_UPI' | 'RAZORPAY';
  customerNotes?: string;
}

export interface UpdateExtraWorkPayload {
  description?: string;
  items?: ExtraWorkItemInput[];
  labourCharges?: number;
  paymentMethod?: 'GATEWAY' | 'CASH' | 'DIRECT_UPI' | 'RAZORPAY';
  customerNotes?: string;
}

export interface CollectDirectPaymentPayload {
  paymentMethod: 'CASH' | 'DIRECT_UPI';
  amount: number;
  paymentReference?: string;
  collectionNotes?: string;
}

export interface ExtraWorkRequest {
  id: string;
  jobId: string;
  description: string;
  additionalCost: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID' | 'CANCELLED';
  paymentMethod: string;
  items?: any[];
  labourCharges?: number;
  customerNotes?: string;
  receiptUrl?: string;
  evidenceUrl?: string;
  createdAt: string;
}

/**
 * Uploads photographic evidence (before/after photos) for a job
 */
export const uploadJobEvidence = async (
  jobId: string,
  formData: FormData,
): Promise<ApiResponse> => {
  return apiClient.upload(ENDPOINTS.JOBS.EVIDENCE(jobId), formData);
};

/**
 * Retrieves photographic evidence list for an assigned job by UUID
 */
export const getJobEvidence = async (jobId: string): Promise<ApiResponse<PersonJobEvidence[]>> => {
  return apiClient.get<PersonJobEvidence[]>(ENDPOINTS.JOBS.EVIDENCE(jobId));
};

/**
 * Retrieves photographic evidence list for an assigned job by human-readable job number
 */
export const getJobEvidenceByNo = async (jobNo: string): Promise<ApiResponse<PersonJobEvidence[]>> => {
  return apiClient.get<PersonJobEvidence[]>(ENDPOINTS.JOBS.EVIDENCE_BY_NO(jobNo));
};

/**
 * Submits an extra-work quotation request for an assigned job
 */
export const createExtraWork = async (
  jobId: string,
  data: CreateExtraWorkPayload,
): Promise<ApiResponse<ExtraWorkRequest>> => {
  return apiClient.post<ExtraWorkRequest>(ENDPOINTS.JOBS.EXTRA_WORK(jobId), data);
};

/**
 * Lists all extra-work quotation requests for an assigned job
 */
export const listExtraWork = async (jobId: string): Promise<ApiResponse<ExtraWorkRequest[]>> => {
  return apiClient.get<ExtraWorkRequest[]>(ENDPOINTS.JOBS.EXTRA_WORK(jobId));
};

/**
 * Retrieves details of a specific extra-work request
 */
export const getExtraWorkDetail = async (
  jobId: string,
  requestId: string,
): Promise<ApiResponse<ExtraWorkRequest>> => {
  return apiClient.get<ExtraWorkRequest>(ENDPOINTS.JOBS.EXTRA_WORK_DETAIL(jobId, requestId));
};

/**
 * Updates an unpaid extra-work quotation request
 */
export const updateExtraWork = async (
  jobId: string,
  requestId: string,
  data: UpdateExtraWorkPayload,
): Promise<ApiResponse<ExtraWorkRequest>> => {
  return apiClient.patch<ExtraWorkRequest>(ENDPOINTS.JOBS.EXTRA_WORK_DETAIL(jobId, requestId), data);
};

/**
 * Uploads supporting expense receipt/invoice for an extra-work request
 */
export const uploadExtraWorkReceipt = async (
  jobId: string,
  requestId: string,
  formData: FormData,
): Promise<ApiResponse> => {
  return apiClient.upload(ENDPOINTS.JOBS.EXTRA_WORK_RECEIPT(jobId, requestId), formData);
};

/**
 * Uploads photographic evidence for an extra-work request
 */
export const uploadExtraWorkEvidence = async (
  jobId: string,
  requestId: string,
  formData: FormData,
): Promise<ApiResponse> => {
  return apiClient.upload(ENDPOINTS.JOBS.EXTRA_WORK_EVIDENCE(jobId, requestId), formData);
};

/**
 * Cancels an unpaid extra-work request
 */
export const cancelExtraWork = async (
  jobId: string,
  requestId: string,
): Promise<ApiResponse> => {
  return apiClient.post(ENDPOINTS.JOBS.EXTRA_WORK_CANCEL(jobId, requestId), {});
};

/**
 * Collects direct Cash or UPI payment for approved extra-work
 */
export const collectDirectPayment = async (
  jobId: string,
  requestId: string,
  data: CollectDirectPaymentPayload,
): Promise<ApiResponse> => {
  return apiClient.post(ENDPOINTS.JOBS.EXTRA_WORK_COLLECT(jobId, requestId), data);
};

// ── Service Checklist, Equipment Inspection & Spare Parts ────────────────────

export type ChecklistItemStatus = 'PENDING' | 'DONE' | 'ISSUE_FOUND' | 'NOT_APPLICABLE';

export interface JobChecklistItem {
  taskId: string;
  taskName: string;
  status: ChecklistItemStatus;
  note?: string;
  updatedAt: string;
}

export interface JobChecklistResponse {
  jobId: string;
  items: JobChecklistItem[];
  totalItems: number;
  answeredItems: number;
  isComplete: boolean;
}

export interface ServiceInspectionTemplateItem {
  id: string;
  label: string;
  fieldType: string;
  options?: string[] | null;
  isRequired: boolean;
  sortOrder: number;
}

export interface EquipmentInspectionResponseItem {
  itemId?: string;
  label: string;
  value: boolean | string;
}

export interface JobEquipmentInspection {
  id: string;
  jobId: string;
  responses?: EquipmentInspectionResponseItem[] | null;
  notes?: string;
  inspectedAt: string;
}

export interface JobServicePartCatalogItem {
  id: string;
  name: string;
  description?: string | null;
  mrp: number;
  discountType: 'FLAT' | 'PERCENTAGE';
  discountValue: number;
  defaultPrice: number;
  finalPrice: number;
  unit?: string | null;
  sortOrder: number;
}

export type JobPartSource = 'TECH_SUPPLIED' | 'CUSTOMER_SUPPLIED' | 'WARRANTY';

export interface JobPartUsagePayload {
  servicePartId?: string;
  partName?: string;
  quantity: number;
  source: JobPartSource;
  priceCharged?: number;
  extraWorkRequestId?: string;
}

export interface JobPartUsageItem {
  id: string;
  servicePartId?: string | null;
  partName: string;
  quantity: number;
  source: JobPartSource;
  priceCharged: number;
  extraWorkRequestId?: string;
  createdAt: string;
}

/**
 * Loads the per-job service checklist with current progress
 */
export const getJobChecklist = async (jobId: string): Promise<ApiResponse<JobChecklistResponse>> => {
  return apiClient.get<JobChecklistResponse>(ENDPOINTS.JOBS.CHECKLIST(jobId));
};

/**
 * Records the professional's response for one checklist item
 */
export const updateJobChecklistItem = async (
  jobId: string,
  taskName: string,
  data: { status: ChecklistItemStatus; note?: string },
): Promise<ApiResponse<JobChecklistItem>> => {
  return apiClient.patch<JobChecklistItem>(ENDPOINTS.JOBS.CHECKLIST_ITEM(jobId, taskName), data);
};

/**
 * Loads Admin-configured dynamic equipment inspection template for this job service
 */
export const getEquipmentInspectionTemplate = async (
  jobId: string,
): Promise<ApiResponse<ServiceInspectionTemplateItem[]>> => {
  return apiClient.get<ServiceInspectionTemplateItem[]>(
    ENDPOINTS.JOBS.EQUIPMENT_INSPECTION_TEMPLATE(jobId),
  );
};

/**
 * Loads the recorded equipment inspection for the job
 */
export const getEquipmentInspection = async (
  jobId: string,
): Promise<ApiResponse<JobEquipmentInspection>> => {
  return apiClient.get<JobEquipmentInspection>(ENDPOINTS.JOBS.EQUIPMENT_INSPECTION(jobId));
};

/**
 * Submits or updates the pre-service equipment inspection form
 */
export const reportEquipmentInspection = async (
  jobId: string,
  data: { responses: EquipmentInspectionResponseItem[]; notes?: string },
): Promise<ApiResponse<JobEquipmentInspection>> => {
  return apiClient.post<JobEquipmentInspection>(ENDPOINTS.JOBS.EQUIPMENT_INSPECTION(jobId), data);
};

/**
 * Loads Admin-configured spare parts catalog for this job service
 */
export const getPartsCatalog = async (
  jobId: string,
): Promise<ApiResponse<JobServicePartCatalogItem[]>> => {
  return apiClient.get<JobServicePartCatalogItem[]>(ENDPOINTS.JOBS.PARTS_CATALOG(jobId));
};

/**
 * Lists parts-used log rows for the job
 */
export const getJobParts = async (jobId: string): Promise<ApiResponse<JobPartUsageItem[]>> => {
  return apiClient.get<JobPartUsageItem[]>(ENDPOINTS.JOBS.PARTS(jobId));
};

/**
 * Logs a spare part used on the job
 */
export const logJobPartUsage = async (
  jobId: string,
  data: JobPartUsagePayload,
): Promise<ApiResponse<JobPartUsageItem>> => {
  return apiClient.post<JobPartUsageItem>(ENDPOINTS.JOBS.PARTS(jobId), data);
};

export default {
  getJobs,
  getJobMetrics,
  getJobDetail,
  getJobByNo,
  acceptJob,
  declineJob,
  transitionEnRoute,
  transitionArrived,
  startJobWithOtp,
  completeJob,
  uploadJobEvidence,
  getJobEvidence,
  getJobEvidenceByNo,
  createExtraWork,
  listExtraWork,
  getExtraWorkDetail,
  updateExtraWork,
  uploadExtraWorkReceipt,
  uploadExtraWorkEvidence,
  cancelExtraWork,
  collectDirectPayment,
  getJobChecklist,
  updateJobChecklistItem,
  getEquipmentInspectionTemplate,
  getEquipmentInspection,
  reportEquipmentInspection,
  getPartsCatalog,
  getJobParts,
  logJobPartUsage,
};

