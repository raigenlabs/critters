import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { SponsorApplicationDraft } from "../data/sponsors";
import { PixelIcon } from "./PixelPrimitives";

interface SponsorClaimModalProps {
  readonly slotId: string | null;
  readonly onClose: () => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  url?: string;
}

function clearFieldError(prev: FormErrors, field: keyof FormErrors): FormErrors {
  if (!prev[field]) return prev;
  const next = { ...prev };
  delete next[field];
  return next;
}

const INITIAL_DRAFT = {
  name: "",
  email: "",
  url: "",
  message: "",
};

function validateDraft(values: typeof INITIAL_DRAFT): FormErrors {
  const errors: FormErrors = {};
  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim();
  const trimmedUrl = values.url.trim();

  if (!trimmedName) {
    errors.name = "Please enter your name or brand name.";
  }

  if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!trimmedUrl) {
    errors.url = "Please enter your website or social profile URL.";
  } else {
    try {
      const parsed = new URL(trimmedUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        errors.url = "URL must start with https:// or http://.";
      }
    } catch {
      errors.url = "Please enter a valid URL (e.g. https://example.com).";
    }
  }

  return errors;
}

/**
 * Sponsor details modal opened from available community sponsor blocks.
 * Checkout handoff is intentionally decoupled for future payment integration.
 */
export function SponsorClaimModal({ slotId, onClose }: SponsorClaimModalProps) {
  const titleId = useId();
  const descId = useId();
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const [values, setValues] = useState(INITIAL_DRAFT);
  const [errors, setErrors] = useState<FormErrors>({});
  const [handoffDraft, setHandoffDraft] = useState<SponsorApplicationDraft | null>(null);

  const isOpen = slotId !== null;

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (slotId !== null) {
      setErrors({});
      setHandoffDraft(null);
    }
  }, [slotId]);

  if (!isOpen || !slotId) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateDraft(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    // Future payment integration point: pass `draft` to real checkout session creator.
    const draft: SponsorApplicationDraft = {
      slotId,
      name: values.name.trim(),
      email: values.email.trim(),
      url: values.url.trim(),
      message: values.message.trim(),
    };
    setHandoffDraft(draft);
  };

  return (
    <div
      className="sponsor-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="os-window sponsor-modal-window"
      >
        <div className="os-titlebar dark">
          <div className="os-title-left">
            <span className="os-title-square" aria-hidden="true" />
            <span className="os-title-text">claim_spot.exe</span>
          </div>
          <button
            type="button"
            className="sponsor-modal-close"
            onClick={onClose}
            aria-label="Close sponsor form"
          >
            <PixelIcon name="close" size={14} color="currentColor" />
          </button>
        </div>

        <div className="os-body sponsor-modal-body">
          <h3 id={titleId} className="sponsor-modal-heading">
            claim your spot
          </h3>
          <p id={descId} className="sponsor-modal-copy">
            Share your details below—they will be used to set up your public sponsor profile on
            the supporter row.
          </p>

          {handoffDraft ? (
            <div className="sponsor-handoff-box" role="status">
              <div className="sponsor-handoff-title">checkout integration pending</div>
              <p className="sponsor-handoff-text">
                Your details for <strong>{handoffDraft.name}</strong> are ready, and payment
                checkout will be connected here next. No charge has been made.
              </p>
              <div className="sponsor-handoff-actions">
                <button
                  type="button"
                  className="px-btn px-btn-sm px-btn-white"
                  onClick={() => setHandoffDraft(null)}
                >
                  edit details
                </button>
                <button type="button" className="px-btn px-btn-sm" onClick={onClose}>
                  close
                </button>
              </div>
            </div>
          ) : (
            <form className="sponsor-form" onSubmit={handleSubmit} noValidate>
              <div className="pg-control-group">
                <label className="pg-label" htmlFor="sponsor-name">
                  <span>name / brand *</span>
                </label>
                <input
                  ref={nameInputRef}
                  id="sponsor-name"
                  type="text"
                  required
                  className="pg-input"
                  placeholder="e.g. Pixel Studio"
                  value={values.name}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, name: e.target.value }));
                    if (errors.name) setErrors((prev) => clearFieldError(prev, "name"));
                  }}
                />
                {errors.name && <p className="sponsor-field-error">{errors.name}</p>}
              </div>

              <div className="pg-control-group">
                <label className="pg-label" htmlFor="sponsor-email">
                  <span>email address *</span>
                </label>
                <input
                  id="sponsor-email"
                  type="email"
                  required
                  className="pg-input"
                  placeholder="you@example.com"
                  value={values.email}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, email: e.target.value }));
                    if (errors.email) setErrors((prev) => clearFieldError(prev, "email"));
                  }}
                />
                {errors.email && <p className="sponsor-field-error">{errors.email}</p>}
              </div>

              <div className="pg-control-group">
                <label className="pg-label" htmlFor="sponsor-url">
                  <span>website or social url *</span>
                </label>
                <input
                  id="sponsor-url"
                  type="url"
                  required
                  className="pg-input"
                  placeholder="https://github.com/yourhandle"
                  value={values.url}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, url: e.target.value }));
                    if (errors.url) setErrors((prev) => clearFieldError(prev, "url"));
                  }}
                />
                {errors.url && <p className="sponsor-field-error">{errors.url}</p>}
              </div>

              <div className="pg-control-group">
                <label className="pg-label" htmlFor="sponsor-message">
                  <span>short message (optional)</span>
                </label>
                <textarea
                  id="sponsor-message"
                  rows={3}
                  className="pg-input sponsor-textarea"
                  placeholder="Say hello or share what you're building..."
                  value={values.message}
                  onChange={(e) => setValues((prev) => ({ ...prev, message: e.target.value }))}
                />
              </div>

              <button type="submit" className="px-btn px-btn-sm sponsor-submit-btn">
                Proceed to checkout
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
