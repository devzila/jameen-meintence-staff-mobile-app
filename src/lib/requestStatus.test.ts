import {
  availableActions,
  PRIORITY_CODES,
  priorityTone,
  reporterLabel,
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

describe('request transitions mirror the API state machine', () => {
  it('keeps API transitions on a new request but only surfaces Start in the UI', () => {
    expect(availableActions('requested')).toEqual(['acknowledge', 'start', 'resolve']);
    expect(primaryAction('requested')).toBe('start');
    expect(secondaryActions('requested')).toEqual([]);
  });

  it('surfaces Done and Pause while work is in progress', () => {
    expect(availableActions('in_progress')).toEqual(['hold', 'resolve']);
    expect(primaryAction('in_progress')).toBe('resolve');
    expect(secondaryActions('in_progress')).toEqual(['hold']);
  });

  it('surfaces Resume only while on hold', () => {
    expect(availableActions('on_hold')).toEqual(['resume', 'resolve']);
    expect(primaryAction('on_hold')).toBe('resume');
    expect(secondaryActions('on_hold')).toEqual([]);
  });

  it('allows hold from assigned at the API layer but not acknowledge', () => {
    expect(canPerform('hold', 'assigned')).toBe(true);
    expect(canPerform('acknowledge', 'assigned')).toBe(false);
  });

  it('has no actions on terminal statuses', () => {
    for (const status of ['resolved', 'closed', 'cancelled'] as const) {
      expect(availableActions(status)).toEqual([]);
      expect(primaryAction(status)).toBeNull();
      expect(secondaryActions(status)).toEqual([]);
    }
  });
});

describe('statusQuery', () => {
  it('sends the integer enum value for a single status', () => {
    expect(statusQuery('on_hold')).toEqual({ 'q[status_eq]': 9 });
  });

  it('sends every open status for the open filter', () => {
    expect(statusQuery('open')).toEqual({ 'q[status_in][]': [0, 7, 8, 10, 4, 1, 9] });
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

it('supports Emergency without renumbering existing priorities', () => {
  expect(PRIORITY_CODES).toEqual({ low: 0, normal: 1, high: 2, urgent: 3, emergency: 4 });
  expect(priorityTone('emergency')).toBe('danger');
});

it('offers Take/Pass on Assigned and Start only on Accepted', () => {
  expect(primaryAction('assigned')).toBe('accept');
  expect(secondaryActions('assigned')).toEqual(['decline']);
  expect(canPerform('accept', 'assigned')).toBe(true);
  expect(canPerform('decline', 'assigned')).toBe(true);
  expect(canPerform('start', 'assigned')).toBe(true);
  expect(canPerform('hold', 'assigned')).toBe(true);
  expect(canPerform('resolve', 'assigned')).toBe(true);
  expect(canPerform('accept', 'accepted')).toBe(false);
  expect(canPerform('decline', 'accepted')).toBe(false);
  expect(primaryAction('accepted')).toBe('start');
  expect(secondaryActions('accepted')).toEqual([]);
  expect(statusQuery('accepted')).toEqual({ 'q[status_eq]': 10 });
});

it('uses the actual reporter and never substitutes the resident for an unavailable recorded reporter', () => {
  const legacy = { id: 1, status: 'requested', title: 'Leak', created_by: { id: 2, name: 'Flat resident' } } as MaintenanceRequest;
  expect(reporterLabel(legacy, 'Unknown')).toBe('Flat resident');
  expect(reporterLabel({ ...legacy, reporter: { id: 3, type: 'Actor', name: 'Gate staff' } }, 'Unknown')).toBe('Gate staff');
  expect(reporterLabel({ ...legacy, reporter: { id: 3, type: 'Actor', name: null } }, 'Unknown')).toBe('Unknown');
});
