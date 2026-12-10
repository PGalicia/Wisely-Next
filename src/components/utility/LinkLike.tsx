/**
 * Imports
 */
// React
import React from "react";

/**
 * Props typing
 */
interface LinkLikeProps {
  tag: 'a' | 'button',
  text: string,
  extraProperties?: { [key: string]: unknown },
  isDanger?: boolean
}

// Quiet, link-styled control. 44px tall hit area on touch screens, 24px minimum elsewhere.
export default function LinkLike({ text, tag, extraProperties = {}, isDanger = false }: LinkLikeProps) {
  return React.createElement(
    tag,
    {
      className: `inline-flex items-center min-h-11 md:min-h-6 px-1 -mx-1 uppercase font-mono underline ${isDanger ? 'text-danger font-bold' : 'text-link'} underline-offset-2 transition-colors duration-150 hover:text-black rounded`,
      ...(tag === 'button' ? { type: 'button' } : {}),
      ...extraProperties
    },
    text
  );
}
