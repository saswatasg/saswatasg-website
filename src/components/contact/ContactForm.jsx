import React, { useEffect, useRef, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Send } from "lucide-react";
import { trackEvent, getUTM } from "@/utils/analytics";
import { deliverContactMessage } from "@/utils/contactDelivery";

const INTENTS = ["talk it through", "get a second opinion", "build it together"];
const MAX_MESSAGE_LENGTH = 1000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The contact form as a letter: blanks to fill in, then it folds into an
// envelope and gets a postmark. Delivery: the site's own sender (api/contact,
// Resend), with the FormSubmit relay as the fallback (utils/contactDelivery).
const ContactForm = () => {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [intent, setIntent] = useState(INTENTS[0]);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [deliveryStatus, setDeliveryStatus] = useState("");
  const [sentTo, setSentTo] = useState("");
  const area = useRef(null);
  const trap = useRef(null);

  const problems = {
    "letter-name": name.trim() ? "" : "Add your name so I know who’s writing.",
    "letter-message":
      message.trim().length >= 10 ? "" : "Add a little context: at least 10 characters.",
    "letter-email": !email.trim()
      ? "Add an email so I can reply."
      : EMAIL.test(email.trim())
        ? ""
        : "That email won’t deliver. Check the domain, for example ana@company.com",
  };
  const firstProblem = Object.keys(problems).find((id) => problems[id]);
  const shown = (id) => (showErrors ? problems[id] : "");
  const invalid = (id) => (shown(id) ? { "aria-invalid": true, "aria-describedby": "letter-errors" } : {});

  const grow = (el) => {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (firstProblem) {
      setShowErrors(true);
      document.getElementById(firstProblem)?.focus();
      trackEvent("contact_form", "validation_failed");
      Object.entries(problems).forEach(([id, problem]) => {
        if (problem) trackEvent("contact_form", "field_error", id.replace("letter-", ""));
      });
      return;
    }
    const utm = getUTM();
    // Company and intent travel inside the message, so both delivery paths
    // keep their existing fields.
    const letter = [
      message.trim(),
      "",
      company.trim() ? `Company: ${company.trim()}` : "",
      `Would love to: ${intent}`,
    ]
      .filter((line, i, all) => line || (i > 0 && all[i - 1]))
      .join("\n");
    trackEvent("contact_form", "submit", name, 1);
    setIsSubmitting(true);
    setDeliveryStatus("Sealing your letter…");
    let error = null;
    try {
      await deliverContactMessage({
        letter: {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          message: letter,
          website: trap.current?.value || "",
          page: [
            "/contact",
            utm.utm_source && `source: ${utm.utm_source}`,
            utm.utm_medium && `medium: ${utm.utm_medium}`,
            utm.utm_campaign && `campaign: ${utm.utm_campaign}`,
          ]
            .filter(Boolean)
            .join(" · "),
        },
        relay: {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          message: letter,
          _subject: "New letter from the portfolio contact page",
          _replyto: email.trim(),
          _template: "table",
          _captcha: "false",
          _utm_source: utm.utm_source || "",
          _utm_medium: utm.utm_medium || "",
          _utm_campaign: utm.utm_campaign || "",
          _referrer: utm.referrer || "",
        },
      });
    } catch (e) {
      error = e;
    }
    setIsSubmitting(false);
    if (error) {
      setDeliveryStatus(
        "Delivery could not be confirmed. Your letter is still here; email saswatasg@gmail.com instead.",
      );
      toast({
        title: "Message delivery could not be confirmed.",
        description: "Email me directly: saswatasg@gmail.com",
        variant: "destructive",
        duration: 5000,
      });
      return;
    }
    trackEvent("contact_form", "success", undefined, 1);
    setDeliveryStatus("Letter sent. I’ll reply by email.");
    setSentTo(name.trim().split(/\s+/)[0]);
  };

  const writeAnother = () => {
    setName("");
    setCompany("");
    setMessage("");
    setIntent(INTENTS[0]);
    setEmail("");
    setPhone("");
    setShowErrors(false);
    setDeliveryStatus("");
    setSentTo("");
  };

  // The visitor's date, set after hydration: the prerendered page was built on
  // another day, and a mismatch would make React rebuild the form.
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }));
  }, []);
  const errors = showErrors ? Object.values(problems).filter(Boolean) : [];

  return (
    <div className={`wb-letter-desk ${sentTo ? "is-sent" : ""}`}>
      <form className="wb-letter" onSubmit={handleSubmit} noValidate aria-busy={isSubmitting} aria-labelledby="letter-title">
        {/* Left empty by people; bots that fill every field are dropped. */}
        <div className="wb-letter-trap" aria-hidden="true">
          <label htmlFor="letter-website">Website</label>
          <input ref={trap} id="letter-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <div className="wb-letter-head">
          <h2 id="letter-title" className="wb-label">A LETTER TO SASWATA</h2>
          <span className="wb-letter-date">{today}</span>
        </div>
        <p className="wb-letter-line wb-letter-greeting">Dear Saswata,</p>
        <p className="wb-letter-line">
          I’m{" "}
          <label className="sr-only" htmlFor="letter-name">Your name</label>
          <input id="letter-name" className="wb-blank" placeholder="your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required {...invalid("letter-name")} />
          {" "}from{" "}
          <label className="sr-only" htmlFor="letter-company">Company or project (optional)</label>
          <input id="letter-company" className="wb-blank" placeholder="company or project" autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} maxLength={100} />
          .
        </p>
        <p className="wb-letter-line">I’m working on</p>
        <label className="sr-only" htmlFor="letter-message">What you’re working on</label>
        <textarea
          id="letter-message"
          ref={area}
          rows={3}
          className="wb-blank wb-blank-area"
          placeholder="a product problem, an AI workflow, an idea worth building…"
          value={message}
          onChange={(e) => {
            if (e.target.value.length <= MAX_MESSAGE_LENGTH) setMessage(e.target.value);
            grow(e.target);
          }}
          required
          {...invalid("letter-message")}
        />
        <p className="wb-letter-count" aria-live="polite">{message.length} / {MAX_MESSAGE_LENGTH}</p>
        <p className="wb-letter-line">
          and would love to{" "}
          <label className="sr-only" htmlFor="letter-intent">What you’d like to do</label>
          <select id="letter-intent" className="wb-blank wb-blank-select" value={intent} onChange={(e) => setIntent(e.target.value)}>
            {INTENTS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
          .
        </p>
        <p className="wb-letter-line">
          You can reach me at{" "}
          <label className="sr-only" htmlFor="letter-email">Your email</label>
          <input id="letter-email" type="email" inputMode="email" className="wb-blank wb-blank-wide" placeholder="you@company.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={100} required {...invalid("letter-email")} />
          <span className="wb-letter-optional">
            {" "}or call on{" "}
            <label className="sr-only" htmlFor="letter-phone">Phone (optional)</label>
            <input id="letter-phone" type="tel" inputMode="tel" className="wb-blank" placeholder="phone (optional)" autoComplete="tel" value={phone} onChange={(e) => { if (e.target.value === "" || /^[0-9\s+-]+$/.test(e.target.value)) setPhone(e.target.value); }} maxLength={20} />
          </span>
          .
        </p>
        <p className="wb-letter-line wb-letter-signoff">
          Warmly,
          <span className="wb-letter-signature">{name.trim() || "you"}</span>
        </p>
        <div id="letter-errors" className="wb-letter-errors" aria-live="polite">
          {errors.length > 0 && (
            <ul>
              {errors.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="wb-letter-foot">
          <p className="wb-letter-status" role="status">{deliveryStatus}</p>
          <button type="submit" className="wb-page-button wb-letter-send" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" /> Sealing…
              </>
            ) : (
              <>
                Seal &amp; send <Send size={16} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>
      {/* After sending: the letter slips into an envelope and gets a postmark. */}
      <div className="wb-envelope" aria-hidden={!sentTo}>
        <div className="wb-envelope-paper" />
        <div className="wb-envelope-flap" />
        <div className="wb-postmark">
          <span>SENT</span>
          <span>{today}</span>
          <span>KOLKATA</span>
        </div>
        {sentTo && (
          <div className="wb-envelope-note" role="status">
            <strong>Thanks, {sentTo}.</strong>
            <span>Your letter is on its way. I’ll reply by email.</span>
            <button type="button" className="wb-inline-link" onClick={writeAnother}>
              Write another letter
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContactForm;
