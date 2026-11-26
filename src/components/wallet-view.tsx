"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import QRCode from "qrcode";
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  ScanLine,
  Share2,
  Sparkles,
  Copy,
  CreditCard,
  Link2,
  Plus,
  QrCode,
  ShieldCheck,
  Trash2,
  Pencil,
  Globe,
  Mail,
  Phone,
} from "lucide-react";
import { api } from "@/lib/client";
import {
  cardFieldLabels,
  cardFields,
  cardKinds,
  kindLabels,
  type Capabilities,
  type Card,
  type CardField,
  type Profile,
  type ProfileField,
  type User,
} from "@/lib/types";
import {
  Avatar,
  Button,
  InstagramMark,
  LinkedInMark,
  Modal,
  Notice,
  ProfileFields,
} from "./ui";
import { ScanModal } from "./recall-view";
import { squarePhoto } from "@/lib/photo";
import { linkText } from "@/lib/links";
export function WalletView({
  cards,
  user,
  onChanged,
  onProfile,
  onScanCode,
  onScanCard,
  onOpenPerson,
}: {
  cards: Card[];
  user: User;
  onChanged: () => void;
  onProfile: () => void;
  onScanCode: () => void;
  // the other person has no Wasl: read their paper card instead
  onScanCard: () => void;
  // open someone whose card just came back in a swap
  onOpenPerson: (id: string) => void;
}) {
  const [editing, setEditing] = useState<Card | null | undefined>();
  const [sharing, setSharing] = useState<Card | null>(null);
  const [deleting, setDeleting] = useState<Card | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // The cards sit in a stack like a wallet: the one in front is the one you share, the others
  // show a strip with what they share. Tapping a strip brings that card to the front, and the
  // choice is remembered on this phone.
  const [frontId, setFrontId] = useState(() => {
    try {
      return localStorage.getItem("wasl.front-card") || "";
    } catch {
      return "";
    }
  });
  const front = cards.find((c) => c.id === frontId) || cards[0];
  const behind = cards.filter((c) => c.id !== front?.id);
  function bringForward(id: string) {
    setFrontId(id);
    try {
      localStorage.setItem("wasl.front-card", id);
    } catch {}
  }
  async function remove() {
    if (!deleting) return;
    setBusy(true);
    try {
      await api(`cards/${deleting.id}`, "DELETE");
      setDeleting(null);
      onChanged();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {/* Sharing is what this page is for, so "Share card" is the one filled button and, on a
          phone, the title row is kept short so it shows on the first screen. */}
      <section className="page-intro cards-intro">
        <div>
          <h1>My cards</h1>
          {/* on a phone the second sentence makes way for the cards (the Share dialog says it too) */}
          <p>
            Each card shares only what you switch on.
            <span className="intro-more"> Your notes are never on a card.</span>
          </p>
        </div>
        <Button variant="secondary" onClick={() => setEditing(null)}>
          <Plus size={17} /> Create a card
        </Button>
      </section>
      {error ? <Notice error>{error}</Notice> : null}
      {!cards.length ? (
        <div className="empty-state">
          <span className="empty-icon">
            <CreditCard size={32} />
          </span>
          <h3>A card for every side of you.</h3>
          <p>
            Start with a professional card. Add a social or event card whenever
            you want to share a different set of details.
          </p>
          <Button onClick={() => setEditing(null)}>
            <Plus size={16} /> Create your first card
          </Button>
        </div>
      ) : front ? (
        <section className="card-wallet">
          <div
            className="card-stack"
            style={{ paddingTop: `calc(var(--band) * ${behind.length})` }}
          >
            {behind.map((card, i) => (
              <button
                key={card.id}
                className={`stack-peek ${card.color}`}
                style={{ top: `calc(var(--band) * ${i})`, zIndex: i + 1 }}
                onClick={() => bringForward(card.id)}
                aria-label={`Show your ${card.label} card`}
              >
                <span className="peek-shares">
                  {card.fields.map((f) => shortField[f]).join(" · ")}
                </span>
                <span className="peek-name">{card.label}</span>
              </button>
            ))}
            <div
              className="stack-front"
              key={front.id}
              style={{ zIndex: behind.length + 1 }}
            >
              <CardFace card={front} profile={user.profile} />
            </div>
          </div>
          <div className="stack-details">
            <Button onClick={() => setSharing(front)}>
              <QrCode size={16} /> Share card
            </Button>
            <Button variant="secondary" onClick={() => setEditing(front)}>
              <Pencil size={15} /> Edit card
            </Button>
            <div className="wallet-card-info">
              <div>
                <h3>{front.label}</h3>
                <span>
                  Shares {front.fields.length} details ·{" "}
                  {front.token ? "link on" : "not shared yet"}
                  {behind.length ? " · tap a card above to switch" : ""}
                </span>
              </div>
              <button
                className="icon-button"
                aria-label={`Delete ${front.label}`}
                onClick={() => setDeleting(front)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </section>
      ) : null}
      {editing !== undefined ? (
        <CardForm
          card={editing || undefined}
          profile={user.profile}
          taken={cards.filter((c) => c.id !== editing?.id).map((c) => c.label)}
          onClose={() => setEditing(undefined)}
          onSaved={(saved) => {
            // a new card comes to the front, ready to share
            if (!editing) bringForward(saved.id);
            setEditing(undefined);
            onChanged();
          }}
        />
      ) : null}
      {sharing ? (
        <ShareModal
          card={sharing}
          onClose={() => setSharing(null)}
          onChanged={onChanged}
          onScanCode={() => {
            setSharing(null);
            onScanCode();
          }}
          onScanCard={() => {
            setSharing(null);
            onScanCard();
          }}
          onOpenPerson={(id) => {
            setSharing(null);
            onOpenPerson(id);
          }}
        />
      ) : null}
      {deleting ? (
        <Modal
          title={`Delete ${deleting.label}?`}
          description="Its sharing links will stop working. Other people may still have copies they already saved."
          onClose={() => setDeleting(null)}
        >
          <div className="form-actions">
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Keep card
            </Button>
            <Button variant="danger" busy={busy} onClick={remove}>
              Delete card
            </Button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
// The card as other people see it, used in the wallet and as a live preview while editing.
// Its foot spells out what the card shares: the email and phone, and the LinkedIn, Instagram
// and website accounts by name, so the owner sees at a glance what someone who scans it gets.
export function CardFace({
  card,
  profile,
}: {
  card: Pick<Card, "label" | "kind" | "color" | "fields">;
  profile: Partial<Profile>;
}) {
  const has = (f: CardField) => card.fields.includes(f);
  const shown = (f: ProfileField) => (has(f) ? profile[f] || "" : "");
  const work = [shown("title"), shown("company") || shown("university")].filter(
    Boolean,
  );
  const lines = [
    { icon: <Mail size={14} />, text: shown("email") },
    { icon: <Phone size={14} />, text: shown("phone") },
    {
      icon: <LinkedInMark size={14} />,
      text: linkText("linkedin", shown("linkedin")),
    },
    {
      icon: <InstagramMark size={14} />,
      text: linkText("instagram", shown("instagram")),
    },
    { icon: <Globe size={14} />, text: linkText("website", shown("website")) },
  ].filter((line) => line.text);
  // a card with no way to reach you on it says what it does share, in a word each
  const shares = card.fields
    .filter((f) => (f === "photo" ? profile.photo : profile[f]))
    .map((f) => shortField[f])
    .join(" · ");
  return (
    <div className={`digital-card ${card.color}`}>
      <div className="digital-card-top">
        <span className="mini-wordmark">wasl</span>
        <span>{card.label || kindLabels[card.kind]}</span>
      </div>
      {/* on a phone the photo sits beside the name, which leaves room for the details below */}
      <div className="digital-card-who">
        <Avatar
          name={profile.name || "You"}
          photo={has("photo") ? profile.photo : undefined}
        />
        <div>
          <h2>{profile.name || "Your name"}</h2>
          <p>{work.join(" · ")}</p>
        </div>
      </div>
      <div className="digital-card-bottom">
        {lines.length ? (
          <ul className="digital-card-lines" aria-label="Shared on this card">
            {lines.map((line) => (
              <li key={line.text}>
                {line.icon}
                <span>{line.text}</span>
              </li>
            ))}
          </ul>
        ) : (
          <span>{shares}</span>
        )}
        <QrCode size={26} />
      </div>
    </div>
  );
}
// what a card in the stack shares, in a word each
const shortField: Record<CardField, string> = {
  name: "Name",
  title: "Role",
  company: "Company",
  university: "University",
  email: "Email",
  phone: "Phone",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  website: "Website",
  bio: "About",
  photo: "Photo",
};
const kindHints: Record<Card["kind"], string> = {
  professional: "For work: your role, company and how to reach you.",
  event: "For events: share less, like your name and LinkedIn only.",
  social: "For friends: Instagram instead of your work email.",
  team: "For your team or club: what your teammates need.",
};
// each type has its own colour to start with (like the mockup), so cards can be told apart
const kindColors: Record<Card["kind"], Card["color"]> = {
  professional: "ocean",
  event: "violet",
  social: "coral",
  team: "ink",
};
const kindFields: Record<Card["kind"], CardField[]> = {
  professional: [
    "name",
    "title",
    "company",
    "email",
    "phone",
    "linkedin",
    "photo",
  ],
  event: ["name", "title", "company", "linkedin", "photo"],
  social: ["name", "instagram", "photo"],
  team: ["name", "title", "email", "phone", "photo"],
};
function CardForm({
  card,
  profile,
  taken = [],
  onClose,
  onSaved,
}: {
  card?: Card;
  profile: Profile;
  // names of the other cards, so a new one isn't called the same
  taken?: string[];
  onClose: () => void;
  onSaved: (card: Card) => void;
}) {
  const [label, setLabel] = useState(card?.label || "");
  const [kind, setKind] = useState<Card["kind"]>(card?.kind || "professional");
  const [color, setColor] = useState<Card["color"]>(card?.color || "ocean");
  // once a colour is picked by hand, changing the type leaves it alone
  const [colorPicked, setColorPicked] = useState(false);
  const [fields, setFields] = useState<CardField[]>(
    card?.fields || kindFields.professional,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    // no name typed: the card type, numbered if you already have one ("Professional 2")
    let name = label.trim() || kindLabels[kind];
    if (!label.trim())
      for (let n = 2; taken.includes(name); n++)
        name = `${kindLabels[kind]} ${n}`;
    try {
      const saved = await api<{ card: Card }>(
        `cards${card ? `/${card.id}` : ""}`,
        card ? "PUT" : "POST",
        { label: name, kind, color, fields },
      );
      onSaved(saved.card);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title={card ? `Edit your ${card.label} card` : "A new card"}
      description="Switch off anything you don't want this card to share."
      onClose={onClose}
      wide
    >
      <form onSubmit={submit}>
        <div className="card-editor">
          <div className="card-preview">
            <span className="eyebrow">What they&rsquo;ll see</span>
            <CardFace card={{ label, kind, color, fields }} profile={profile} />
            <p className="muted small-copy">{kindHints[kind]}</p>
          </div>
          <div className="card-settings">
            <div className="form-grid">
              <label>
                <span>Card type</span>
                <select
                  value={kind}
                  onChange={(e) => {
                    const next = e.target.value as Card["kind"];
                    setKind(next);
                    // a new card starts with the details that suit its crowd, in its colour
                    if (!card) setFields(kindFields[next]);
                    if (!card && !colorPicked) setColor(kindColors[next]);
                  }}
                >
                  {cardKinds.map((k) => (
                    <option key={k} value={k}>
                      {kindLabels[k]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Card name</span>
                <input
                  value={label}
                  maxLength={60}
                  placeholder={kindLabels[kind]}
                  onChange={(e) => setLabel(e.target.value)}
                />
              </label>
            </div>
            <div
              className="swatch-row"
              role="radiogroup"
              aria-label="Card color"
            >
              {(
                [
                  ["ocean", "Ocean"],
                  ["violet", "Violet"],
                  ["coral", "Coral"],
                  ["ink", "Midnight"],
                ] as const
              ).map(([c, name]) => (
                <button
                  type="button"
                  key={c}
                  role="radio"
                  aria-checked={color === c}
                  aria-label={name}
                  className={`swatch ${c}`}
                  onClick={() => {
                    setColor(c);
                    setColorPicked(true);
                  }}
                />
              ))}
            </div>
            <div className="field-selection">
              {cardFields.map((field) => {
                const value =
                  field === "photo"
                    ? profile.photo
                      ? "Your profile photo"
                      : ""
                    : profile[field];
                return (
                  <label key={field} className="field-choice">
                    <input
                      type="checkbox"
                      checked={fields.includes(field)}
                      disabled={field === "name"}
                      onChange={(e) =>
                        setFields(
                          e.target.checked
                            ? [...fields, field]
                            : fields.filter((f) => f !== field),
                        )
                      }
                    />
                    <span>
                      <strong>{cardFieldLabels[field]}</strong>
                      <small>{value || "Not in your profile yet"}</small>
                    </span>
                    <em aria-hidden="true">
                      {fields.includes(field) ? "Shown" : "Hidden"}
                    </em>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
        <p className="muted small-copy">
          Changes to your profile update your active card links. People can keep
          a copy of details they have already saved.
        </p>
        {error ? <Notice error>{error}</Notice> : null}
        <div className="form-actions">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" busy={busy}>
            {card ? "Save card" : "Add card"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
function ShareModal({
  card,
  onClose,
  onChanged,
  onScanCode,
  onScanCard,
  onOpenPerson,
}: {
  card: Card;
  onClose: () => void;
  onChanged: () => void;
  onScanCode: () => void;
  onScanCard: () => void;
  onOpenPerson: (id: string) => void;
}) {
  const canShare = typeof navigator !== "undefined" && !!navigator.share;
  const [url, setUrl] = useState("");
  const [qr, setQr] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [revoking, setRevoking] = useState(false);
  const [busy, setBusy] = useState(false);
  // someone scanned this code and sent their own card back while it was on screen
  const [arrived, setArrived] = useState<{ id: string; name: string } | null>(
    null,
  );
  const changed = useRef(onChanged);
  changed.current = onChanged;
  useEffect(() => {
    // Keep the screen on while the code is showing, so it doesn't dim or lock just before the
    // other person scans it. Phones that can't do this simply behave as before.
    let active = true;
    let lock: WakeLockSentinel | null = null;
    async function hold() {
      if (document.hidden || (lock && !lock.released)) return;
      try {
        const got = await navigator.wakeLock?.request("screen");
        if (!got) return;
        if (active) lock = got;
        else void got.release().catch(() => {});
      } catch {
        // not allowed right now (low battery, for example)
      }
    }
    void hold();
    // the phone lets go of it whenever Wasl is left; take it again on return
    document.addEventListener("visibilitychange", hold);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", hold);
      void lock?.release().catch(() => {});
    };
  }, []);
  useEffect(() => {
    // While the code is showing, ask every few seconds whether a card came back, so the swap
    // appears on this phone too. Stops after ten minutes, or when the phone is put away.
    let active = true;
    let known: Map<string, string> | null = null;
    const started = Date.now();
    async function look() {
      if (!active || document.hidden) return;
      try {
        const { people } = await api<{
          people: { id: string; name: string; at: string }[];
        }>("connections/new");
        if (!active) return;
        const fresh = known
          ? people.find((p) => known!.get(p.id) !== String(p.at))
          : undefined;
        known = new Map(people.map((p) => [p.id, String(p.at)]));
        if (fresh) {
          setArrived({ id: fresh.id, name: fresh.name });
          changed.current();
        }
      } catch {
        // no connection for a moment: the next look tries again
      }
    }
    void look();
    const timer = window.setInterval(() => {
      if (Date.now() - started > 10 * 60 * 1000) window.clearInterval(timer);
      else void look();
    }, 4000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const result = card.token
          ? { token: card.token }
          : await api<{ token: string }>(`cards/${card.id}/share`, "POST", {});
        const link = new URL(`/c/${result.token}`, window.location.origin).href;
        const image = await QRCode.toDataURL(link, {
          width: 600,
          margin: 2,
          errorCorrectionLevel: "M",
          color: { dark: "#1c303d", light: "#ffffff" },
        });
        if (active) {
          setUrl(link);
          setQr(image);
          onChanged();
        }
      } catch (e) {
        if (active) setError((e as Error).message);
      }
    })();
    return () => {
      active = false;
    };
  }, [card.id]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setError("Copy the link from the field below to share it.");
    }
  }
  async function revoke() {
    setBusy(true);
    try {
      await api(`cards/${card.id}/share`, "DELETE");
      onChanged();
      onClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const first = arrived?.name.split(" ")[0] || "them";
  if (arrived)
    return (
      <Modal title={`Share ${card.label}`} onClose={onClose}>
        <div className="saved-connection swap-arrived" role="status">
          <span>
            <ArrowLeftRight size={24} />
          </span>
          <h3>
            {arrived.name
              ? `You swapped cards with ${first}`
              : "You swapped cards"}
          </h3>
          <p>
            {arrived.name ? first : "Someone"} saved your card and sent theirs
            back. It&rsquo;s in your network now. Add what you talked about
            while you remember it.
          </p>
          <div className="swap-arrived-actions">
            <Button onClick={() => onOpenPerson(arrived.id)}>
              Open {first} <ArrowRight size={15} />
            </Button>
            <Button variant="secondary" onClick={() => setArrived(null)}>
              <QrCode size={16} /> Show my code again
            </Button>
          </div>
        </div>
      </Modal>
    );
  return (
    <Modal
      title={`Share ${card.label}`}
      description={
        url &&
        ["localhost", "127.0.0.1", "[::1]"].includes(new URL(url).hostname)
          ? "This local link opens on this laptop. Phone sharing needs a reachable address."
          : "Let someone scan this code with their phone camera."
      }
      onClose={onClose}
    >
      <div className="qr-wrap">
        {qr ? (
          <img
            src={qr}
            width={230}
            height={230}
            alt={`QR code for ${card.label}`}
          />
        ) : (
          <p>Creating your share link…</p>
        )}
      </div>
      <div className="qr-caption">
        <ShieldCheck size={15} />
        {card.fields.length} selected details. No private notes.
      </div>
      <p className="swap-hint">
        <ArrowLeftRight size={15} />
        <span>
          <strong>They have Wasl?</strong> When they save your card, they can
          send theirs back in the same tap, and it shows up here. Or scan their
          code.
        </span>
      </p>
      <p className="swap-hint plain">
        <ScanLine size={15} />
        <span>
          <strong>No Wasl?</strong> The code still opens your card on their
          phone. Scan their paper card to keep theirs.
        </span>
      </p>
      <div className="share-actions">
        <Button variant="secondary" onClick={onScanCode}>
          <QrCode size={16} /> Scan their code
        </Button>
        <Button variant="secondary" onClick={onScanCard}>
          <ScanLine size={16} /> Scan their card
        </Button>
        {canShare ? (
          <Button
            variant="secondary"
            disabled={!url}
            onClick={() =>
              void navigator
                .share({ title: `${card.label} card on Wasl`, url })
                .catch(() => {})
            }
          >
            <Share2 size={16} /> Send my card
          </Button>
        ) : null}
      </div>
      <label>
        <span>Or share a link</span>
        <input
          value={url}
          readOnly
          aria-label="Share link"
          onFocus={(e) => e.target.select()}
        />
      </label>
      <Button
        className="full"
        variant="secondary"
        onClick={copy}
        disabled={!url}
      >
        {copied ? <Check size={16} /> : <Copy size={16} />}{" "}
        {copied ? "Link copied" : "Copy share link"}
      </Button>
      {error ? <Notice error>{error}</Notice> : null}
      <div className="danger-zone">
        {revoking ? (
          <>
            <p>
              Stop this link from opening your card? Existing saved copies will
              remain.
            </p>
            <div className="row">
              <Button variant="secondary" onClick={() => setRevoking(false)}>
                Keep sharing
              </Button>
              <Button variant="danger" busy={busy} onClick={revoke}>
                Revoke link
              </Button>
            </div>
          </>
        ) : (
          <Button
            variant="ghost"
            onClick={() => setRevoking(true)}
            disabled={!url}
          >
            <Link2 size={14} /> Revoke this sharing link
          </Button>
        )}
      </div>
    </Modal>
  );
}
// what makes a profile complete enough to share well
const strengthItems: {
  key: string;
  label: string;
  done: (p: Profile) => boolean;
}[] = [
  { key: "photo", label: "a photo", done: (p) => !!p.photo },
  { key: "title", label: "your role", done: (p) => !!p.title },
  {
    key: "org",
    label: "your company or university",
    done: (p) => !!(p.company || p.university),
  },
  { key: "email", label: "your email", done: (p) => !!p.email },
  { key: "phone", label: "your phone", done: (p) => !!p.phone },
  { key: "linkedin", label: "your LinkedIn", done: (p) => !!p.linkedin },
  { key: "bio", label: "a line about you", done: (p) => !!p.bio },
];
// "a, b and c"
const listOf = (items: string[]) =>
  items.length > 1
    ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`
    : items[0] || "";
export function profileStrength(p: Profile) {
  const missing = strengthItems.filter((i) => !i.done(p));
  return {
    done: strengthItems.length - missing.length,
    total: strengthItems.length,
    missing: missing.map((i) => i.label),
  };
}
export function ProfileView({
  user,
  capabilities,
  onSaved,
  startedFrom = null,
  onSeeCard,
}: {
  user: User;
  capabilities: Capabilities;
  onSaved: (user: User) => void;
  onSeeCard?: () => void;
  // this profile was just filled at sign-up, from the person's card or LinkedIn link
  startedFrom?: "card" | "linkedin" | null;
}) {
  const [profile, setProfile] = useState<Profile>(user.profile);
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  // what happened to the photo, said next to the photo (the form's own messages are at the
  // bottom of a long page, where nobody adding a photo is looking)
  const [photoNote, setPhotoNote] = useState<{
    text: string;
    error: boolean;
  } | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [scanning, setScanning] = useState(false);
  const [filledByAi, setFilledByAi] = useState<boolean | null>(null);
  const strength = profileStrength(profile);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await api<{ user: User }>("profile", "PUT", profile);
      onSaved(result.user);
      setFilledByAi(null);
      setMessage("Your profile and active card links are updated.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  // the photo is saved right away, on top of the last saved profile
  async function savePhoto(photo: string | Promise<string>) {
    setPhotoBusy(true);
    setPhotoNote(null);
    try {
      // a large photo takes a moment to read: the button shows it is busy meanwhile
      const picture = await photo;
      const result = await api<{ user: User }>("profile", "PUT", {
        ...user.profile,
        photo: picture,
      });
      onSaved(result.user);
      setProfile((p) => ({ ...p, photo: picture }));
      setPhotoNote({
        text: picture ? "Photo saved." : "Photo removed.",
        error: false,
      });
    } catch (e) {
      setPhotoNote({ text: (e as Error).message, error: true });
    } finally {
      setPhotoBusy(false);
    }
  }
  function choosePhoto(file?: File) {
    if (file) void savePhoto(squarePhoto(file));
  }
  return (
    <>
      <section className="page-intro">
        <div>
          <h1>Profile</h1>
          <p>Your cards take their details from here.</p>
        </div>
        <Button variant="secondary" onClick={() => setScanning(true)}>
          <ScanLine size={16} /> Fill from my business card
        </Button>
      </section>
      {startedFrom && filledByAi === null && !message ? (
        // the same next step as the mockup, after a profile is made from a card
        <div className="next-step">
          <Check size={18} />
          <span>
            <strong>Your profile is ready</strong>
            <span>
              {startedFrom === "card"
                ? "Wasl filled it in from your card and made your first card from it. Check each detail below."
                : "Your LinkedIn link is on it, and Wasl made your first card from it. Add your role and where you study or work below."}
            </span>
          </span>
          <Button onClick={onSeeCard}>
            See my card <ArrowRight size={16} />
          </Button>
        </div>
      ) : null}
      <div className="profile-editor">
        <div className="profile-editor-heading">
          <Avatar
            name={profile.name || user.name}
            size="large"
            photo={profile.photo || undefined}
          />
          <div className="profile-heading-text">
            <h3>{profile.name || user.name}</h3>
            <div className="photo-actions">
              <label className={`text-button ${photoBusy ? "busy" : ""}`}>
                <Camera size={15} />
                {photoBusy
                  ? "Reading photo…"
                  : profile.photo
                    ? "Change photo"
                    : "Add a photo"}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  disabled={photoBusy}
                  onChange={(e) => {
                    choosePhoto(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
              {profile.photo ? (
                <button
                  type="button"
                  className="text-button"
                  disabled={photoBusy}
                  onClick={() => void savePhoto("")}
                >
                  Remove
                </button>
              ) : null}
            </div>
            {photoNote ? (
              <p
                className={`photo-note ${photoNote.error ? "error" : ""}`}
                role={photoNote.error ? "alert" : "status"}
              >
                {photoNote.text}
              </p>
            ) : null}
          </div>
        </div>
        <div className="strength" aria-label="Profile strength">
          <div className="strength-top">
            <strong>
              {strength.done === strength.total
                ? "Your profile is complete"
                : `Profile ${strength.done} of ${strength.total}`}
            </strong>
            <span>{Math.round((strength.done / strength.total) * 100)}%</span>
          </div>
          <div className="strength-bar">
            <i
              style={{ width: `${(strength.done / strength.total) * 100}%` }}
            />
          </div>
          {strength.missing.length ? (
            <p className="muted small-copy">
              Add {listOf(strength.missing.slice(0, 3))}
              {strength.missing.length > 3 ? " and more" : ""} so people
              remember you. Each card shares only what you choose.
            </p>
          ) : null}
        </div>
        {filledByAi !== null ? (
          <p className={`draft-source ${filledByAi ? "ai" : ""}`}>
            {filledByAi ? <Sparkles size={15} /> : <ScanLine size={15} />}
            Filled from your card. Check each detail, then save.
          </p>
        ) : null}
        <form onSubmit={submit}>
          <ProfileFields
            key={filledByAi === null ? "typed" : "scanned"}
            value={profile}
            onChange={setProfile}
          />
          {error ? <Notice error>{error}</Notice> : null}
          {message ? <Notice>{message}</Notice> : null}
          <div className="form-actions">
            <Button type="submit" busy={busy}>
              Save profile
            </Button>
          </div>
        </form>
      </div>
      {scanning ? (
        <ScanModal
          own
          capabilities={capabilities}
          onClose={() => setScanning(false)}
          onDraft={(found, byAi) => {
            setScanning(false);
            setMessage("");
            // keep what's already there unless the card has it
            setProfile((p) => {
              const next = { ...p };
              for (const [k, v] of Object.entries(found))
                if (typeof v === "string" && v.trim())
                  (next as Record<string, string>)[k] = v.trim();
              return next;
            });
            setFilledByAi(byAi);
          }}
        />
      ) : null}
    </>
  );
}
