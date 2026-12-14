import { usePageCopy } from './use-page-copy';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { PublicLayout } from './public-shell';
import { publicWrite } from './api';

function MailIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function ShieldCheckIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function SmartphoneIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
      <path d="M12 18h.01" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export function WorldMapBackground() {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none flex items-center justify-center select-none">
      {/* Ambient background glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[340px] bg-teal/15 rounded-full blur-3xl -z-10" />
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[200px] bg-gold/15 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[220px] bg-teal/10 rounded-full blur-3xl -z-10" />

      {/* Stylized World Map with Global Fellowship Nodes */}
      <svg
        viewBox="0 0 1000 460"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-w-6xl object-contain opacity-75 select-none scale-105"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="mapHubGlowTeal" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0d9488" stopOpacity="0.8" />
            <stop offset="60%" stopColor="#0d9488" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#0d9488" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="mapHubGlowGold" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#d97706" stopOpacity="0.85" />
            <stop offset="60%" stopColor="#d97706" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="mapArcGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0d9488" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#d97706" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#0d9488" stopOpacity="0.6" />
          </linearGradient>
          <linearGradient id="continentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#111e38" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#0d9488" stopOpacity="0.18" />
          </linearGradient>
        </defs>

        {/* Global Coordinate Grids */}
        <g stroke="#111e38" strokeWidth="0.8" strokeDasharray="4 6" opacity="0.25">
          <line x1="40" y1="230" x2="960" y2="230" />
          <line x1="40" y1="140" x2="960" y2="140" />
          <line x1="40" y1="320" x2="960" y2="320" />
          <line x1="240" y1="40" x2="240" y2="420" />
          <line x1="500" y1="40" x2="500" y2="420" />
          <line x1="760" y1="40" x2="760" y2="420" />
        </g>

        {/* Continents / Landmass Shapes */}
        {/* North America */}
        <path
          d="M110 85 Q 170 65 245 80 Q 285 95 265 145 Q 235 165 210 210 Q 185 245 165 225 Q 145 190 120 150 Q 95 120 110 85 Z"
          fill="url(#continentGradient)"
          stroke="#0d9488"
          strokeWidth="0.75"
          strokeOpacity="0.35"
        />
        {/* South America */}
        <path
          d="M225 245 Q 285 255 298 310 Q 275 375 250 425 Q 220 395 210 330 Q 210 275 225 245 Z"
          fill="url(#continentGradient)"
          stroke="#0d9488"
          strokeWidth="0.75"
          strokeOpacity="0.35"
        />
        {/* Europe / UK */}
        <path
          d="M440 80 Q 515 70 540 105 Q 520 145 475 145 Q 435 130 440 80 Z"
          fill="url(#continentGradient)"
          stroke="#0d9488"
          strokeWidth="0.75"
          strokeOpacity="0.35"
        />
        {/* Africa */}
        <path
          d="M455 165 Q 540 155 560 215 Q 550 305 505 355 Q 460 335 440 250 Q 430 195 455 165 Z"
          fill="url(#continentGradient)"
          stroke="#0d9488"
          strokeWidth="0.75"
          strokeOpacity="0.35"
        />
        {/* Asia */}
        <path
          d="M545 80 Q 675 60 800 95 Q 840 165 780 230 Q 695 220 635 190 Q 570 160 545 80 Z"
          fill="url(#continentGradient)"
          stroke="#0d9488"
          strokeWidth="0.75"
          strokeOpacity="0.35"
        />
        {/* Australia */}
        <path
          d="M735 305 Q 825 295 835 355 Q 795 405 730 380 Q 705 340 735 305 Z"
          fill="url(#continentGradient)"
          stroke="#0d9488"
          strokeWidth="0.75"
          strokeOpacity="0.35"
        />

        {/* Regional Hub Nodes & Glowing Rings */}
        {/* North America Hub */}
        <circle cx="210" cy="140" r="24" fill="url(#mapHubGlowTeal)" />
        <circle cx="210" cy="140" r="10" stroke="#0d9488" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.85" />
        <circle cx="210" cy="140" r="5" fill="#0d9488" />

        {/* UK / Europe Hub */}
        <circle cx="490" cy="115" r="24" fill="url(#mapHubGlowTeal)" />
        <circle cx="490" cy="115" r="10" stroke="#0d9488" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.85" />
        <circle cx="490" cy="115" r="5" fill="#0d9488" />

        {/* West Africa / Nigeria Hub */}
        <circle cx="480" cy="235" r="28" fill="url(#mapHubGlowGold)" />
        <circle cx="480" cy="235" r="12" stroke="#d97706" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.9" />
        <circle cx="480" cy="235" r="6" fill="#d97706" />

        {/* Asia Hub */}
        <circle cx="715" cy="155" r="24" fill="url(#mapHubGlowTeal)" />
        <circle cx="715" cy="155" r="10" stroke="#0d9488" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.85" />
        <circle cx="715" cy="155" r="5" fill="#0d9488" />

        {/* South America Hub */}
        <circle cx="265" cy="320" r="22" fill="url(#mapHubGlowTeal)" />
        <circle cx="265" cy="320" r="9" stroke="#0d9488" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.85" />
        <circle cx="265" cy="320" r="4.5" fill="#0d9488" />

        {/* Australia Hub */}
        <circle cx="780" cy="350" r="22" fill="url(#mapHubGlowTeal)" />
        <circle cx="780" cy="350" r="9" stroke="#0d9488" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.85" />
        <circle cx="780" cy="350" r="4.5" fill="#0d9488" />

        {/* Fellowship Connection Arcs */}
        <path
          d="M210 140 Q 350 55 490 115"
          stroke="url(#mapArcGradient)"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <path
          d="M490 115 Q 515 175 480 235"
          stroke="url(#mapArcGradient)"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <path
          d="M210 140 Q 320 210 480 235"
          stroke="url(#mapArcGradient)"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <path
          d="M490 115 Q 605 80 715 155"
          stroke="url(#mapArcGradient)"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <path
          d="M480 235 Q 635 275 780 350"
          stroke="url(#mapArcGradient)"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <path
          d="M210 140 Q 215 240 265 320"
          stroke="url(#mapArcGradient)"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
      </svg>
    </div>
  );
}

