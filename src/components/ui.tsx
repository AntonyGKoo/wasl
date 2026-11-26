"use client";
import { linkFields, linkLabel, tidyLink, type LinkField } from "@/lib/links";
import { dialogOpened } from "@/lib/history";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type ButtonHTMLAttributes,
} from "react";
import { ArrowUpRight, ChevronDown, LoaderCircle, X } from "lucide-react";
import {
  fieldLabels,
  profileFields,
  type Profile,
  type ProfileField,
} from "@/lib/types";
import { initials } from "@/lib/client";
export function Button({
  children,
  busy,
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  busy?: boolean;
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  return (
    <button
      {...props}
      disabled={props.disabled || busy}
      className={`button ${variant} ${className}`}
    >
      {busy ? <LoaderCircle size={17} className="spin" /> : null}
      {children}
    </button>
  );
}
// The LinkedIn and Instagram marks (the icon set has no brand icons).
export function LinkedInMark({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.6h.06c.53-.95 1.83-1.95 3.76-1.95 4.02 0 4.38 2.5 4.38 5.75v5.6h-4v-4.96c0-1.18-.02-2.7-1.7-2.7-1.7 0-1.96 1.28-1.96 2.61v5.05H9.5v-11Z" />
    </svg>
  );
}
export function InstagramMark({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
    </svg>
  );
}
export function Avatar({
  name,
  size = "normal",
  color = "ocean",
  photo,
}: {
  name: string;
  size?: "normal" | "large";
  color?: string;
  photo?: string;
}) {
  return (
    <span
      className={`avatar ${size} ${color} ${photo ? "photo" : ""}`}
      aria-hidden="true"
    >
      {photo ? <img src={photo} alt="" /> : initials(name)}
    </span>
  );
}
export function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark" aria-hidden="true">
        <img src="/wasl-logo.png" alt="" width={75} height={75} />
      </span>
      wasl
      <span className="arabic" lang="ar">
        وصل
      </span>
    </span>
  );
}
export function Notice({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  return (
    <div
      className={`notice ${error ? "error" : ""}`}
      role={error ? "alert" : "status"}
    >
      {children}
    </div>
  );
}
export function Modal({
  title,
  description,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // On a laptop the first field is ready to type in. On a phone that would throw the keyboard
    // over half the dialog before the person has read it, so the dialog itself takes the focus.
    const touch = window.matchMedia?.("(pointer: coarse)").matches;
    const focus = () =>
      (touch
        ? ref.current
        : ref.current?.querySelector<HTMLElement>(
            "input:not(:disabled),select,textarea",
          ) || ref.current?.querySelector<HTMLElement>("button")
      )?.focus();
    focus();
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") closeRef.current();
      if (e.key !== "Tab") return;
      const items = Array.from(
        ref.current?.querySelectorAll<HTMLElement>(
          "button:not(:disabled),input:not(:disabled),textarea,select,a[href]",
        ) || [],
      ).filter((el) => el.offsetParent !== null);
      const first = items[0],
        last = items.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
    document.addEventListener("keydown", key);
    // the phone's Back button (or a back swipe) closes the dialog instead of leaving Wasl
    const closed = dialogOpened(() => closeRef.current());
    return () => {
      document.removeEventListener("keydown", key);
      closed();
      document.body.style.overflow = before;
      previous?.focus();
    };
  }, []);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`modal ${wide ? "wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        ref={ref}
      >
        <header className="modal-heading">
          <div>
            <h2>{title}</h2>
            {description ? <p>{description}</p> : null}
          </div>
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
const isLink = (field: string): field is LinkField =>
  (linkFields as string[]).includes(field);
export function ProfileFields({
  value,
  onChange,
  compact = false,
}: {
  value: Profile;
  onChange: (value: Profile) => void;
  compact?: boolean;
}) {
  const fields = compact
    ? profileFields.filter((f) => f !== "bio")
    : profileFields;
  // Links and "about" are filled in less often: they wait behind "More details" (opened
  // already when one has a value), so the form fits a phone without endless scrolling.
  const extra: ProfileField[] = ["linkedin", "instagram", "website", "bio"];
  const [more, setMore] = useState(() => extra.some((f) => value[f]));
  const shown = more ? fields : fields.filter((f) => !extra.includes(f));
  return (
    <div className="form-grid">
      {shown.map((field: ProfileField) => (
        <label key={field} className={field === "bio" ? "span-2" : ""}>
          <span>
            {fieldLabels[field]}
            {field === "name" ? " *" : ""}
          </span>
          {field === "bio" ? (
            <textarea
              value={value[field]}
              maxLength={1500}
              onChange={(e) => onChange({ ...value, [field]: e.target.value })}
            />
          ) : (
            <input
              value={value[field]}
              required={field === "name"}
              type={
                field === "email" ? "email" : field === "phone" ? "tel" : "text"
              }
              // links are typed the way people say them; leaving the box completes them
              inputMode={isLink(field) ? "url" : undefined}
              autoCapitalize={isLink(field) ? "none" : undefined}
              autoCorrect={isLink(field) ? "off" : undefined}
              spellCheck={isLink(field) ? false : undefined}
              placeholder={
                field === "linkedin"
                  ? "linkedin.com/in/your-name"
                  : field === "instagram"
                    ? "@yourname"
                    : field === "website"
                      ? "yoursite.com"
                      : ""
              }
              onBlur={
                isLink(field)
                  ? (e) =>
                      onChange({
                        ...value,
                        [field]: tidyLink(field, e.target.value),
                      })
                  : undefined
              }
              maxLength={
                field === "name"
                  ? 100
                  : field === "phone"
                    ? 50
                    : field === "email"
                      ? 254
                      : 200
              }
              onChange={(e) => onChange({ ...value, [field]: e.target.value })}
            />
          )}
        </label>
      ))}
      {more ? null : (
        <button
          type="button"
          className="more-fields span-2"
          onClick={() => setMore(true)}
        >
          <ChevronDown size={16} /> More details
          <span>LinkedIn, Instagram, website, about</span>
        </button>
      )}
    </div>
  );
}
export function ProfileLinks({ profile }: { profile: Partial<Profile> }) {
  const links = [
    profile.email
      ? { label: profile.email, href: `mailto:${profile.email}` }
      : null,
    profile.phone
      ? {
          label: profile.phone,
          href: `tel:${profile.phone.replace(/[^+\d]/g, "")}`,
        }
      : null,
    ...(["linkedin", "instagram", "website"] as const)
      .filter((key) => profile[key] && /^https?:\/\//i.test(profile[key]!))
      // the account by name: "LinkedIn · antonygu", "Instagram · @antony.gu", "mysite.dev"
      .map((key) => ({
        label: linkLabel(key, profile[key]!),
        href: profile[key]!,
      })),
  ].filter((v): v is { label: string; href: string } => !!v);
  return (
    <div className="profile-links">
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          target={link.href.startsWith("http") ? "_blank" : undefined}
          rel="noopener noreferrer"
        >
          {link.label}
          <ArrowUpRight size={15} />
        </a>
      ))}
    </div>
  );
}
