import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  width?: "normal" | "wide";
  returnFocusTo?: HTMLElement | null;
  returnFocusToRef?: { current: HTMLElement | null };
}

export function Modal({ title, onClose, children, footer, width = "normal", returnFocusTo, returnFocusToRef }: ModalProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);
  const openerRef = useRef<HTMLElement | null>(null);

  if (openerRef.current === null && typeof document !== "undefined") {
    openerRef.current = returnFocusToRef?.current ?? returnFocusTo ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
  }

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    const focusableSelector = "button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])";
    const focusables = () => [...(dialog?.querySelectorAll<HTMLElement>(focusableSelector) ?? [])]
      .filter((element) => element.getAttribute("aria-hidden") !== "true" && element.offsetParent !== null);
    const initialFocus = dialog?.querySelector<HTMLElement>("[data-dialog-initial-focus]") ?? focusables()[0] ?? dialog;
    initialFocus?.focus();

    const manageDialogKeys = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const elements = focusables();
      if (!elements.length) {
        event.preventDefault();
        dialog?.focus();
        return;
      }
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", manageDialogKeys);
    return () => {
      document.removeEventListener("keydown", manageDialogKeys);
      const focusTarget = returnFocusToRef?.current ?? openerRef.current;
      if (focusTarget?.isConnected) focusTarget.focus({ preventScroll: true });
    };
  }, []);

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section ref={dialogRef} className={`modal-window modal-${width}`} role="dialog" aria-modal="true" aria-labelledby="modal-title" tabIndex={-1}>
        <header className="modal-header">
          <h2 id="modal-title">{title}</h2>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog">
            <X size={18} />
          </button>
        </header>
        <div className="modal-content">{children}</div>
        {footer && <footer className="modal-footer">{footer}</footer>}
      </section>
    </div>
  );
}
