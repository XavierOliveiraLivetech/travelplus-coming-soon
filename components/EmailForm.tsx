"use client";

import SocialLinks from "@/components/SocialLinks";
import { AnimatePresence, motion } from "motion/react";
import { FormEvent, useEffect, useState } from "react";
import { createPortal } from "react-dom";

/** n8n webhook URL (workflow that adds the lead to the GoHighLevel pipeline). */
const GHL_WEBHOOK_URL = (process.env.NEXT_PUBLIC_GHL_WEBHOOK_URL ?? "").trim();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[\d\s()-]{9,}$/;
const GENERIC_ERROR = "Erro ao efetuar o registo. Tente novamente.";

type FormStatus = "idle" | "loading";
type ToastTone = "success" | "error";

type ToastState = {
  tone: ToastTone;
  message: string;
} | null;

const TOAST_DURATION_MS = 4000;

export default function EmailForm() {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [toast, setToast] = useState<ToastState>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!toast) return;

    const timeoutId = window.setTimeout(() => {
      setToast(null);
    }, TOAST_DURATION_MS);

    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  function showToast(tone: ToastTone, message: string) {
    setToast({ tone, message });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !nome.trim() ||
      !telefone.trim() ||
      !email.trim() ||
      status === "loading"
    ) {
      return;
    }

    if (!EMAIL_PATTERN.test(email.trim())) {
      showToast("error", "Indique um e-mail válido.");
      return;
    }
    if (!PHONE_PATTERN.test(telefone.trim())) {
      showToast("error", "Indique um número de telemóvel válido.");
      return;
    }
    if (!GHL_WEBHOOK_URL) {
      showToast("error", GENERIC_ERROR);
      return;
    }

    setStatus("loading");

    try {
      const response = await fetch(GHL_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nome.trim(),
          phone: telefone.trim(),
          email: email.trim(),
          source: "Coming Soon",
        }),
      });

      // The n8n workflow answers { ok: true } only after the opportunity exists;
      // anything else (non-2xx, empty or unexpected body) is treated as a failure.
      const result: unknown = await response.json().catch(() => null);
      const confirmed =
        typeof result === "object" &&
        result !== null &&
        (result as { ok?: unknown }).ok === true;

      if (!response.ok || !confirmed) {
        showToast("error", GENERIC_ERROR);
        return;
      }

      setNome("");
      setTelefone("");
      setEmail("");
      showToast("success", "Obrigado! Entraremos em contacto o mais breve possível.");
    } catch {
      showToast("error", GENERIC_ERROR);
    } finally {
      setStatus("idle");
    }
  }

  const toastNode = mounted
    ? createPortal(
        <AnimatePresence>
          {toast ? (
            <motion.div
              key={toast.message}
              className={`form-toast form-toast--${toast.tone}`}
              role={toast.tone === "error" ? "alert" : "status"}
              aria-live="polite"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="form-toast-message">{toast.message}</p>
              <button
                type="button"
                className="form-toast-dismiss"
                aria-label="Fechar notificação"
                onClick={() => setToast(null)}
              >
                ×
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>,
        document.body,
      )
    : null;

  return (
    <>
      {/* Entrance is CSS (globals.css, "Page entrance"): starts at first paint. */}
      <form
        onSubmit={handleSubmit}
        className="email-interest-form"
        noValidate
      >
        <div className="email-interest-form-row">
          <div className="email-interest-form-field">
            <label className="visually-hidden" htmlFor="nome">
              Nome
            </label>
            <input
              id="nome"
              name="nome"
              type="text"
              required
              autoComplete="name"
              value={nome}
              disabled={status === "loading"}
              onChange={(event) => setNome(event.target.value)}
              placeholder="Nome..."
              className="email-interest-form-input"
            />
          </div>

          <div className="email-interest-form-field">
            <label className="visually-hidden" htmlFor="telefone">
              Número de telemóvel
            </label>
            <input
              id="telefone"
              name="telefone"
              type="tel"
              required
              autoComplete="tel"
              value={telefone}
              disabled={status === "loading"}
              onChange={(event) => setTelefone(event.target.value)}
              placeholder="Telemóvel..."
              className="email-interest-form-input"
            />
          </div>
        </div>

        <div className="email-interest-form-field">
          <label className="visually-hidden" htmlFor="email">
            E-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            disabled={status === "loading"}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="E-mail..."
            className="email-interest-form-input"
          />
        </div>

        <div className="email-interest-form-actions">
          <SocialLinks />
          <motion.button
            type="submit"
            className="email-interest-form-submit"
            disabled={status === "loading"}
            whileHover={{ scale: status === "loading" ? 1 : 1.03 }}
            whileTap={{ scale: status === "loading" ? 1 : 0.97 }}
          >
            {status === "loading" ? "A reservar..." : "Reservar"}
          </motion.button>
        </div>
      </form>

      {toastNode}
    </>
  );
}
