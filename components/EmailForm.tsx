"use client";

import SocialLinks from "@/components/SocialLinks";
import { AnimatePresence, motion } from "motion/react";
import { FormEvent, ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";

/** n8n webhook URL (workflow that adds the lead to the GoHighLevel pipeline). */
const GHL_WEBHOOK_URL = (process.env.NEXT_PUBLIC_GHL_WEBHOOK_URL ?? "").trim();

const PRIVACY_POLICY_URL = "https://www.livetech.pt/pt/politica-de-privacidade/";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GENERIC_ERROR = "Erro ao efetuar o registo. Tente novamente.";

type FieldName = "nome" | "telefone" | "email";
type FieldErrors = Partial<Record<FieldName, string>>;

/**
 * Same rules as the n8n "Validar dados" node, so a number accepted here is
 * never rejected by the workflow:
 * - Portuguese (9 digits, with or without +351): mobile 91/92/93/96 or landline 2x;
 * - any other country must carry its code with + or 00;
 * - 8 or more identical digits in a row (e.g. 1111111111) is never a real number.
 * Returns the number as +<digits>, or null when it is not valid.
 */
function normalizePhone(value: string): string | null {
  let phone = value.replace(/[\s().-]/g, "");
  if (phone.startsWith("00")) phone = "+" + phone.slice(2);
  if (/^\d{9}$/.test(phone)) phone = "+351" + phone;

  if (!/^\+[1-9]\d{7,14}$/.test(phone)) return null;
  if (phone.startsWith("+351") && !/^\+351(9[1236]\d{7}|2\d{8})$/.test(phone)) {
    return null;
  }
  if (/(\d)\1{7,}/.test(phone)) return null;
  return phone;
}

function validateField(field: FieldName, value: string): string | undefined {
  const trimmed = value.trim();

  if (field === "nome") {
    if (!trimmed) return "Indique o seu nome.";
    if (trimmed.length < 2) return "O nome deve ter pelo menos 2 caracteres.";
    if (trimmed.length > 100) return "O nome é demasiado longo.";
    return undefined;
  }

  if (field === "telefone") {
    if (!trimmed) return "Indique o seu telemóvel.";
    if (!normalizePhone(trimmed)) {
      return "Telemóvel inválido (ex.: 912345678).";
    }
    return undefined;
  }

  if (!trimmed) return "Indique o seu e-mail.";
  if (!EMAIL_PATTERN.test(trimmed) || trimmed.length > 254) {
    return "E-mail inválido (ex.: nome@dominio.pt).";
  }
  return undefined;
}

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
  const [errors, setErrors] = useState<FieldErrors>({});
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

  /** Updates a field and, once it has shown an error, re-checks it as the user types. */
  function handleChange(
    field: FieldName,
    value: string,
    setValue: (value: string) => void,
  ) {
    setValue(value);
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: validateField(field, value) }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;

    const nextErrors: FieldErrors = {
      nome: validateField("nome", nome),
      telefone: validateField("telefone", telefone),
      email: validateField("email", email),
    };
    setErrors(nextErrors);

    const firstInvalid = (Object.keys(nextErrors) as FieldName[]).find(
      (field) => nextErrors[field],
    );
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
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

      if (response.status === 400) {
        showToast("error", "Os dados indicados não são válidos. Verifique os campos e tente novamente.");
        return;
      }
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
          <FormField label="Nome" id="nome" error={errors.nome}>
            <input
              id="nome"
              name="nome"
              type="text"
              required
              autoComplete="name"
              value={nome}
              disabled={status === "loading"}
              onChange={(event) => handleChange("nome", event.target.value, setNome)}
              placeholder="Nome..."
              className="email-interest-form-input"
              aria-invalid={errors.nome ? true : undefined}
              aria-describedby={errors.nome ? "nome-error" : undefined}
            />
          </FormField>

          <FormField label="Número de telemóvel" id="telefone" error={errors.telefone}>
            <input
              id="telefone"
              name="telefone"
              type="tel"
              required
              autoComplete="tel"
              value={telefone}
              disabled={status === "loading"}
              onChange={(event) => handleChange("telefone", event.target.value, setTelefone)}
              placeholder="Telemóvel..."
              className="email-interest-form-input"
              aria-invalid={errors.telefone ? true : undefined}
              aria-describedby={errors.telefone ? "telefone-error" : undefined}
            />
          </FormField>
        </div>

        <FormField label="E-mail" id="email" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            disabled={status === "loading"}
            onChange={(event) => handleChange("email", event.target.value, setEmail)}
            placeholder="E-mail..."
            className="email-interest-form-input"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
        </FormField>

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

        <p className="email-interest-form-privacy">
          Ao submeter, aceita que os seus dados sejam tratados para o contactarmos
          sobre o lançamento, nos termos da{" "}
          <a href={PRIVACY_POLICY_URL} target="_blank" rel="noopener noreferrer">
            Política de Privacidade
          </a>
          .
        </p>
      </form>

      {toastNode}
    </>
  );
}

type FormFieldProps = {
  label: string;
  id: FieldName;
  error?: string;
  children: ReactNode;
};

/** Input box with its error message shown just above it (in the gap between fields). */
function FormField({ label, id, error, children }: FormFieldProps) {
  return (
    <div className="email-interest-form-group">
      {error ? (
        <p id={`${id}-error`} className="email-interest-form-error" role="alert">
          {error}
        </p>
      ) : null}
      <div className={`email-interest-form-field${error ? " is-invalid" : ""}`}>
        <label className="visually-hidden" htmlFor={id}>
          {label}
        </label>
        {children}
      </div>
    </div>
  );
}
