"use client";

import { AnimatePresence, motion } from "motion/react";
import { type FormEvent, type ReactNode, useId, useState } from "react";
import { FaArrowRight, FaXmark, FaRegCircleCheck } from "react-icons/fa6";
import { cx } from "@/lib/cx";
import styles from "./SignupForm.module.css";

/** n8n webhook URL (workflow that adds the lead to the GoHighLevel pipeline). */
const GHL_WEBHOOK_URL = (process.env.NEXT_PUBLIC_GHL_WEBHOOK_URL ?? "").trim();

const PRIVACY_POLICY_URL = "https://www.livetech.pt/pt/politica-de-privacidade/";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GENERIC_ERROR = "Não foi possível reservar o teu lugar. Tenta novamente.";

type FieldName = "nome" | "email" | "telefone";
type FieldErrors = Partial<Record<FieldName, string>>;

/** The form's inputs, in order. `full`: spans both columns. */
const FIELDS: {
  name: FieldName;
  label: string;
  type: string;
  autoComplete: string;
  placeholder: string;
  full?: boolean;
}[] = [
  { name: "nome", label: "Nome", type: "text", autoComplete: "name", placeholder: "O teu nome", full: true },
  { name: "email", label: "E-mail", type: "email", autoComplete: "email", placeholder: "nome@agencia.pt" },
  { name: "telefone", label: "Telemóvel", type: "tel", autoComplete: "tel", placeholder: "912 345 678" },
];

const EMPTY_VALUES: Record<FieldName, string> = { nome: "", email: "", telefone: "" };

/**
 * Same rules as the n8n "Validar dados" node (and the current Coming Soon
 * form), so a number accepted here is never rejected by the workflow:
 * - Portuguese (9 digits, with or without +351): mobile 91/92/93/96 or landline 2x;
 * - any other country must carry its code with + or 00.
 */
function normalizePhone(value: string): string | null {
  let phone = value.replace(/[\s().-]/g, "");
  if (phone.startsWith("00")) phone = "+" + phone.slice(2);
  if (/^\d{9}$/.test(phone)) phone = "+351" + phone;

  if (!/^\+[1-9]\d{7,14}$/.test(phone)) return null;
  if (phone.startsWith("+351") && !/^\+351(9[1236]\d{7}|2\d{8})$/.test(phone)) {
    return null;
  }
  return phone;
}

function validateField(field: FieldName, value: string): string | undefined {
  const trimmed = value.trim();

  if (field === "nome") {
    if (!trimmed) return "Indica o teu nome.";
    if (trimmed.length < 2) return "O nome deve ter pelo menos 2 caracteres.";
    if (trimmed.length > 100) return "O nome é demasiado longo.";
    return undefined;
  }

  if (field === "telefone") {
    if (!trimmed) return "Indica o teu telemóvel.";
    if (!normalizePhone(trimmed)) return "Número inválido (ex.: 912345678).";
    return undefined;
  }

  if (!trimmed) return "Indica o teu e-mail.";
  if (!EMAIL_PATTERN.test(trimmed) || trimmed.length > 254) {
    return "E-mail inválido (ex.: nome@agencia.pt).";
  }
  return undefined;
}

type Status = "idle" | "loading" | "done";

/**
 * "Reserva o teu lugar" card (landing proposal form). Posts to the same n8n
 * webhook as the current Coming Soon page and only shows the confirmation
 * once the workflow answers { ok: true }.
 */
