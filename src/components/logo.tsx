/** The Wisely mark and name, linking home. Shared by the app header and the sign-in screen. */
export function Logo() {
  return (
    <a href="/" className="inline-flex items-center gap-2.5 rounded-lg text-ink">
      <svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32">
        <rect width="32" height="32" rx="9" fill="#0e0f0c" />
        <path d="M8 11l3.2 10h1.6L16 13.5 19.2 21h1.6L24 11" fill="none" stroke="#9fe870" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-xl leading-7 font-black tracking-[-0.02em]">Wisely</span>
    </a>
  )
}
