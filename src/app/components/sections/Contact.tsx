"use client";

import React, { useState } from "react";
import { SiGithub, SiX } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa";
import { EnvelopeIcon } from "@heroicons/react/24/outline";
import "../styles/Home.css";

const links = [
  { label: "nhnishantharkut@gmail.com", href: "mailto:nhnishantharkut@gmail.com", icon: EnvelopeIcon },
  { label: "linkedin.com/in/nishant-harkut", href: "https://linkedin.com/in/nishant-harkut", icon: FaLinkedinIn },
  { label: "github.com/nishantharkut", href: "https://github.com/nishantharkut", icon: SiGithub },
  { label: "@HarkutNishant", href: "https://x.com/HarkutNishant", icon: SiX },
];

export default function Contact() {
  return (
    <section id="contact" className="relative py-16 sm:py-20 md:py-24 lg:py-28">
      <div className="section-container">
        <h2 className="section-heading-gradient text-4xl sm:text-5xl md:text-6xl lg:text-7xl mb-4">Get in touch</h2>
        <p className="section-lead">
          Have a role or a project in mind, or just want to say hello? Write me a postcard. I usually reply within a day
          or two.
        </p>

        <Postcard />

        <ul className="contact-links">
          {links.map((link) => {
            const external = !link.href.startsWith("mailto");
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                >
                  <link.icon aria-hidden="true" />
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Postcard() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    if (!email || !message) {
      setErrorMsg("Email and message are required.");
      return;
    }
    setStatus("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: `Message from ${name || email}`,
          message,
          from: email,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus("success");
        setName("");
        setEmail("");
        setMessage("");
      } else {
        setStatus("error");
        setErrorMsg(data?.error || "Failed to send");
      }
    } catch {
      setStatus("error");
      setErrorMsg("Network error");
    }
    setTimeout(() => setStatus("idle"), 3500);
  }

  return (
    <form className="postcard" onSubmit={handleSubmit}>
      <div className="postcard-paper">
        <div className="postcard-message">
          <label htmlFor="contact-message">Your message</label>
          <textarea
            id="contact-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={7}
            placeholder="Hi Nishant,"
            required
          />
        </div>

        <div className="postcard-address">
          <div className="postcard-stamps" aria-hidden="true">
            <svg className="postmark" viewBox="0 0 220 110">
              <defs>
                <path id="postmark-arc" d="M17 55a38 38 0 1 1 76 0a38 38 0 1 1 -76 0" />
              </defs>
              <circle cx="55" cy="55" r="52" />
              <circle cx="55" cy="55" r="30" />
              <text>
                <textPath href="#postmark-arc" startOffset="3%">Surat, India</textPath>
              </text>
              <path d="M112 30q13 -10 26 0t26 0t26 0t26 0M114 47q13 -10 26 0t26 0t26 0t26 0M114 64q13 -10 26 0t26 0t26 0t26 0M112 81q13 -10 26 0t26 0t26 0t26 0" />
            </svg>
            <span className="stamp">
              <span />
            </span>
          </div>

          <label htmlFor="contact-name">Your name</label>
          <input
            id="contact-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            type="text"
            autoComplete="name"
          />
          <label htmlFor="contact-email">Your email</label>
          <input
            id="contact-email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            autoComplete="email"
            required
          />

          <div className="postcard-send">
            <button type="submit" disabled={status === "loading"} className="neubrutalism-button">
              {status === "loading" ? "Sending..." : "Send message"}
            </button>
            <p role="status" data-state={status}>
              {status === "success" && "Sent. Thank you!"}
              {status === "error" && errorMsg}
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}