export function SignupForm({ id }: { id?: string }) {
  const [values, setValues] = useState(EMPTY_VALUES);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState("");
  const uid = useId();
  const fieldId = (field: FieldName) => `${uid}-${field}`;

  function handleChange(field: FieldName, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    // Once a field has shown an error, re-check it as the visitor types.
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: validateField(field, value) }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;
    setFormError(null);

    const next: FieldErrors = Object.fromEntries(
      FIELDS.map(({ name }) => [name, validateField(name, values[name])]),
    );
    setErrors(next);

    const firstInvalid = FIELDS.find(({ name }) => next[name])?.name;
    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus();
      return;
    }

    if (!GHL_WEBHOOK_URL) {
      setFormError(GENERIC_ERROR);
      return;
    }

    setStatus("loading");
    try {
      const response = await fetch(GHL_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.nome.trim(),
          phone: values.telefone.trim(),
          email: values.email.trim(),
          source: "Coming Soon",
        }),
      });

      // The workflow answers { ok: true } only after the opportunity exists;
      // anything else is treated as a failure.
      const result: unknown = await response.json().catch(() => null);
      const confirmed =
        typeof result === "object" &&
        result !== null &&
        (result as { ok?: unknown }).ok === true;

      if (response.status === 400) {
        setFormError("Os dados indicados não são válidos. Verifica os campos e tenta novamente.");
        setStatus("idle");
        return;
      }
      if (!response.ok || !confirmed) {
        setFormError(GENERIC_ERROR);
        setStatus("idle");
        return;
      }

      setSubmittedName(values.nome.trim());
      setStatus("done");
    } catch {
      setFormError(GENERIC_ERROR);
      setStatus("idle");
    }
  }

  const loading = status === "loading";
  const done = status === "done";

  /** Back to an empty form so another person can sign up. */
  function handleReset() {
    setValues(EMPTY_VALUES);
    setErrors({});
    setFormError(null);
    setStatus("idle");
    requestAnimationFrame(() => document.getElementById(fieldId("nome"))?.focus());
  }

  return (
    <div id={id} className={styles.card}>
      <div className={styles.stack}>
        {/* The form always stays rendered (hidden while the confirmation shows)
            so the card keeps exactly the same height in both states. */}
        <form
          className={cx(styles.layer, styles.formLayer, done && styles.layerHidden)}
          onSubmit={handleSubmit}
          noValidate
          inert={done}
          aria-hidden={done || undefined}
        >
          <h2 className={styles.title}>Reserva o teu lugar</h2>

          <div className={styles.fields}>
            {FIELDS.map(({ name, label, full, ...input }) => {
              const inputId = fieldId(name);
              const error = errors[name];
              return (
                <Field
                  key={name}
                  label={label}
                  id={inputId}
                  error={error}
                  className={full ? styles.full : undefined}
                >
                  <input
                    id={inputId}
                    name={name}
                    {...input}
                    value={values[name]}
                    disabled={loading}
                    onChange={(e) => handleChange(name, e.target.value)}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${inputId}-error` : undefined}
                  />
                </Field>
              );
            })}
          </div>

          {formError ? (
            <p className={styles.formError} role="alert">
              {formError}
            </p>
          ) : null}

          <button type="submit" className={styles.submit} disabled={loading}>
            {loading ? "A reservar…" : "Reservar o meu lugar"}
            <FaArrowRight aria-hidden className={styles.submitIcon} />
          </button>

          <p className={styles.privacy}>
            Ao submeter, aceitas que os teus dados sejam tratados de acordo com a
            nossa{" "}
            <a href={PRIVACY_POLICY_URL} target="_blank" rel="noopener noreferrer">
              Política de Privacidade
            </a>
            .
          </p>
        </form>

        <AnimatePresence initial={false}>
          {done ? (
            <motion.div
              key="done"
              className={cx(styles.layer, styles.done)}
              role="status"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <FaRegCircleCheck className={styles.doneIcon} aria-hidden />
              <p className={styles.doneTitle}>Lugar reservado.</p>
              <p className={styles.doneText}>
                Obrigado, {submittedName}. Iremos entrar em contacto o mais
                brevemente possível.
              </p>
              <button type="button" className={styles.again} onClick={handleReset}>
                <FaXmark aria-hidden className={styles.againIcon} />
                Fechar
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Field({
  label,
  id,
  error,
  className,
  children,
}: {
  label: string;
  id: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx(styles.field, error && styles.invalid, className)}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
