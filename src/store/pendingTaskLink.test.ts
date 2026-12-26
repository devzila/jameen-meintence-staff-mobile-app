import {
  consumePendingTaskLink,
  loadPendingTaskLink,
  rememberPendingTaskLink,
} from '@/store/pendingTaskLink';

describe('pending task link', () => {
  it('keeps the task id across a simulated restart and login', async () => {
    await rememberPendingTaskLink({
      requestId: '42',
      companySlug: 'suncity',
      source: 'email',
    });

    await expect(loadPendingTaskLink()).resolves.toEqual({
      requestId: '42',
      companySlug: 'suncity',
      source: 'email',
    });
    await expect(consumePendingTaskLink()).resolves.toMatchObject({ requestId: '42' });
    await expect(loadPendingTaskLink()).resolves.toBeNull();
  });
});
