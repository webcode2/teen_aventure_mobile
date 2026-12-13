import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

const apiMock = vi.fn();
const loginMock = vi.fn();
vi.mock('./api', () => ({
  api: (...args: unknown[]) => apiMock(...args),
  login: (...args: unknown[]) => loginMock(...args),
  forgotPassword: vi.fn(),
  resetPassword: vi.fn(),
}));
import { LoginPage } from './auth-pages';

type Options = Record<string, (value?: string) => void> & { sitekey?: string; action?: string };
let rendered: Options | null = null;
const reset = vi.fn();

beforeEach(() => {
  vi.stubEnv('DEV', false);
  rendered = null;
  reset.mockReset();
  loginMock.mockReset();
  apiMock.mockReset();
  // Stand-in for Cloudflare's script: records the options and lets the test fire its callbacks.
  window.turnstile = {
    render: (_el, options) => { rendered = options as Options; return 'widget-1'; },
    reset,
    remove: vi.fn(),
  };
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); delete window.turnstile; });

function fill() {
  fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'admin@askadonai.com' } });
  fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'a-strong-password' } });
}

it('signs in as before when the API reports the check is off', async () => {
  apiMock.mockResolvedValue({ siteKey: null });
  loginMock.mockResolvedValue({});
  render(<MemoryRouter><LoginPage /></MemoryRouter>);
  await waitFor(() => expect(apiMock).toHaveBeenCalledWith('/api/auth/turnstile'));
  fill();
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  await waitFor(() => expect(loginMock).toHaveBeenCalledWith('admin@askadonai.com', 'a-strong-password', undefined));
  expect(rendered).toBeNull();
});

it('renders the check for the staff-login action and only lets sign-in through with its token', async () => {
  apiMock.mockResolvedValue({ siteKey: '0x4AAAAAAATestSiteKey' });
  loginMock.mockResolvedValue({});
  render(<MemoryRouter><LoginPage /></MemoryRouter>);
  await waitFor(() => expect(rendered).not.toBeNull());
  expect(rendered!.sitekey).toBe('0x4AAAAAAATestSiteKey');
  expect(rendered!.action).toBe('staff-login');

  fill();
  const button = screen.getByRole('button', { name: 'Complete the check above' });
  expect((button as HTMLButtonElement).disabled).toBe(true);

  act(() => rendered!.callback('token-123'));
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  await waitFor(() => expect(loginMock).toHaveBeenCalledWith('admin@askadonai.com', 'a-strong-password', 'token-123'));
});

it('asks for a fresh check after a failed sign-in, because tokens work once', async () => {
  apiMock.mockResolvedValue({ siteKey: '0x4AAAAAAATestSiteKey' });
  loginMock.mockRejectedValue(new Error('Invalid credentials'));
  render(<MemoryRouter><LoginPage /></MemoryRouter>);
  await waitFor(() => expect(rendered).not.toBeNull());
  fill();
  act(() => rendered!.callback('token-123'));
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  await screen.findByText('Invalid credentials');
  expect(reset).toHaveBeenCalledWith('widget-1');
  expect(screen.getByRole('button', { name: 'Complete the check above' })).toBeTruthy();
});

it('says so when the human check cannot load', async () => {
  apiMock.mockRejectedValue(new Error('offline'));
  render(<MemoryRouter><LoginPage /></MemoryRouter>);
  await screen.findByText(/Could not load the human check/);
});
