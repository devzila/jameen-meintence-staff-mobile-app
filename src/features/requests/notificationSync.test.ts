import { QueryClient, QueryObserver } from '@tanstack/react-query';
import { requestKeys } from './hooks';
import { refreshTicketNotification } from './notificationSync';

it('refetches active tickets, invalidates related inactive caches, and leaves unrelated data alone', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  let backendStatus = 'assigned';
  const query = {
    queryKey: requestKeys.detail('7'),
    queryFn: async () => ({ status: backendStatus }),
    staleTime: Infinity,
  };
  await client.fetchQuery(query);
  client.setQueryData(requestKeys.list('open'), { pages: [] });
  client.setQueryData(requestKeys.summary(), { count: 1 });
  client.setQueryData(requestKeys.updates('7'), []);
  client.setQueryData(['profile'], { name: 'Staff' });
  const observer = new QueryObserver(client, query);
  const unsubscribe = observer.subscribe(() => {});
  try {
    backendStatus = 'accepted';
    await refreshTicketNotification(client, {
      entity_type: 'Maintenance::Request',
      entity_id: 7,
      status: 'requested',
    });
    expect(client.getQueryData(requestKeys.detail('7'))).toEqual({ status: 'accepted' });
    expect(client.getQueryState(requestKeys.list('open'))?.isInvalidated).toBe(true);
    expect(client.getQueryState(requestKeys.summary())?.isInvalidated).toBe(true);
    expect(client.getQueryState(requestKeys.updates('7'))?.isInvalidated).toBe(true);
    expect(client.getQueryState(['profile'])?.isInvalidated).toBe(false);
  } finally {
    unsubscribe();
    client.clear();
  }
});

it('ignores unrelated notifications and contains refresh failures', async () => {
  const client = new QueryClient();
  const invalidate = jest
    .spyOn(client, 'invalidateQueries')
    .mockRejectedValue(new Error('Offline'));
  await refreshTicketNotification(client, { entity_type: 'Post', entity_id: 7 });
  expect(invalidate).not.toHaveBeenCalled();
  await expect(
    refreshTicketNotification(client, { url: '/maintenance/requests/7' }),
  ).resolves.toBeUndefined();
  expect(invalidate).toHaveBeenCalledTimes(1);
  client.clear();
});
