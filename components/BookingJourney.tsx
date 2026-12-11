"use client";

import { useEffect, useRef, useState } from "react";
import {
  FaCheckDouble,
  FaPaperclip,
  FaRegFilePdf,
  FaRegMoon,
} from "react-icons/fa6";
import type { CssVars } from "@/lib/cssVars";
import { cx } from "@/lib/cx";
import type { OperatorId } from "@/lib/operators";
import { useSectionActive } from "@/lib/useSectionActive";
import { OperatorLogo } from "./flow/kit";
import styles from "./BookingJourney.module.css";

/**
 * "Soa familiar?": the four steps an agency goes through today to turn a
 * client's request into a booking, each with the problem it hits and a small
 * fragment that shows it happening. The steps play one after the other the
 * first time the list comes on screen, then rest on their final frame; under
 * reduced motion they simply show that frame. The fragments are illustration
 * (hidden from assistive tech); the step text carries the meaning.
 */

type Step = {
  key: string;
  title: string;
  body: string;
  Visual: () => React.JSX.Element;
};

/* ——— 1. Pesquisar: one page per operator, stacked up ——— */

const PAGE_OPS: OperatorId[] = ["travelplan", "soltour", "tui", "newblue"];

function PagesVisual() {
  return (
    <div className={styles.pages}>
      {PAGE_OPS.map((op, i) => (
        <span
          key={op}
          className={cx(styles.page, styles.in)}
          style={{ ...at(i * 260), "--i": i } as CssVars}
        >
          <span className={styles.pageBar}>
            <span className={styles.pageDots}>
              <i />
              <i />
              <i />
            </span>
            <OperatorLogo id={op} className={styles.pageLogo} />
          </span>
          <span className={styles.pageBody}>
            <span className={styles.pageSearch}>
              <i />
              <i />
              <b />
            </span>
            <span className={styles.pageLines}>
              <i />
              <i />
            </span>
          </span>
        </span>
      ))}
    </div>
  );
}

/* ——— 2. Orçamentar: one more version every time something changes ——— */

const VERSIONS = ["orcamento_v1.pdf", "orcamento_v2.pdf", "orcamento_v3.pdf"];

function VersionsVisual() {
  return (
    <div className={styles.files}>
      {VERSIONS.map((name, i) => {
        const last = i === VERSIONS.length - 1;
        return (
          <span
            key={name}
            className={cx(styles.file, last && styles.fileLast, styles.in)}
            style={at(i * 380)}
          >
            <FaRegFilePdf aria-hidden />
            <span className={cx(!last && styles.strike)} style={at(i * 380 + 380)}>
              {name}
            </span>
          </span>
        );
      })}
    </div>
  );
}

/* ——— 3. Enviar: the answer comes hours later ——— */

function ChatVisual() {
  return (
    <div className={styles.chat}>
      <span className={cx(styles.bubbleOut, styles.in)} style={at(0)}>
        <FaPaperclip aria-hidden /> Segue a proposta para Cabo Verde
        <small>
          10:12 <FaCheckDouble aria-hidden />
        </small>
      </span>
      <span className={cx(styles.gap, styles.in)} style={at(500)}>
        6 horas depois
      </span>
      <span className={styles.replySlot}>
        <span className={styles.typing} style={at(800)}>
          <i />
          <i />
          <i />
        </span>
        <span className={cx(styles.bubbleIn, styles.pop)} style={at(1700)}>
          Vou pensar…
          <small>16:40</small>
        </span>
      </span>
    </div>
  );
}

/* ——— 4. Reservar: the client is ready, the agency is closed ——— */

function ClosedVisual() {
  return (
    <div className={styles.phone}>
      <span className={cx(styles.closedPill, styles.in)} style={at(0)}>
        <FaRegMoon aria-hidden /> Fechado · abre seg. às 9:00
      </span>
      <span className={cx(styles.notice, styles.pop)} style={at(500)}>
        <b>Cliente · Sáb 23:14</b>
        Quero reservar já o Riu Palace!
      </span>
      <span className={cx(styles.noAnswer, styles.in)} style={at(1300)}>
        Sem resposta
      </span>
    </div>
  );
}

const STEPS: Step[] = [
  {
    key: "pesquisar",
    title: "Múltiplos separadores abertos",
    body: "O mesmo pedido, pesquisado operador a operador, num separador para cada um.",
    Visual: PagesVisual,
  },
  {
    key: "orcamentar",
    title: "Várias versões do mesmo orçamento",
    body: "O orçamento sofre uma alteração e és obrigado a criar uma nova versão.",
    Visual: VersionsVisual,
  },
  {
    key: "enviar",
    title: "Respostas demoradas",
    body: "Envias a proposta e recebes a resposta horas mais tarde: “vou pensar”.",
    Visual: ChatVisual,
  },
  {
    key: "reservar",
    title: "Pedidos fora do horário de funcionamento",
    body: "Um cliente quer reservar, mas a tua agência está fechada e a venda arrefece.",
    Visual: ClosedVisual,
  },
];

/** Delay between one step starting and the next. */
const STEP_MS = 1100;

function at(ms: number) {
  return { "--at": `${ms}ms` } as CssVars;
}

export function BookingJourney() {
  const ref = useRef<HTMLOListElement>(null);
  const inView = useSectionActive(ref, 0.3);
  // Plays once: stays on after the first time the list is on screen.
  const [played, setPlayed] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- latch the first view
    if (inView) setPlayed(true);
  }, [inView]);

  return (
    <ol
      ref={ref}
      className={styles.journey}
      data-on={played || undefined}
      style={{ "--step-ms": `${STEP_MS}ms` } as CssVars}
    >
      {STEPS.map(({ key, title, body, Visual }, i) => (
        // data-reveal: each step fades in on scroll, like the landing's steps
        <li key={key} className={styles.step} style={{ "--i": i } as CssVars} data-reveal>
          <article className={styles.card}>
            <div className={styles.visual} aria-hidden="true">
              <Visual />
            </div>
            <h3 className={styles.title}>{title}</h3>
            <p className={styles.body}>{body}</p>
          </article>
        </li>
      ))}
    </ol>
  );
}
