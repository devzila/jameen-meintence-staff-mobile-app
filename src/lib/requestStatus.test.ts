import {
  STATUS_FILTERS,
  availableActions,
  canPerform,
  isSlaBreached,
  locationLabel,
  primaryAction,
  secondaryActions,
  statusQuery,
} from '@/lib/requestStatus';
import type { MaintenanceRequest } from '@/types/maintenance';

function request(overrides: Partial<MaintenanceRequest> = {}): MaintenanceRequest {
  return { id: 1, title: 'Leaking tap', status: 'requested', ...overrides };
}

describe('request actions follow the current step', () => {
  it('offers only acknowledge on a new request', () => {
    expect(availableActions('requested')).toEqual(['acknowledge']);
    expect(primaryAction('requested')).toBe('acknowledge');
    expect(secondaryActions('requested')).toEqual([]);
    expect(canPerform('start', 'requested')).toBe(false);
  });

  it('offers start immediately when a reopened request is still assigned to the technician', () => {
    const assigned = { assignedUserId: 7, staffId: 7 };
    expect(availableActions('reopen', assigned)).toEqual(['start']);
    expect(primaryAction('reopen', assigned)).toBe('start');
    expect(secondaryActions('reopen', assigned)).toEqual([]);
    expect(canPerform('acknowledge', 'reopen', assigned)).toBe(false);
    expect(canPerform('accept', 'reopen', assigned)).toBe(false);
  });

  it('waits for office assignment when a reopened request has no technician', () => {
    expect(availableActions('reopen')).toEqual([]);
    expect(primaryAction('reopen')).toBeNull();
    expect(availableActions('reopen', { assignedUserId: null, staffId: 7 })).toEqual([]);
    expect(primaryAction('reopen', { assignedUserId: null, staffId: 7 })).toBeNull();
    expect(canPerform('acknowledge', 'reopen', { assignedUserId: null, staffId: 7 })).toBe(false);
    expect(canPerform('start', 'reopen', { assignedUserId: null, staffId: 7 })).toBe(false);
  });

  it('does not start a reopened request assigned to another technician', () => {
    const other = { assignedUserId: 9, staffId: 7 };
    expect(availableActions('reopen', other)).toEqual([]);
    expect(primaryAction('reopen', other)).toBeNull();
  });

  it('offers take and pass on a new job', () => {
    expect(availableActions('assigned')).toEqual(['accept', 'decline']);
    expect(primaryAction('assigned')).toBe('accept');
    expect(secondaryActions('assigned')).toEqual(['decline']);
    expect(canPerform('start', 'assigned')).toBe(false);
    expect(canPerform('hold', 'assigned')).toBe(false);
    expect(canPerform('resolve', 'assigned')).toBe(false);
  });

  it('offers only start once the job is on the technician list', () => {
    expect(availableActions('accepted')).toEqual(['start']);
    expect(primaryAction('accepted')).toBe('start');
    expect(secondaryActions('accepted')).toEqual([]);
  });

  it('waits for assignment after acknowledge', () => {
    expect(availableActions('acknowledged')).toEqual([]);
    expect(primaryAction('acknowledged')).toBeNull();
  });

  it('only allows hold and resolve while work is in progress', () => {
    expect(availableActions('in_progress')).toEqual(['hold', 'resolve']);
    expect(primaryAction('in_progress')).toBe('resolve');
    expect(secondaryActions('in_progress')).toEqual(['hold']);
  });

  it('only resumes a request on hold', () => {
    expect(availableActions('on_hold')).toEqual(['resume']);
    expect(primaryAction('on_hold')).toBe('resume');
    expect(secondaryActions('on_hold')).toEqual([]);
    expect(canPerform('resolve', 'on_hold')).toBe(false);
  });

  it('has no actions on terminal statuses', () => {
    for (const status of ['resolved', 'closed', 'cancelled'] as const) {
      expect(availableActions(status)).toEqual([]);
      expect(primaryAction(status)).toBeNull();
    }
  });
});

describe('statusQuery', () => {
  it('sends the integer enum value for a single status', () => {
    expect(statusQuery('on_hold')).toEqual({ 'q[status_eq]': 9 });
    expect(statusQuery('accepted')).toEqual({ 'q[status_eq]': 10 });
  });

  it('lists On my list after New job and keeps it inside All open', () => {
    expect(STATUS_FILTERS.indexOf('accepted')).toBe(STATUS_FILTERS.indexOf('assigned') + 1);
    expect(statusQuery('open')['q[status_in][]']).toContain(10);
  });

  it('keeps resolved requests on All open until the resident confirms', () => {
    expect(statusQuery('open')).toEqual({ 'q[status_in][]': [0, 7, 8, 10, 4, 1, 9, 3] });
    expect(statusQuery('todo')['q[status_in][]']).not.toContain(3);
    expect(statusQuery('breached')['q[status_in][]']).not.toContain(3);
    expect(statusQuery('priority')['q[status_in][]']).not.toContain(3);
  });

  it('matches the home counts for to do, breached, and high priority', () => {
    expect(statusQuery('todo')).toEqual({ 'q[status_in][]': [0, 7, 8, 10, 4] });
    expect(statusQuery('breached')).toEqual({
      'q[status_in][]': [0, 7, 8, 10, 4, 1, 9],
      'q[sla_breached_eq]': true,
    });
    expect(statusQuery('priority')).toEqual({
      'q[status_in][]': [0, 7, 8, 10, 4, 1, 9],
      'q[priority_in][]': [2, 3],
    });
    expect(STATUS_FILTERS).toEqual([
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
    ]);
  });
});

describe('isSlaBreached', () => {
  const now = Date.parse('2026-10-26T10:00:00Z');

  it('trusts the API flag', () => {
    expect(isSlaBreached(request({ sla_breached: true }), now)).toBe(true);
  });

  it('flags open requests past their resolution deadline', () => {
    expect(isSlaBreached(request({ sla_resolution_due_at: '2026-10-26T09:00:00Z' }), now)).toBe(
      true,
    );
    expect(isSlaBreached(request({ sla_resolution_due_at: '2026-10-26T11:00:00Z' }), now)).toBe(
      false,
    );
  });

  it('ignores deadlines on resolved requests', () => {
    expect(
      isSlaBreached(
        request({ status: 'resolved', sla_resolution_due_at: '2026-10-26T09:00:00Z' }),
        now,
      ),
    ).toBe(false);
  });
});

describe('locationLabel', () => {
  it('joins unit, building and property without duplicates', () => {
    expect(
      locationLabel(
        request({
          maintainable: { id: 3, unit_no: 'A-101', building: { id: 2, name: 'Tower A' } },
          property: { id: 1, name: 'Suncity' },
        }),
      ),
    ).toBe('A-101 · Tower A · Suncity');
    expect(locationLabel(request({ property: { id: 1, name: 'Suncity' } }))).toBe('Suncity');
  });
});
