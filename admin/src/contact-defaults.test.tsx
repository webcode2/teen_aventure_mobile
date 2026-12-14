import { act, cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, expect, it, vi } from 'vitest';
import { ContactPage } from './pages-contact';
import { publicApi } from './api';

vi.mock('./public-shell', () => ({ PublicLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock('./api', () => ({ publicApi: vi.fn(), publicWrite: vi.fn() }));
afterEach(() => { cleanup(); vi.mocked(publicApi).mockReset(); });

it('shows the askadonai.com defaults until the CMS answers, then the saved addresses', async () => {
  const pending: Array<(value: unknown) => void> = [];
  vi.mocked(publicApi).mockImplementation(() => new Promise(resolve => { pending.push(resolve); }) as never);
  render(<MemoryRouter><ContactPage /></MemoryRouter>);

  expect(screen.getByText('fellowship@askadonai.com')).toBeTruthy();
  expect(screen.getByText('safety@askadonai.com')).toBeTruthy();
  expect(screen.getAllByText('support@askadonai.com')).toHaveLength(2);

  const cms = { contactPage: { fellowshipEmail: 'groups@example.org', supportEmail: 'help@example.org', safetyEmail: 'safe@example.org', sponsorshipEmail: 'give@example.org' } };
  await act(async () => { pending.forEach(resolve => resolve(cms)); });

  expect(await screen.findByText('groups@example.org')).toBeTruthy();
  expect(screen.getByText('help@example.org')).toBeTruthy();
  expect(screen.getByText('safe@example.org')).toBeTruthy();
  expect(screen.getByText('give@example.org')).toBeTruthy();
  expect(screen.queryByText('fellowship@askadonai.com')).toBeNull();
});

it('keeps the askadonai.com defaults when the CMS cannot be reached', async () => {
  vi.mocked(publicApi).mockRejectedValue(new Error('offline'));
  render(<MemoryRouter><ContactPage /></MemoryRouter>);
  await Promise.resolve();
  expect(screen.getByText('fellowship@askadonai.com')).toBeTruthy();
});
