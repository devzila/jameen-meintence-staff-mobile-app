import { parseTaskLink, readTaskLinkParams, taskRoute } from '@/lib/taskLink';

describe('parseTaskLink', () => {
  it('reads an email https task link', () => {
    expect(
      parseTaskLink('https://maintenance.jameen.com/task/42?company-slug=suncity&source=email'),
    ).toEqual({ requestId: '42', companySlug: 'suncity', source: 'email' });
  });

  it('reads a WhatsApp https task link on staging', () => {
    expect(
      parseTaskLink(
        'https://maintenance-staging.jameen.com/task/7?company-slug=demo&source=whatsapp',
      ),
    ).toEqual({ requestId: '7', companySlug: 'demo', source: 'whatsapp' });
  });

  it('reads the custom-scheme fallback and existing request paths', () => {
    expect(parseTaskLink('jameen-maintenance://task/15?source=sms')).toEqual({
      requestId: '15',
      companySlug: null,
      source: 'sms',
    });
    expect(parseTaskLink('/maintenance/requests/9')).toEqual({
      requestId: '9',
      companySlug: null,
      source: 'unknown',
    });
  });

  it('rejects an invalid task id', () => {
    expect(parseTaskLink('https://maintenance.jameen.com/task/abc')).toBeNull();
    expect(parseTaskLink('https://maintenance.jameen.com/reset-password')).toBeNull();
  });
});

describe('readTaskLinkParams', () => {
  it('builds a request route from numeric params', () => {
    expect(readTaskLinkParams({ id: '12', 'company-slug': 'Suncity', source: 'push' })).toEqual({
      requestId: '12',
      companySlug: 'suncity',
      source: 'push',
    });
    expect(taskRoute('12')).toBe('/requests/12');
  });

  it('rejects a missing or invalid id', () => {
    expect(readTaskLinkParams({ id: 'nope' })).toBeNull();
  });
});
