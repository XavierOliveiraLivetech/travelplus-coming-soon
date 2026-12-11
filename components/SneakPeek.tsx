"use client";

import { AnimatePresence, motion } from "motion/react";
import { type ComponentType, useState } from "react";
import type { IconType } from "react-icons";
import {
  FaLayerGroup,
  FaMagnifyingGlass,
  FaReceipt,
  FaRegFilePdf,
} from "react-icons/fa6";
import { cx } from "@/lib/cx";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { MotionToggle } from "./MotionToggle";
import type { FlowDemoProps } from "./flow/FlowDemo";
import { OperadoresFlow } from "./flow/OperadoresFlow";
import { PesquisaFlow } from "./flow/PesquisaFlow";
import { PlatformFlow } from "./flow/PlatformFlow";
import { PropostaFlow } from "./flow/PropostaFlow";
import styles from "./SneakPeek.module.css";

type Sneak = {
  id: string;
  title: string;
  body: string;
  icon: IconType;
  Flow: ComponentType<FlowDemoProps>;
  /** Shows prices, so the stacked layout adds "Preços meramente ilustrativos". */
  hasPrices: boolean;
};

/** The four sneaks already shown on the current Coming Soon page. */
const SNEAKS: Sneak[] = [
  {
    id: "pesquisa",
    title: "Pesquisa agrupada",
    body: "O mesmo hotel, de todos os operadores, num só cartão.",
    icon: FaMagnifyingGlass,
    Flow: PesquisaFlow,
    hasPrices: true,
  },
  {
    id: "operadores",
    title: "Operadores integrados",
    body: "Os operadores com que já trabalhas, ligados desde o primeiro dia.",
    icon: FaLayerGroup,
    Flow: OperadoresFlow,
    hasPrices: false,
  },
  {
    id: "orcamento",
    title: "Orçamento em 3 minutos",
    body: "Da pesquisa ao pagamento, em tempo recorde.",
    icon: FaReceipt,
    Flow: PlatformFlow,
    hasPrices: true,
  },
  {
    id: "pdf",
    title: "Proposta em PDF",
    body: "Uma proposta com a imagem da tua agência, pronta a enviar.",
    icon: FaRegFilePdf,
    Flow: PropostaFlow,
    hasPrices: true,
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

/** Below this the list and the window no longer sit side by side. */
const STACKED_QUERY = "(max-width: 1023px)";

/**
 * Phones and tablets: no picker. Each sneak's title is followed by its own
 * demo window, one after another. A demo only runs while it is on screen
 * (FlowDemo's useSectionActive), loops on its own and has its own pause
 * button in its app bar.
 */
function SneakStack({ onDark }: { onDark: boolean }) {
  return (
    <ol
      className={cx(styles.stack, onDark && styles.onDark)}
      aria-label="Funcionalidades em pré-visualização"
    >
      {SNEAKS.map((sneak) => {
        const Icon = sneak.icon;
        return (
          // No data-reveal: this list mounts after hydration, once ScrollReveal
          // has already collected its elements, so it would never fade in.
          <li key={sneak.id} className={styles.stackItem}>
            <div className={styles.stackHead}>
              <span className={styles.icon}>
                <Icon aria-hidden />
              </span>
              <span className={styles.text}>
                <h3 className={styles.itemTitle}>{sneak.title}</h3>
                <p className={styles.itemBody}>{sneak.body}</p>
              </span>
            </div>
            <div className={styles.windowCol}>
              <div className={styles.window}>
                <sneak.Flow embedded />
              </div>
              {sneak.hasPrices ? (
                <p className={styles.priceNote}>Preços meramente ilustrativos</p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * "Uma espreitadela": the list on the left picks a sneak, the window on the
 * right plays it. When a demo finishes it moves on to the next one, like
 * the current page's gallery. Narrower screens get SneakStack instead.
 */
export function SneakPeek({ onDark = false }: { onDark?: boolean }) {
  const stacked = useMediaQuery(STACKED_QUERY);
  return stacked ? <SneakStack onDark={onDark} /> : <SneakPicker onDark={onDark} />;
}

function SneakPicker({ onDark }: { onDark: boolean }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = usePrefersReducedMotion();
  const current = SNEAKS[active];

  const go = (index: number) => {
    setPaused(false);
    setActive((index + SNEAKS.length) % SNEAKS.length);
  };

  return (
    <div className={cx(styles.layout, onDark && styles.onDark)}>
      {/* List and window enter together on scroll, like the landing's CTA
          copy and visual (data-reveal-group) */}
      <ol
        className={styles.list}
        aria-label="Funcionalidades em pré-visualização"
        data-reveal
        data-reveal-group="sneak"
      >
        {SNEAKS.map((sneak, i) => {
          const Icon = sneak.icon;
          const isActive = i === active;
          return (
            <li key={sneak.id}>
              <button
                type="button"
                className={cx(styles.item, isActive && styles.itemActive)}
                aria-pressed={isActive}
                aria-controls="sneak-window"
                onClick={() => (isActive ? undefined : go(i))}
              >
                <span className={styles.icon}>
                  <Icon aria-hidden />
                </span>
                <span className={styles.text}>
                  <span className={styles.itemTitle}>{sneak.title}</span>
                  <span className={styles.itemBody}>{sneak.body}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className={styles.windowCol} data-reveal data-reveal-group="sneak">
        <div id="sneak-window" className={styles.window} aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={current.id}
              className={styles.slide}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease } }}
              exit={{ opacity: 0, y: -8, transition: { duration: 0.25, ease } }}
            >
              <p className="visually-hidden">Pré-visualização: {current.title}</p>
              <current.Flow
                embedded
                paused={paused}
                onCycleComplete={() => go(active + 1)}
                barAction={
                  reduced ? undefined : (
                    <MotionToggle
                      className={styles.toggle}
                      paused={paused}
                      onToggle={() => setPaused((p) => !p)}
                      label="a demonstração da plataforma"
                    />
                  )
                }
              />
            </motion.div>
          </AnimatePresence>
        </div>
        <p className={styles.priceNote}>Preços meramente ilustrativos</p>
      </div>
    </div>
  );
}
