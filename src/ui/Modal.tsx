import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const MODAL_STACK: symbol[] = [];

interface ModalProps {
  labelledBy: string;
  onClose: () => void;
  shouldCloseOnEscape?: () => boolean;
  children: ReactNode;
  className?: string;
  backdropClassName?: string;
  testId?: string;
}

/**
 * Accessible modal shell: role=dialog, aria-modal, focus trap, Escape to close,
 * body scroll lock, focus restored to the trigger on unmount. Rendered in a portal so
 * fixed positioning is never trapped by animated ancestors; only the topmost nested
 * modal reacts to Escape and Tab.
 */
export function Modal({ labelledBy, onClose, shouldCloseOnEscape, children, className, backdropClassName, testId }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const tokenRef = useRef<symbol>(Symbol('modal'));
  const onCloseRef = useRef(onClose);
  const shouldCloseOnEscapeRef = useRef(shouldCloseOnEscape);
  onCloseRef.current = onClose;
  shouldCloseOnEscapeRef.current = shouldCloseOnEscape;

  useEffect(() => {
    const token = tokenRef.current;
    const dialog = dialogRef.current;
    const previous = document.activeElement as HTMLElement | null;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    MODAL_STACK.push(token);
    const isTop = () => MODAL_STACK[MODAL_STACK.length - 1] === token;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    dialog?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isTop()) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (shouldCloseOnEscapeRef.current?.() === false) return;
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !dialog) return;
      const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.getAttribute('aria-hidden') !== 'true' && (el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement),
      );
      if (items.length === 0) {
        e.preventDefault();
        dialog.focus();
        return;
      }
      const active = document.activeElement;
      const idx = items.indexOf(active as HTMLElement);
      if (e.shiftKey) {
        if (idx <= 0) {
          e.preventDefault();
          items[items.length - 1].focus();
        }
      } else if (idx === -1 || idx === items.length - 1) {
        e.preventDefault();
        items[0].focus();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      const idx = MODAL_STACK.indexOf(token);
      if (idx !== -1) MODAL_STACK.splice(idx, 1);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);

  const backdropClass = `modal-backdrop ${backdropClassName ?? ''}`.trim();
  return createPortal(
    <div
      className={backdropClass}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && MODAL_STACK[MODAL_STACK.length - 1] === tokenRef.current) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={className ?? 'settings-modal'}
        data-testid={testId}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
