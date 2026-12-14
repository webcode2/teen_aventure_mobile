import { useContext, type FormEvent, type ReactNode } from 'react';
import { PublicCopy } from './public-shell';
import { mergeCms } from './cms-fields';
import { DEFAULT_MINISTRY_COPY } from './ministry-copy';
import { PasswordInput, Alert, Button } from './ui';
import { MINISTRY_LOGIN_ACTION, useTurnstile } from './turnstile';

function useMinistryCopy() {
  return mergeCms(DEFAULT_MINISTRY_COPY, useContext(PublicCopy)?.ministryPage);
}

export function MinistryIntro() {
  const copy = useMinistryCopy();
  return <div data-cms-section="ministryPage" className="lg:col-span-7 flex flex-col">
    <div className="inline-flex w-fit items-center gap-2 rounded-full border border-gold/40 bg-gold/15 px-3.5 py-1.5 text-xs font-bold text-navy"><span>{copy.badge}</span></div>
    <h1 className="mt-6 font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold tracking-tight text-navy leading-[1.08] text-balance">{copy.title}</h1>
    <p className="mt-6 max-w-xl text-base sm:text-lg text-muted leading-relaxed">{copy.description}</p>
    <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-5">{copy.features.map((feature, index) => <div key={index} className="flex flex-col gap-2 p-5 sm:p-6 rounded-2xl bg-surface border border-border/80 shadow-2xs">
      <span className="text-sm font-bold text-teal">{feature.title}</span>
      <p className="text-sm text-muted leading-relaxed">{feature.description}</p>
    </div>)}</div>
  </div>;
}

export function MinistryGateway({ email = '', password = '', onEmail, onPassword, handleLogin, loginBusy = false, loginError = null, preview = false }: {
  email?: string; password?: string; onEmail?: (value: string) => void; onPassword?: (value: string) => void;
  handleLogin?: (event: FormEvent<HTMLFormElement>, turnstile: ReturnType<typeof useTurnstile>) => void; loginBusy?: boolean; loginError?: string | null; preview?: boolean;
}) {
  const copy = useMinistryCopy();
  const human = useTurnstile(MINISTRY_LOGIN_ACTION);
  return (
        <div className="max-w-6xl mx-auto w-full px-5 py-14 sm:px-8 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <MinistryIntro />
          {/* Right: Pastoral & Leadership Sign In Card */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="bg-surface border border-border rounded-2xl p-6 sm:p-10 shadow-card flex flex-col gap-7">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-navy">{copy.signInTitle}</h2>
                <p className="text-sm text-muted mt-2 leading-relaxed">
                  {copy.signInDescription}
                </p>
              </div>

              {loginError ? <Alert kind="error">{loginError}</Alert> : null}

              <form onSubmit={event => { if (preview) event.preventDefault(); else handleLogin?.(event, human); }} className="flex flex-col gap-5">
                <label className="flex flex-col gap-2 text-sm font-semibold text-navy">
                  <span>{copy.emailLabel}</span>
                  <input
                    type="email"
                    autoComplete="email"
                    readOnly={preview}
                    required
                    value={email}
                    onChange={(e) => onEmail?.(e.target.value)}
                    placeholder={copy.emailPlaceholder}
                    className="w-full min-h-12 rounded-xl border border-border bg-cream px-4 py-3 text-base sm:text-sm font-normal text-navy focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
                  />
                </label>

                <label className="flex flex-col gap-2 text-sm font-semibold text-navy">
                  <span>{copy.passwordLabel}</span>
                  <PasswordInput
                    autoComplete="current-password"
                    readOnly={preview}
                    required
                    value={password}
                    onChange={(e) => onPassword?.(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-12 rounded-xl border border-border bg-cream px-4 py-3 text-base sm:text-sm font-normal text-navy focus:outline-none focus:ring-2 focus:ring-teal/30 focus:border-teal"
                  />
                </label>

                {!preview && <div ref={human.container} data-testid="ministry-turnstile" className={human.required ? 'min-h-[65px]' : 'hidden'} />}
                {!preview && human.loadError ? <Alert kind="error">{human.loadError}</Alert> : null}
                <Button size="lg" className="w-full mt-2 min-h-12" type="submit" disabled={loginBusy || (!preview && human.required && !human.token)}>
                  {loginBusy ? copy.busyLabel : copy.submitLabel}
                </Button>
                {preview && <button type="button" className="cursor-pointer min-h-11 text-center text-sm font-semibold text-teal">{copy.newAccountLabel}</button>}
              </form>
            </div>

          </div>
        </div>
  );
}

export function MinistryCopy({ children }: { children: (copy: typeof DEFAULT_MINISTRY_COPY) => ReactNode }) {
  return children(useMinistryCopy());
}
