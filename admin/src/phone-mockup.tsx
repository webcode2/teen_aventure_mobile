/**
 * A modern Android phone around a real app screenshot (900 x 2000, Android status bar included):
 * flat metal band, slim even bezels, a small centred punch-hole camera, buttons on the right.
 * Sizes are in cqw (percent of the phone's width) so the proportions hold at every size.
 */
export function PhoneMockup({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`relative [container-type:inline-size] ${className}`}>
      {/* Power key and volume rocker on the right edge */}
      <span aria-hidden className="absolute -right-[0.9cqw] top-[22%] h-[7%] w-[1.6cqw] rounded-r-[1cqw] bg-[#3c434e]" />
      <span aria-hidden className="absolute -right-[0.9cqw] top-[32%] h-[13%] w-[1.6cqw] rounded-r-[1cqw] bg-[#3c434e]" />
      {/* Metal band */}
      <div className="relative rounded-[9cqw] bg-[linear-gradient(135deg,#6f7884_0%,#2c323b_30%,#1b1f26_55%,#2c323b_80%,#7c8591_100%)] p-[1cqw] shadow-[0_30px_45px_-18px_rgba(20,70,150,0.5)]">
        {/* Black glass with slim, even bezels */}
        <div className="rounded-[8cqw] bg-black p-[2.2cqw]">
          <div className="relative overflow-hidden rounded-[6cqw] bg-navy">
            <img src={src} alt={alt} width={900} height={2000} decoding="async" className="block h-auto w-full" />
            {/* Punch-hole front camera */}
            <span aria-hidden className="absolute left-1/2 top-[1.6cqw] h-[4.2cqw] w-[4.2cqw] -translate-x-1/2 rounded-full bg-black shadow-[inset_0_0_0_0.6cqw_#14181f]" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Mirror reflection on a glossy floor (Chromium and Safari; elsewhere there is simply none). */
const reflect = '[-webkit-box-reflect:below_10px_linear-gradient(transparent_78%,rgba(255,255,255,0.28))]';

/**
 * The splash screen and the home screen standing on a glossy floor in an A: bottoms apart,
 * tops leaning in until they touch, both screens facing the viewer, with a blue glow behind.
 */
export function AppShowcase({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`relative mx-auto w-full ${compact ? 'max-w-[320px] pb-24 pt-6' : 'max-w-[480px] pb-24 pt-8 sm:pb-32'}`}>
      {/* Blue glow behind the devices */}
      <div aria-hidden className="absolute left-1/2 top-[40%] h-[78%] w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(37,99,179,0.35),rgba(21,154,156,0.14)_55%,transparent)] blur-2xl" />

      <div className="relative flex items-end justify-center gap-[22%]">
        <PhoneMockup
          src="/app/splash.webp"
          alt="The app's splash screen: the Teen Bible Adventures logo"
          className={`relative z-0 w-[44%] origin-bottom rotate-[8deg] ${reflect}`}
        />
        <PhoneMockup
          src="/app/home.webp"
          alt="The home screen with this week's quest: videos, quiz and puzzle"
          className={`relative z-10 w-[44%] origin-bottom -rotate-[8deg] ${reflect}`}
        />
      </div>

      {/* Contact shadow where the phones meet the floor */}
      <div aria-hidden className={`absolute left-1/2 h-6 w-[62%] -translate-x-1/2 rounded-[50%] bg-navy/30 blur-xl ${compact ? 'bottom-[4.5rem]' : 'bottom-16 sm:bottom-24'}`} />
    </div>
  );
}
