import type { BadgeTone } from '@/components/ui/Badge';
import type {
  DeclineReason,
  HoldReason,
  MaintenanceRequest,
  RequestAction,
  RequestPriority,
  RequestStatus,
} from '@/types/maintenance';

/** Integer values of the `Maintenance::Request#status` enum; Ransack filters need these. */
export const STATUS_CODES: Record<RequestStatus, number> = {
  requested: 0,
  in_progress: 1,
  cancelled: 2,
  resolved: 3,
  reopen: 4,
  closed: 5,
  draft: 6,
  acknowledged: 7,
  assigned: 8,
  on_hold: 9,
  accepted: 10,
};

export const PRIORITY_CODES: Record<RequestPriority, number> = {
  low: 0,
  normal: 1,
  high: 2,
  urgent: 3,
};

export const TODO_STATUSES: RequestStatus[] = ['requested', 'acknowledged', 'assigned', 'accepted', 'reopen'];

export const OPEN_STATUSES: RequestStatus[] = [...TODO_STATUSES, 'in_progress', 'on_hold'];

/** All open, plus resolved jobs that stay visible until the resident confirms. */
const OPEN_LIST_STATUSES: RequestStatus[] = [...OPEN_STATUSES, 'resolved'];

export const DECLINE_REASONS: DeclineReason[] = ['busy', 'not_my_skill', 'off_duty', 'other'];

export const HOLD_REASONS: HoldReason[] = [
  'awaiting_parts',
  'awaiting_resident_response',
  'awaiting_vendor_visit',
];

export type StatusFilter = 'open' | 'todo' | 'breached' | 'priority' | RequestStatus;

export const STATUS_FILTERS: StatusFilter[] = [
  'open',
  'todo',
  'priority',
  'breached',
  'requested',
  'acknowledged',
  'assigned',
  'accepted',
  'in_progress',
  'on_hold',
  'reopen',
  'resolved',
];

const statusCodes = (statuses: readonly RequestStatus[]) => statuses.map((s) => STATUS_CODES[s]);

/** Ransack query params for a list filter. Home counts use the same queries. */
export function statusQuery(
  filter: StatusFilter,
): Record<string, number | boolean | number[]> {
  if (filter === 'open') {
    return { 'q[status_in][]': statusCodes(OPEN_LIST_STATUSES) };
  }
  if (filter === 'todo') {
    return { 'q[status_in][]': statusCodes(TODO_STATUSES) };
  }
  if (filter === 'breached') {
    return {
      'q[status_in][]': statusCodes(OPEN_STATUSES),
      'q[sla_breached_eq]': true,
    };
  }
  if (filter === 'priority') {
    return {
      'q[status_in][]': statusCodes(OPEN_STATUSES),
      'q[priority_in][]': [PRIORITY_CODES.high, PRIORITY_CODES.urgent],
    };
  }
  return { 'q[status_eq]': STATUS_CODES[filter] };
}

/**
 * Steps the staff app offers. Narrower than the API state machine: a job only
 * shows the action for the step it is on.
 */
const TRANSITIONS: Record<RequestAction, RequestStatus[]> = {
  acknowledge: ['requested'],
  accept: ['assigned'],
  decline: ['assigned'],
  start: ['accepted'],
  hold: ['in_progress'],
  resume: ['on_hold'],
  resolve: ['in_progress'],
};

/** Assignment and signed-in technician, used to choose the reopen step. */
export type StaffActionContext = {
  assignedUserId?: number | null;
  staffId?: number | null;
};

function assignedToTechnician(context?: StaffActionContext): boolean {
  return (
    context?.staffId != null &&
    context.assignedUserId != null &&
    context.assignedUserId === context.staffId
  );
}

export function canPerform(
  action: RequestAction,
  status: RequestStatus,
  context?: StaffActionContext,
): boolean {
  if (status === 'reopen') {
    return action === 'start' && assignedToTechnician(context);
  }
  return TRANSITIONS[action].includes(status);
}

export function availableActions(
  status: RequestStatus,
  context?: StaffActionContext,
): RequestAction[] {
  return (Object.keys(TRANSITIONS) as RequestAction[]).filter((action) =>
    canPerform(action, status, context),
  );
}

/** The single next step a technician most likely wants for this status. */
export function primaryAction(
  status: RequestStatus,
  context?: StaffActionContext,
): RequestAction | null {
  if (status === 'in_progress') return 'resolve';
  if (status === 'on_hold') return 'resume';
  if (status === 'assigned') return 'accept';
  if (status === 'accepted') return 'start';
  if (status === 'requested') return 'acknowledge';
  if (status === 'reopen') return assignedToTechnician(context) ? 'start' : null;
  return null;
}

export function secondaryActions(
  status: RequestStatus,
  context?: StaffActionContext,
): RequestAction[] {
  const primary = primaryAction(status, context);
  return availableActions(status, context).filter((action) => action !== primary);
}

export function statusTone(status: RequestStatus): BadgeTone {
  switch (status) {
    case 'resolved':
    case 'closed':
      return 'success';
    case 'accepted':
    case 'in_progress':
      return 'info';
    case 'on_hold':
    case 'reopen':
      return 'warning';
    case 'cancelled':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function priorityTone(priority?: RequestPriority | null): BadgeTone {
  if (priority === 'urgent') return 'danger';
  if (priority === 'high') return 'warning';
  return 'neutral';
}

export function isOpenStatus(status: RequestStatus) {
  return OPEN_STATUSES.includes(status);
}

/** SLA is breached when the API says so, or the resolution deadline has passed on an open ticket. */
export function isSlaBreached(request: MaintenanceRequest, now = Date.now()): boolean {
  if (request.sla_breached) return true;
  if (!isOpenStatus(request.status) || !request.sla_resolution_due_at) return false;
  const due = Date.parse(request.sla_resolution_due_at);
  return Number.isFinite(due) && due < now;
}

export function locationLabel(request: MaintenanceRequest): string {
  const unit = request.maintainable;
  const parts = [unit?.unit_no || unit?.name, unit?.building?.name, request.property?.name].filter(
    (part): part is string => Boolean(part && String(part).trim()),
  );
  return Array.from(new Set(parts)).join(' · ');
}
