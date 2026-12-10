'use client';
/**
 * Imports
 */
// Components
import { XMarkIcon } from '@heroicons/react/24/outline';

// React
import { useEffect, useId, useRef } from 'react';

/**
 * Props typing
 */
interface ModalDefaultProps {
  children: React.ReactNode;
  onCloseClick: () => void;
  isFull?: boolean;
  modalTitle: string;
  /** For confirmations: the dialog's description element. */
  describedById?: string;
  role?: 'dialog' | 'alertdialog';
}

/**
 * Native <dialog> opened with showModal(): focus moves in, the page behind is inert, Esc closes.
 * Focus goes back to whatever opened it when it unmounts.
 */
export default function ModalDefault({
  children,
  isFull = false,
  onCloseClick,
  modalTitle,
  describedById,
  role = 'dialog',
}: ModalDefaultProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // Captured on first render, before focus moves into the dialog (survives StrictMode's double effect)
  const openerRef = useRef<HTMLElement | null>(typeof document !== 'undefined' ? document.activeElement as HTMLElement : null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      const opener = openerRef.current;
      if (dialog?.isConnected) return; // StrictMode re-run: the dialog is still on the page
      if (opener && opener.isConnected) opener.focus();
      else document.querySelector<HTMLElement>('[data-focus-fallback]')?.focus();
    };
  }, []);

  // Esc fires "cancel": close through our state instead of letting the browser close it
  function onCancel(event: React.SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    onCloseClick();
  }

  // Click on the backdrop (the dialog element itself, outside its content) closes it
  function onDialogClick(event: React.MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) onCloseClick();
  }

  const shape = isFull
    ? 'w-full h-[100dvh] max-w-none max-h-none m-0 md:m-auto md:h-auto md:max-h-[calc(100dvh-4rem)] md:max-w-xl md:rounded-3xl'
    : 'w-full max-w-none m-0 mt-auto rounded-t-3xl md:m-auto md:max-w-md md:rounded-3xl';

  return (
    <dialog
      ref={dialogRef}
      role={role === 'alertdialog' ? 'alertdialog' : undefined}
      aria-labelledby={titleId}
      aria-describedby={describedById}
      onCancel={onCancel}
      onClick={onDialogClick}
      className={`bg-offWhite p-0 text-black u-slideUp overflow-y-auto ${shape}`}
    >
      <div className="flex justify-between items-center gap-4 px-5 pt-5 pb-3">
        <h2 id={titleId} className="text-2xl font-bold">{modalTitle}</h2>
        <button
          type="button"
          aria-label="Close"
          className="shrink-0 size-11 md:size-9 grid place-items-center border border-black bg-white rounded-md transition-colors duration-150 hover:bg-black/10"
          onClick={onCloseClick}
        >
          <XMarkIcon className="size-5" aria-hidden="true" />
        </button>
      </div>

      {children}
    </dialog>
  );
}
