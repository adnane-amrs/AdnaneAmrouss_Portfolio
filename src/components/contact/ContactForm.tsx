"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { site } from "@/content";
import { useLanguage } from "@/providers/LanguageProvider";
import { ArrowUpRight, Github, Mail, Phone, Warning } from "@/components/ui/Icons";
import { useHoverGroup } from "@/components/ui/useHoverGroup";
import { WorldMap } from "@/components/sections/WorldMap";
import { SentDialog } from "./SentDialog";
import styles from "./ContactForm.module.css";

// Messages go to /api/contact, which saves them in a private Google Sheet. While that isn't set up
// (no server settings), the form opens a pre-filled email instead.
type Status = "idle" | "sending" | "sent" | "mail" | "failed";
type FieldName = "name" | "email" | "message";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/; // same rule as the server (/api/contact)
const ORDER: FieldName[] = ["name", "email", "message"];

const ease = [0.22, 1, 0.36, 1] as const;
const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease },
});

export function ContactForm() {
  const { t, locale } = useLanguage();
  const c = t.contactPage;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [project, setProject] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [sentTo, setSentTo] = useState(""); // shown in the success popup after the fields are cleared
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  // Fields whose error is visible: all of them after a send attempt, or one the visitor left
  // half-filled (e.g. an email without "@"). Errors then update live as they type.
  const [shown, setShown] = useState<Set<FieldName>>(new Set());
  const [attempt, setAttempt] = useState(0); // bumps on each blocked send, to shake the wrong fields

  // The "About the project: ..." line put in the message (empty without one). A message that is
  // only this line counts as empty.
  const [prefill, setPrefill] = useState("");

  // "Discuss this project" links here with ?project=<slug>: start the message with the project name.
  // If the language changes before the visitor edits it, the line follows the new language.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("project");
    const found = t.projects.items.find((p) => p.slug === slug);
    if (!found) return;
    const line = `${c.aboutProject}: ${found.title}`;
    setProject(found.title);
    setPrefill((previous) => {
      setMessage((m) => (!m.trim() || m.trim() === previous ? `${line}\n\n` : m));
      return line;
    });
  }, [t, c.aboutProject]);

  // Phones and tablets: grow the message box with its content (on computers it keeps its size and scrolls)
  useEffect(() => {
    const el = messageRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 140)}px`;
  }, [message]);

  const errors: Record<FieldName, string | undefined> = {
    name: name.trim() ? undefined : c.errors.nameRequired,
    email: !email.trim() ? c.errors.emailRequired : EMAIL_RE.test(email.trim()) ? undefined : c.errors.emailInvalid,
    message: message.trim() && message.trim() !== prefill ? undefined : c.errors.messageRequired,
  };
  const errorFor = (field: FieldName) => (shown.has(field) ? errors[field] : undefined);
  const reveal = (field: FieldName) => setShown((prev) => (prev.has(field) ? prev : new Set(prev).add(field)));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const invalid = ORDER.filter((f) => errors[f]);
    if (invalid.length) {
      setShown(new Set(ORDER));
      setAttempt((a) => a + 1);
      ({ name: nameRef, email: emailRef, message: messageRef })[invalid[0]].current?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, project, locale, botcheck: honeypotRef.current?.value ?? "" }),
      });
      if (res.status === 503) {
        // Sheet not set up yet: hand the message to the visitor's email app instead
        const body = `${message}\n\n${name} (${email})`;
        window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`${c.subject}: ${name}`)}&body=${encodeURIComponent(body)}`;
        setStatus("mail");
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      setSentTo(email);
      setStatus("sent");
      setShown(new Set()); // the cleared fields shouldn't show "required"
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("failed");
    }
  };

  // Success opens the popup; the other outcomes show a short line next to the button
  const feedback = { mail: c.mailOpened, failed: c.failed }[status as "mail" | "failed"];
  const submitRef = useRef<HTMLButtonElement>(null);
  const channelHover = useHoverGroup();
  const closeSent = useCallback(() => {
    setStatus("idle");
    submitRef.current?.focus({ preventScroll: true }); // back to the send button
  }, []);

  const channels = [
    { href: `mailto:${site.email}`, label: t.contact.channels.email, value: site.email, icon: <Mail /> },
    { href: site.phoneHref, label: t.contact.channels.phone, value: site.phone, icon: <Phone /> },
    { href: site.github, label: t.contact.channels.github, value: site.githubHandle, icon: <Github />, external: true },
  ];

  return (
    <section className={`container ${styles.page}`}>
      <motion.div className={`card ${styles.aside}`} {...fadeUp(0)}>
        <div className={styles.head}>
          <div className={styles.person}>
            <span className={styles.avatar}>
              <Image src={site.avatar} alt="" fill sizes="38px" className={styles.cover} />
            </span>
            <span className={styles.personText}>
              <strong>{site.name}</strong>
              <span>{t.hero.role}</span>
            </span>
          </div>
          {/* Phones and tablets: the top bar already says "Available now" */}
          <span className="badge hide-below-bar">
            <span className="badge-dot" aria-hidden />
            {t.hero.available}
          </span>
        </div>

        <div className={styles.intro}>
          <h1 className={styles.title}>{c.title}</h1>
          <p>{c.intro}</p>
        </div>
      </motion.div>

      {/* noValidate: our own messages inside the fields replace the browser's bubbles */}
      <motion.form className={`card ${styles.form}`} onSubmit={submit} noValidate {...fadeUp(0.1)}>
        <div className={styles.row}>
          <Field id="name" label={c.fields.name.label} error={errorFor("name")} attempt={attempt}>
            <input
              ref={nameRef}
              id="name"
              name="name"
              required
              maxLength={100}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => name.trim() && reveal("name")}
              placeholder={c.fields.name.placeholder}
              aria-invalid={!!errorFor("name")}
              aria-describedby={errorFor("name") ? "name-error" : undefined}
            />
          </Field>
          <Field id="email" label={c.fields.email.label} error={errorFor("email")} attempt={attempt}>
            <input
              ref={emailRef}
              id="email"
              name="email"
              type="email"
              required
              maxLength={200}
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => email.trim() && reveal("email")}
              placeholder={c.fields.email.placeholder}
              aria-invalid={!!errorFor("email")}
              aria-describedby={errorFor("email") ? "email-error" : undefined}
            />
          </Field>
        </div>
        <Field id="message" label={c.fields.message.label} error={errorFor("message")} attempt={attempt} multiline>
          <textarea
            ref={messageRef}
            id="message"
            name="message"
            required
            maxLength={5000}
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={c.fields.message.placeholder}
            aria-invalid={!!errorFor("message")}
            aria-describedby={errorFor("message") ? "message-error" : undefined}
          />
        </Field>

        {/* Anti-spam trap: hidden from people, filled in by bots. Its name and label match nothing
            the browser autofills (a "company" field could be filled for real visitors). */}
        <div className={styles.trap} aria-hidden>
          <label>
            Leave this field empty
            <input ref={honeypotRef} name="botcheck" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>

        <div className={styles.submitRow}>
          {feedback ? (
            <motion.p
              className={`${styles.feedback} ${status === "failed" ? styles.feedbackError : ""}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
            >
              {feedback}
            </motion.p>
          ) : (
            <span />
          )}
          <button ref={submitRef} type="submit" className="btn btn-light btn-lg" disabled={status === "sending"}>
            {status === "sending" ? c.sending : c.submit} <ArrowUpRight />
          </button>
        </div>
      </motion.form>

      <motion.div className={`card ${styles.direct}`} {...fadeUp(0.2)}>
        <span className="label">{c.direct}</span>
        <ul className={styles.channels} {...channelHover.group}>
          {channels.map((ch) => (
            <li key={ch.label} className="hover-item" {...channelHover.item(ch.label)}>
              {channelHover.highlight(ch.label, styles.channelHighlight)}
              <a href={ch.href} target={ch.external ? "_blank" : undefined} rel={ch.external ? "noreferrer" : undefined}>
                <span className="icon-dot">{ch.icon}</span>
                <span className={styles.channelText}>
                  <span className="label">{ch.label}</span>
                  <span>{ch.value}</span>
                </span>
                <ArrowUpRight className={styles.channelArrow} />
              </a>
            </li>
          ))}
        </ul>
      </motion.div>

      <WorldMap />

      <SentDialog open={status === "sent"} email={sentTo} onClose={closeSent} />
    </section>
  );
}

/**
 * A labelled form field. When `error` is set, the box turns red and the message sits inside it
 * (on the right for one-line inputs, bottom-right for the message box); the typed text never runs
 * under it. Each blocked send (`attempt`) gives the wrong fields a short shake.
 */
function Field({
  id,
  label,
  error,
  attempt,
  multiline = false,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  attempt: number;
  multiline?: boolean;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  const boxRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLSpanElement>(null);
  const [space, setSpace] = useState(0);

  // Keep the typed text clear of the message: reserve its width inside the input
  useLayoutEffect(() => {
    setSpace(error && !multiline && errorRef.current ? errorRef.current.offsetWidth + 10 : 0);
  }, [error, multiline]);

  // Shake once per blocked send while this field is wrong
  const errorNow = useRef(error);
  errorNow.current = error;
  useEffect(() => {
    if (!attempt || !errorNow.current || reduce) return;
    boxRef.current?.animate(
      [{ translate: "0" }, { translate: "-6px 0" }, { translate: "5px 0" }, { translate: "-3px 0" }, { translate: "0" }],
      { duration: 380, easing: "ease-out" },
    );
  }, [attempt, reduce]);

  return (
    <label className={`${styles.field} ${multiline ? styles.fieldMessage : ""}`}>
      <span className="label">{label}</span>
      <div
        ref={boxRef}
        className={styles.control}
        data-invalid={error ? "" : undefined}
        data-multiline={multiline || undefined}
        style={{ "--error-space": `${space}px` } as React.CSSProperties}
      >
        {children}
        <AnimatePresence initial={false}>
          {error && (
            // aria-hidden: screen readers get it through the input's aria-describedby instead
            <motion.span
              key={error}
              ref={errorRef}
              id={`${id}-error`}
              className={styles.error}
              initial={{ opacity: 0, x: reduce ? 0 : 6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: reduce ? 0 : 6 }}
              transition={{ duration: 0.2 }}
              aria-hidden
            >
              <Warning size={13} />
              {error}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </label>
  );
}
