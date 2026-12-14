import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

const apiMock = vi.fn();
const publicWriteMock = vi.fn();
const pastorLoginMock = vi.fn();
vi.mock('./api', async () => {
  const actual = await vi.importActual<typeof import('./api')>('./api');
  return {
    ...actual,
    api: (...args: unknown[]) => apiMock(...args),
    publicApi: vi.fn(async () => ({})),
    publicWrite: (...args: unknown[]) => publicWriteMock(...args),
    pastorLogin: (...args: unknown[]) => pastorLoginMock(...args),
    getApplicantToken: () => null,
  };
});
vi.mock('./public-shell', async () => {
  const actual = await vi.importActual<typeof import('./public-shell')>('./public-shell');
  return { ...actual, PublicLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div> };
});
import { ChurchApplyPage } from './pages-church-apply';

type Options = Record<string, (value?: string) => void> & { sitekey?: string; action?: string };
let rendered: Options | null = null;
const reset = vi.fn();

beforeEach(() => {
  rendered = null;
  reset.mockReset(); apiMock.mockReset(); publicWriteMock.mockReset(); pastorLoginMock.mockReset();
  // Stand-in for Cloudflare's script: records the options and lets the test fire its callbacks.
  window.turnstile = { render: (_el, options) => { rendered = options as Options; return 'widget-1'; }, reset, remove: vi.fn() };
});
afterEach(() => { cleanup(); delete window.turnstile; });

async function fill() {
  fireEvent.change(await screen.findByPlaceholderText('leader@ministry.org'), { target: { value: 'leader@church.org' } });
  fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'a-strong-password' } });
}

it('signs in as before when the API reports the check is off', async () => {
  apiMock.mockImplementation(async (path: string) => (path === '/api/auth/turnstile' ? { siteKey: null } : {}));
  publicWriteMock.mockResolvedValue({ token: 'applicant' });
  render(<MemoryRouter><ChurchApplyPage /></MemoryRouter>);
  await fill();
  fireEvent.click(screen.getByRole('button', { name: 'Enter ministry' }));
  await waitFor(() => expect(publicWriteMock).toHaveBeenCalledWith('/api/church-applications/session', { email: 'leader@church.org', password: 'a-strong-password' }));
  expect(rendered).toBeNull();
});

it('draws the ministry-login check under the password and sends a fresh token to each sign-in route', async () => {
  apiMock.mockImplementation(async (path: string) => (path === '/api/auth/turnstile' ? { siteKey: '0x4AAAAAAATestSiteKey' } : {}));
  publicWriteMock.mockRejectedValue(new Error('Invalid credentials'));
  pastorLoginMock.mockResolvedValue({ token: 't', user: { churchId: 'c1' } });
  render(<MemoryRouter><ChurchApplyPage /></MemoryRouter>);
  await fill();
  await waitFor(() => expect(rendered).not.toBeNull());
  expect(rendered!.action).toBe('ministry-login');
  expect((screen.getByRole('button', { name: 'Enter ministry' }) as HTMLButtonElement).disabled).toBe(true);

  act(() => rendered!.callback('token-1'));
  fireEvent.click(screen.getByRole('button', { name: 'Enter ministry' }));
  await waitFor(() => expect(publicWriteMock).toHaveBeenCalledWith('/api/church-applications/session', { email: 'leader@church.org', password: 'a-strong-password', turnstileToken: 'token-1' }));
  // The applicant route spent token-1, so the leader route waits for the widget's next token.
  await waitFor(() => expect(reset).toHaveBeenCalled());
  expect(pastorLoginMock).not.toHaveBeenCalled();
  act(() => rendered!.callback('token-2'));
  await waitFor(() => expect(pastorLoginMock).toHaveBeenCalledWith('leader@church.org', 'a-strong-password', 'token-2'));
});
