/** Logo if /public/brand/logo.svg exists, otherwise the حصاد text wordmark. */
export function Wordmark({ compact }: { compact?: boolean }) {
  if (__HAS_LOGO__) {
    return (
      <div className="flex flex-col items-center gap-2">
        <img src="/brand/logo.svg" alt="حصاد" className={compact ? 'h-12' : 'h-20'} draggable={false} />
        {!compact && <WordmarkText small />}
      </div>
    )
  }
  return <WordmarkText small={compact} />
}

function WordmarkText({ small }: { small?: boolean }) {
  return (
    <div className="flex flex-col items-center leading-none text-maroon">
      <span className={`ar font-[900] ${small ? 'text-[44px]' : 'text-[58px]'} -mb-1`}>حصاد</span>
      <span className="en-display mt-2 text-[10.5px] tracking-[0.18em]">Hassad</span>
      <span className="en-text mt-1 text-[8.5px] font-semibold uppercase tracking-[0.22em] opacity-70">Coffee Roastery</span>
    </div>
  )
}
