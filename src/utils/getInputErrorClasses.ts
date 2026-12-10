export default function getInputErrorClasses(isErrorShowing: boolean) {
  return isErrorShowing
    ? 'border-danger border-2 u-shake'
    : 'border-fieldBorder';
}

// Shared field look: 16px text on phones (no iOS zoom), 14px from md up; visible focus ring.
export const FIELD_CLASSES = 'block w-full bg-white placeholder:text-black/55 border rounded-md text-base md:text-sm px-3 py-2 min-h-11 transition-colors duration-150 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black focus:border-black';
