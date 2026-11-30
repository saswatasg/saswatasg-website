import React, { Suspense } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  CalendarDays,
  Mail,
  Linkedin,
  Github,
  MessageSquare,
  MapPin,
} from "lucide-react";
import PageMeta from "@/components/PageMeta";
import XLogo from "@/components/icons/XLogo";
import { openScheduleBooking } from "@/utils/openCalendar";
const ContactForm = React.lazy(
  () => import("@/components/contact/ContactForm"),
);
const links = [
  {
    icon: Linkedin,
    label: "Connect on LinkedIn",
    detail: "The professional conversation",
    href: "https://linkedin.com/in/saswatasg",
    tone: "blue",
  },
  {
    icon: Github,
    label: "Explore the code",
    detail: "Working products & experiments",
    href: "https://github.com/saswatasg",
    tone: "sage",
  },
  {
    icon: XLogo,
    label: "Follow on X",
    detail: "Notes on products and building",
    href: "https://x.com/saswatasg",
    tone: "clay",
  },
];
export default function Contact() {
  return (
    <>
      <PageMeta
        title="Contact | Saswata S. Sengupta"
        description="Start a conversation about a product challenge, an enterprise AI solution, an idea to build or a collaboration."
      />
      <div className="wb-page wb-contact-new">
        <nav className="wb-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/ Contact</span>
        </nav>
        <header className="wb-connect-hero">
          <div>
            <span className="wb-label">A GOOD QUESTION IS A GOOD START</span>
            <h1>
              Great things start
              <br />
              with <em>“what if?”</em>
            </h1>
            <p>
              A product problem, an idea to build or a decision you’re weighing.
              Bring the context. We’ll find the conversation.
            </p>
            <span className="wb-location">
              <MapPin size={16} /> Kolkata, India · IST
            </span>
          </div>
          <div
            className="wb-conversation-art"
            aria-hidden="true"
          >
            <span className="wb-label">INCOMING / A NEW POSSIBILITY</span>
            <div className="wb-art-message">
              <MessageSquare size={24} />
              <strong>“I have an idea…”</strong>
            </div>
            <div className="wb-art-reply">
              <span>↳</span>
              <strong>Let’s make it clearer.</strong>
            </div>
            <div className="wb-art-envelope">
              <Mail size={78} />
              <span>
                YOUR CONTEXT
                <br />
                OUR NEXT STEP
              </span>
            </div>
          </div>
        </header>
        <div className="wb-contact-desk">
          <section aria-label="Write a letter">
            <Suspense
              fallback={
                <div className="wb-letter wb-letter-loading" aria-label="Loading the letter" />
              }
            >
              <ContactForm />
            </Suspense>
          </section>
          {/* The other ways to reach me, written on the back of a postcard. */}
          <aside className="wb-postcard" aria-labelledby="postcard-title">
            <div className="wb-postcard-stamp" aria-hidden="true">
              <span>KOL</span>
              <strong>IST</strong>
            </div>
            <p className="wb-label">OR TAKE A DIFFERENT ROUTE</p>
            <h2 id="postcard-title">Prefer to talk?</h2>
            <p className="wb-postcard-text">
              Choose a time that works for you. The calendar opens right here.
            </p>
            <button type="button" className="wb-page-button" onClick={openScheduleBooking}>
              <CalendarDays size={16} aria-hidden="true" /> Book a time
            </button>
            <ul className="wb-postcard-lines">
              <li>
                <a href="mailto:saswatasg@gmail.com">
                  <Mail size={20} aria-hidden="true" />
                  <span>
                    <strong>Email</strong>
                    <small>saswatasg@gmail.com</small>
                  </span>
                </a>
              </li>
              {links.map(({ icon: Icon, label, detail, href }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer me">
                    <Icon size={20} aria-hidden="true" />
                    <span>
                      <strong>{label}</strong>
                      <small>{detail}</small>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <Link className="wb-inline-link wb-postcard-more" to="/work">
              Want some context first? Explore the work <ArrowUpRight size={16} />
            </Link>
          </aside>
        </div>
      </div>
    </>
  );
}