function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect width="14" height="14" x="8" y="8" rx="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/** One type scale for the page: Fredoka (the app's own face) for headings, the system face for reading. */
const sectionTitle = 'font-display text-3xl font-semibold leading-tight tracking-tight text-navy sm:text-4xl';
const fieldLabel = 'flex flex-col gap-2 text-sm font-semibold text-navy';
const fieldInput =
  'min-h-12 w-full rounded-xl border border-border bg-cream px-4 py-3 text-base font-normal text-navy placeholder:text-muted/80 transition-colors focus:border-teal focus:outline-none focus:ring-4 focus:ring-teal/15';

export function ContactPage({ content }: { content?: Record<string, string> } = {}) {
  const pageCopy = usePageCopy('contactPage', content);
  const navigate = useNavigate();

  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [group, setGroup] = useState('');
  const [role, setRole] = useState('Christian Youth Mentor / Leader');
  const [topic, setTopic] = useState('Study Pass & Code Setup');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [website, setWebsite] = useState('');

  const copyToClipboard = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopiedEmail(text);
    setTimeout(() => setCopiedEmail(null), 2500);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting || !name.trim() || !email.trim() || !message.trim()) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      await publicWrite('/api/contact', { name, email, group, role, topic, message, website });
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'We could not send your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const faqs = usePageCopy('faq').items;

  const channels = [
    { icon: <UsersIcon />, tile: 'bg-teal-tint text-teal', title: pageCopy['youthCirclesStudyGroups'], body: pageCopy['passCodesMultigroupSetupYouthCircleOnboarding'], email: pageCopy['fellowshipEmail'] },
    { icon: <SmartphoneIcon />, tile: 'bg-gold/20 text-navy', title: pageCopy['appTechSupport'], body: pageCopy['deviceSyncBarcodeScanAssistanceAppBugs'], email: pageCopy['supportEmail'] },
    { icon: <ShieldCheckIcon />, tile: 'bg-forest/15 text-forest', title: pageCopy['safeguardingPrivacy'], body: pageCopy['parentalConsentCoppaInquiriesDataErasure'], email: pageCopy['safetyEmail'] },
    { icon: <MailIcon />, tile: 'bg-teal-tint text-teal', title: pageCopy['supportSponsorship'], body: pageCopy['ministrySponsorshipCurriculumSuggestionsPartnerships'], email: pageCopy['sponsorshipEmail'] },
  ];

  return (
    <PublicLayout activeTab="contact">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/60 px-5 pb-16 pt-20 sm:px-8 sm:pb-24 sm:pt-28">
        <WorldMapBackground />

        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal/20 bg-teal-tint px-4 py-1.5 text-sm font-semibold text-teal">
            <MailIcon />
            <span>{pageCopy['contactFellowshipSupport']}</span>
          </div>

          <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-navy sm:text-6xl">{pageCopy['wereHereToHelp']}</h1>

          <p className="max-w-2xl text-base leading-relaxed text-text-2 sm:text-lg">{pageCopy['haveQuestionsAboutBringingTeenBibleAdventures']}</p>
        </div>
      </section>

      {/* Direct contact channels */}
      <section className="border-b border-border/60 bg-surface px-5 py-16 sm:px-8 sm:py-20">
        <ul className="mx-auto grid max-w-6xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {channels.map((channel, index) => (
            <li key={`${index}-${channel.email}`} className="flex flex-col gap-5 rounded-2xl border border-border/80 bg-cream p-6 sm:p-7">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${channel.tile}`}>{channel.icon}</div>
              <div className="flex flex-col gap-2">
                <h3 className="font-display text-xl font-semibold leading-snug text-navy">{channel.title}</h3>
                <p className="text-[15px] leading-relaxed text-text-2">{channel.body}</p>
              </div>
              <div className="mt-auto flex flex-col gap-1 border-t border-border/60 pt-4">
                <span className="break-all text-sm font-semibold text-navy">{channel.email}</span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(channel.email)}
                  className="-mx-1 inline-flex min-h-11 w-fit cursor-pointer items-center gap-1.5 rounded-lg px-1 text-sm font-semibold text-teal transition-colors hover:text-navy focus-visible:outline-2 focus-visible:outline-teal"
                >
                  <CopyIcon />
                  <span>{copiedEmail === channel.email ? '✓ Copied!' : 'Click to copy email'}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Form and FAQ */}
      <section className="bg-cream px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Contact form */}
          <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs sm:p-10 lg:col-span-7">
            <h2 className={sectionTitle}>{pageCopy['sendUsAMessage']}</h2>
            <p className="mt-3 text-base leading-relaxed text-text-2">{pageCopy['fillOutTheFormBelowAndOur']}</p>

            {submitted ? (
              <div className="mt-8 flex flex-col items-center gap-4 rounded-2xl border border-forest/30 bg-sage p-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-forest text-white">
                  <CheckIcon />
                </div>
                <h3 className="font-display text-xl font-semibold text-forest">{pageCopy['messageSentSuccessfully']}</h3>
                <p className="max-w-md text-[15px] leading-relaxed text-navy">{pageCopy['thankYouForReachingOut']}{' '}<strong>{name}</strong>{pageCopy['aConfirmationHasBeenNotedFor']}{' '}<strong>{email}</strong>{pageCopy['ourTeamWillReviewYourInquiryRegarding']}<em>{topic}</em>{pageCopy['shortly']}</p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage('');
                  }}
                  className="mt-1 min-h-11 cursor-pointer rounded-xl border border-forest/20 bg-white px-5 text-sm font-semibold text-forest transition-colors hover:bg-forest/10"
                >{pageCopy['sendAnotherMessage']}</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-6">
                {/* Honeypot: hidden from people and assistive tech; bots fill it in. */}
                <input
                  type="text"
                  name="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="sr-only"
                />
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-5">
                  <label className={fieldLabel}>
                    <span>{pageCopy['yourName']}</span>
                    <input type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={pageCopy['namePlaceholder']} className={fieldInput} />
                  </label>

                  <label className={fieldLabel}>
                    <span>{pageCopy['emailAddress']}</span>
                    <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={pageCopy['emailPlaceholder']} className={fieldInput} />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-5">
                  <label className={fieldLabel}>
                    <span>{pageCopy['yourRole']}</span>
                    <select value={role} onChange={(e) => setRole(e.target.value)} className={fieldInput}>
                      <option>{pageCopy['christianYouthMentorLeader']}</option>
                      <option>{pageCopy['parentGuardian']}</option>
                      <option>{pageCopy['teenStudent']}</option>
                      <option>{pageCopy['familyStudyCircleHost']}</option>
                      <option>{pageCopy['christianEducatorTeacher']}</option>
                      <option>{pageCopy['otherFellowshipPartner']}</option>
                    </select>
                  </label>

                  <label className={fieldLabel}>
                    <span>{pageCopy['groupStudyCircleOptional']}</span>
                    <input type="text" value={group} onChange={(e) => setGroup(e.target.value)} placeholder={pageCopy['groupPlaceholder']} className={fieldInput} />
                  </label>
                </div>

                <label className={fieldLabel}>
                  <span>{pageCopy['inquiryTopic']}</span>
                  <select value={topic} onChange={(e) => setTopic(e.target.value)} className={fieldInput}>
                    <option>{pageCopy['studyCirclePassCodeSetup']}</option>
                    <option>{pageCopy['supportSponsorshipInquiries']}</option>
                    <option>{pageCopy['mobileAppHelpTroubleshooting']}</option>
                    <option>{pageCopy['safeguardingParentalConsent']}</option>
                    <option>{pageCopy['bibleCurriculumPuzzleIdeas']}</option>
                    <option>{pageCopy['otherQuestions']}</option>
                  </select>
                </label>

                <label className={fieldLabel}>
                  <span>{pageCopy['message']}</span>
                  <textarea required rows={6} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={pageCopy['messagePlaceholder']} className={`${fieldInput} resize-y leading-relaxed`} />
                </label>

                {submitError && (
                  <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{submitError}</p>
                )}
                <div className="flex flex-col-reverse gap-4 border-t border-border/60 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-sm text-muted">{pageCopy['requiredFields']}</span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-12 cursor-pointer rounded-xl bg-teal px-8 text-base font-semibold text-white shadow-xs transition-colors hover:bg-teal/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal disabled:opacity-50"
                  >
                    {submitting ? 'Sending...' : 'Send Message →'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* FAQ */}
          <div className="flex flex-col gap-8 lg:col-span-5">
            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-teal">{pageCopy['quickAnswers']}</span>
              <h2 className={sectionTitle}>{pageCopy['frequentlyAskedQuestions']}</h2>
            </div>

            <div className="flex flex-col gap-3">
              {faqs.map((faq, idx) => (
                <details key={idx} open={idx === 0} className="group rounded-2xl border border-border/80 bg-surface open:shadow-2xs">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 focus-visible:outline-2 focus-visible:outline-teal [&::-webkit-details-marker]:hidden">
                    <h3 className="font-display text-lg font-medium leading-snug text-navy">{faq.q}</h3>
                    <span className="shrink-0 text-teal transition-transform group-open:rotate-180"><ChevronIcon /></span>
                  </summary>
                  <p className="px-5 pb-5 text-[15px] leading-relaxed text-text-2">{faq.a}</p>
                </details>
              ))}
            </div>

            {/* Explore quests */}
            <div className="flex flex-col gap-4 rounded-2xl bg-navy p-7 sm:p-8">
              <h3 className="font-display text-xl font-semibold text-white">{pageCopy['readyToBeginYourAdventure']}</h3>
              <p className="text-[15px] leading-relaxed text-cream/80">{pageCopy['explore52WeeklyGuidedBibleQuestsWith']}</p>
              <button
                type="button"
                onClick={() => navigate('/#quests')}
                className="mt-2 min-h-12 cursor-pointer rounded-xl bg-gold px-5 text-center text-base font-semibold text-navy transition-colors hover:bg-gold/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >{pageCopy['exploreWeeklyQuests']}</button>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
