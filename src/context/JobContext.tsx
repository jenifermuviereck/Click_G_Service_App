import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { ServiceRequest } from '../types';
import jobsApi, { JobMetricsFilter, PersonJobDetail } from '../common/api/jobsApi';
import attendanceApi from '../common/api/attendanceApi';
import { useAuth } from './AuthContext';

export interface DashboardCounts {
  assigned: number;
  acceptReject: number;
  inProgress: number;
  pending: number;
  completed: number;
  reAssigned: number;
}

interface JobContextType {
  requests: ServiceRequest[];
  activeJob: ServiceRequest | null;
  completedJobs: ServiceRequest[];
  acceptJob: (jobId: string) => ServiceRequest | undefined;
  rejectJob: (jobId: string, reason?: string) => void;
  completeJob: (jobId: string, notes?: string) => ServiceRequest | undefined;
  setActiveJobDirectly: (job: ServiceRequest | null) => void;
  refreshJobs: (metricsFilter?: JobMetricsFilter) => Promise<void>;
  dashboardCounts: DashboardCounts;
}

const JobContext = createContext<JobContextType | undefined>(undefined);

/**
 * Transforms a backend PersonJobDetail entity to a UI-friendly ServiceRequest.
 */
function mapBackendJobToServiceRequest(item: PersonJobDetail): ServiceRequest {
  const address = item.booking?.address;
  const fullAddress = address
    ? [address.addressLine1, address.addressLine2, address.city, address.pincode]
        .filter(Boolean)
        .join(', ')
    : 'Customer Address';

  const customerName = item.booking?.customerName || 'Customer';
  const customerInitials =
    customerName
      .split(' ')
      .map(n => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'CU';

  const firstItem = item.booking?.items?.[0];
  const serviceName = firstItem?.serviceName || 'Service Request';
  const price = firstItem?.totalPrice ? parseFloat(firstItem.totalPrice) : 0;

  let status: ServiceRequest['status'] = 'new';
  if (
    item.status === 'ACCEPTED' ||
    item.status === 'EN_ROUTE' ||
    item.status === 'ARRIVED'
  ) {
    status = 'accepted';
  } else if (item.status === 'IN_PROGRESS') {
    status = 'in_progress';
  } else if (item.status === 'COMPLETED') {
    status = 'completed';
  } else if (item.status === 'REJECTED' || item.status === 'CANCELLED') {
    status = 'rejected';
  }

  return {
    id: item.id,
    bookingRef: item.jobNo || item.booking?.bookingNo || 'CG-JOB',
    category: serviceName,
    distanceKm: '—',
    scheduledTime: item.booking?.serviceDate || 'Scheduled',
    locationArea: address?.city || 'Customer Area',
    fullAddress,
    customerName,
    customerPhone: item.booking?.customerPhoneMasked || '',
    customerInitials,
    description: item.booking?.customerNotes || serviceName,
    estimatedEarnings: Math.round(price * 0.8),
    grossAmount: price,
    platformCommission: Math.round(price * 0.2),
    additionalCharges: 0,
    gstAmount: Math.round(price * 0.18),
    netEarnings: Math.round(price * 0.8),
    status,
    acceptedAt: item.startedAt,
    completedAt: item.completedAt,
  };
}

export const JobProvider = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated } = useAuth();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [activeJob, setActiveJob] = useState<ServiceRequest | null>(null);
  const [completedJobs, setCompletedJobs] = useState<ServiceRequest[]>([]);

  // Dynamically aggregated metrics
  const [dashboardCounts, setDashboardCounts] = useState<DashboardCounts>({
    assigned: 0,
    acceptReject: 0,
    inProgress: 0,
    pending: 0,
    completed: 0,
    reAssigned: 0,
  });

  /**
   * Refreshes jobs and fetches real-time dashboard metric counts from backend APIs
   */
  const refreshJobs = useCallback(async (metricsFilter?: JobMetricsFilter) => {
    if (!isAuthenticated) return;

    try {
      const dateFilters =
        metricsFilter?.startDate || metricsFilter?.endDate
          ? { startDate: metricsFilter.startDate, endDate: metricsFilter.endDate }
          : undefined;

      // Parallel queries across status buckets + dedicated dashboard metrics endpoint
      const [assignedRes, acceptedRes, enRouteRes, arrivedRes, activeRes, completedRes, attendanceRes, metricsRes] = await Promise.all([
        jobsApi.getJobs('ASSIGNED', 1, 20, dateFilters),
        jobsApi.getJobs('ACCEPTED', 1, 10, dateFilters),
        jobsApi.getJobs('EN_ROUTE', 1, 10, dateFilters),
        jobsApi.getJobs('ARRIVED', 1, 10, dateFilters),
        jobsApi.getJobs('IN_PROGRESS', 1, 10, dateFilters),
        jobsApi.getJobs('COMPLETED', 1, 10, dateFilters),
        attendanceApi.getCurrentAttendance(),
        jobsApi.getJobMetrics(metricsFilter).catch(() => ({ success: false, data: undefined })),
      ]);

      // 1. Process Assigned requests
      let assignedTotal = 0;
      if (assignedRes.success && assignedRes.data?.items) {
        setRequests(assignedRes.data.items.map(mapBackendJobToServiceRequest));
        assignedTotal = assignedRes.data.total ?? assignedRes.data.items.length;
      } else {
        setRequests([]);
      }

      // 2. Process Active / In-Progress jobs (including ACCEPTED, EN_ROUTE, ARRIVED)
      const ongoingBuckets = [activeRes, arrivedRes, enRouteRes, acceptedRes];
      const ongoingItems: PersonJobDetail[] = ongoingBuckets.flatMap(r =>
        r.success && r.data?.items ? r.data.items : [],
      );
      const activeTotal = ongoingItems.length;
      if (ongoingItems.length > 0) {
        setActiveJob(mapBackendJobToServiceRequest(ongoingItems[0]));
      } else {
        setActiveJob(null);
      }

      // 3. Process Completed jobs & Shift summary
      let completedTotal = 0;
      if (completedRes.success && completedRes.data?.items && completedRes.data.items.length > 0) {
        setCompletedJobs(completedRes.data.items.map(mapBackendJobToServiceRequest));
        completedTotal = completedRes.data.total ?? completedRes.data.items.length;
      } else if (attendanceRes.success && attendanceRes.data?.todaySummary) {
        completedTotal = attendanceRes.data.todaySummary.totalJobsCompleted ?? 0;
        setCompletedJobs([]);
      } else {
        setCompletedJobs([]);
      }

      // 4. Update dashboard counts from dedicated /jobs/metrics API when available
      if (metricsRes.success && metricsRes.data) {
        const m = metricsRes.data;
        setDashboardCounts({
          assigned: m.assignedCount ?? assignedTotal,
          acceptReject: m.acceptRejectCount ?? assignedTotal,
          inProgress: m.inProgressCount ?? activeTotal,
          pending: m.pendingCount ?? (assignedTotal + activeTotal),
          completed: m.completedCount ?? completedTotal,
          reAssigned: m.reAssignedCount ?? 0,
        });
      } else {
        setDashboardCounts({
          assigned: assignedTotal,
          acceptReject: assignedTotal,
          inProgress: activeTotal,
          pending: assignedTotal + activeTotal,
          completed: completedTotal,
          reAssigned: 0,
        });
      }
    } catch (err) {
      console.warn('[JobContext] refreshJobs error:', err);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshJobs();
    }
  }, [isAuthenticated]);

  /**
   * Accepts a job request, transitions status, and refreshes metrics
   */
  const acceptJob = (jobId: string): ServiceRequest | undefined => {
    const job = requests.find(r => r.id === jobId);
    if (!job) return undefined;

    const acceptedJob: ServiceRequest = {
      ...job,
      status: 'accepted',
      acceptedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setActiveJob(acceptedJob);
    setRequests(prev => prev.filter(r => r.id !== jobId));

    // Optimistic count adjustment
    setDashboardCounts(prev => ({
      ...prev,
      assigned: Math.max(0, prev.assigned - 1),
      acceptReject: Math.max(0, prev.acceptReject - 1),
      inProgress: prev.inProgress + 1,
    }));

    jobsApi.acceptJob(jobId).catch(err => {
      console.warn('[JobContext] jobsApi.acceptJob warning:', err);
    });

    return acceptedJob;
  };

  /**
   * Declines a job request and updates metric counters
   */
  const rejectJob = (jobId: string, reason = 'Declined by service partner') => {
    setRequests(prev => prev.filter(r => r.id !== jobId));
    setDashboardCounts(prev => ({
      ...prev,
      assigned: Math.max(0, prev.assigned - 1),
      acceptReject: Math.max(0, prev.acceptReject - 1),
    }));

    jobsApi.declineJob(jobId, reason).catch(err => {
      console.warn('[JobContext] jobsApi.declineJob warning:', err);
    });
  };

  /**
   * Completes an active job, records completion, and updates counts
   */
  const completeJob = (
    jobId: string,
    notes = 'Work completed successfully',
  ): ServiceRequest | undefined => {
    const target =
      activeJob && activeJob.id === jobId
        ? activeJob
        : requests.find(r => r.id === jobId);
    if (!target) return undefined;

    const finished: ServiceRequest = {
      ...target,
      status: 'completed',
      completedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setCompletedJobs(prev => [finished, ...prev]);
    setActiveJob(null);

    // Optimistic count adjustment
    setDashboardCounts(prev => ({
      ...prev,
      inProgress: Math.max(0, prev.inProgress - 1),
      completed: prev.completed + 1,
      pending: Math.max(0, prev.pending - 1),
    }));

    jobsApi.completeJob(jobId, notes).catch(err => {
      console.warn('[JobContext] jobsApi.completeJob warning:', err);
    });

    return finished;
  };

  return (
    <JobContext.Provider
      value={{
        requests,
        activeJob,
        completedJobs,
        acceptJob,
        rejectJob,
        completeJob,
        setActiveJobDirectly: setActiveJob,
        refreshJobs,
        dashboardCounts,
      }}>
      {children}
    </JobContext.Provider>
  );
};

export const useJobs = () => {
  const context = useContext(JobContext);
  if (!context) {
    throw new Error('useJobs must be used within a JobProvider');
  }
  return context;
};

export default JobContext;
