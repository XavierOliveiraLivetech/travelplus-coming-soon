import { FaFacebookF, FaInstagram, FaLinkedinIn } from "react-icons/fa";
import { FaArrowRight } from "react-icons/fa6";
import { BookingJourney } from "@/components/BookingJourney";
import { GrowBand } from "@/components/GrowBand";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SignupForm } from "@/components/SignupForm";
import { SneakPeek } from "@/components/SneakPeek";
import { PlatformFlow } from "@/components/flow/PlatformFlow";
import { withBasePath } from "@/lib/basePath";
import type { CssVars } from "@/lib/cssVars";
import { cx } from "@/lib/cx";
import { OP_BY_ID, type OperatorId } from "@/lib/operators";
import styles from "./page.module.css";

const SOCIAL = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/travelplus.pt",
    Icon: FaInstagram,
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61597051382353",
    Icon: FaFacebookF,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/147038811/",
    Icon: FaLinkedinIn,
  },
];

/** w × h: the files' pixel sizes, used to give every logo the same area. */
const OPERATOR_LOGOS: { id: OperatorId; w: number; h: number }[] = [
  { id: "travelplan", w: 456, h: 100 },
  { id: "soltour", w: 624, h: 161 },
  { id: "solferias", w: 300, h: 300 },
  { id: "soltropico", w: 432, h: 144 },
  { id: "tui", w: 175, h: 76 },
  { id: "newblue", w: 539, h: 190 },
  { id: "viajartours", w: 500, h: 124 },
  { id: "nortravel", w: 218, h: 35 },
];

/**
 * Equal-area sizing: one height for every logo made long wordmarks
 * (Nortravel, Travelplan) huge and the square Solférias mark tiny. Height
 * ∝ 1/√(width/height) gives each logo the same area, so they weigh the same.
 */
const logoHeightFactor = (w: number, h: number) => (1 / Math.sqrt(w / h)).toFixed(3);

function SocialLinks({ className }: { className?: string }) {
  return (
    <ul className={cx(styles.social, className)}>
      {SOCIAL.map(({ name, href, Icon }) => (
        <li key={name}>
          <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name}>
            <Icon aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <div className={styles.page}>
      <a href="#conteudo" className={styles.skipLink}>
        Saltar para o conteúdo
      </a>
      <ScrollReveal />

      {/* ——— Hero: light ground with drifting colour blobs (landing proposal) ——— */}
      <header className={styles.hero}>
        <div className={styles.blobs} aria-hidden="true">
          <span className={cx(styles.glowWarm, styles.heroGlowA)} />
          <span className={cx(styles.glowOrange, styles.heroGlowB)} />
          <span className={cx(styles.glowLavender, styles.heroGlowC)} />
        </div>

        <div className={styles.topBar}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.logo}
            src={withBasePath("/brand/logo-mark.webp")}
            alt="TravelPlus"
            width={152}
            height={82}
          />
          <div className={styles.topActions}>
            <SocialLinks className={styles.socialTop} />
            <a href="#inscricao" className={styles.topCta}>
              Reservar lugar
            </a>
          </div>
        </div>

        <div className={styles.heroInner} id="conteudo">
          <div className={styles.heroCopy}>
            <h1 className={styles.heroTitle}>
              Várias ferramentas{" "}
              <span className={styles.accent}>num só lugar</span>
            </h1>
            <p className={styles.heroLead}>
              Pesquisa em vários operadores com um só clique, cria orçamentos em
              minutos e faz reservas diretamente no site da tua agência.
            </p>
          </div>

          {/* Text, demo and form are siblings so one column can read
              text → demo → form while two columns keep text + form on the
              left and the demo on the right (grid areas in the CSS) */}
          <div className={styles.heroVisual}>
            {/* Same demo as "Orçamento em 3 minutos" in the dark band */}
            <PlatformFlow priceNote />
          </div>

          <div className={styles.heroForm}>
            <SignupForm id="inscricao" />
          </div>
        </div>
      </header>

      <main>
        {/* ——— Today's path to a booking, step by step ——— */}
        <section className={styles.section} aria-labelledby="dores-title">
          <div className={styles.blobs} aria-hidden="true">
            <span className={cx(styles.glowWarm, styles.journeyGlowA)} />
            <span className={cx(styles.glowLavender, styles.journeyGlowB)} />
          </div>
          <div className={styles.inner}>
            <div className={styles.head} data-reveal>
              <p className={styles.kicker}>Soa familiar?</p>
              <h2 id="dores-title" className={styles.sectionTitle}>
                Demoras muito tempo a preparar um orçamento?
              </h2>
              <p className={styles.sectionLead}>
                Um fluxo de pesquisa demorado e uma organização complexa diminuem
                as vendas da tua agência.
              </p>
            </div>
            <BookingJourney />
          </div>
        </section>

        {/* ——— Dark band: the sneak peek (the four existing demos); grows to
            full width like the landing CTA ——— */}
        <section className={styles.bandSection} aria-labelledby="espreitar-title">
          <GrowBand className={styles.band}>
            <div className={styles.bandInner}>
              <div className={styles.head} data-reveal>
                <p className={cx(styles.kicker, styles.kickerOnDark)}>
                  E se fosse diferente?
                </p>
                <h2 id="espreitar-title" className={styles.bandTitle}>
                  Todas as ferramentas num só lugar.
                </h2>
                <p className={styles.bandLead}>
                  As nossas soluções prometem resolver os problemas da tua
                  agência.
                </p>
              </div>
              <SneakPeek onDark />
            </div>
          </GrowBand>
        </section>

        {/* ——— Operators + closing call share one set of soft colour glows,
             so they flow across the white/paper seam without a hard edge ——— */}
        <div className={styles.finale}>
          <div className={styles.blobs} aria-hidden="true">
            <span className={cx(styles.glowWarm, styles.finaleGlowA)} />
            <span className={cx(styles.glowOrange, styles.finaleGlowB)} />
            <span className={cx(styles.glowLavender, styles.finaleGlowC)} />
          </div>

          {/* ——— Operators ——— */}
          <section className={styles.operators} aria-label="Operadores">
            <div className={styles.inner}>
              <div className={styles.logos} data-reveal>
                <p>Vários operadores integrados</p>
                <ul>
                  {OPERATOR_LOGOS.map((op) => (
                    <li key={op.id}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={withBasePath(`/operators/${op.id}.webp`)}
                        alt={OP_BY_ID[op.id].name}
                        width={op.w}
                        height={op.h}
                        loading="lazy"
                        style={{ "--logo-h": logoHeightFactor(op.w, op.h) } as CssVars}
                      />
                    </li>
                  ))}
                  <li className={styles.more}>e mais</li>
                </ul>
              </div>
            </div>
          </section>

          {/* ——— Closing call: paper-toned band ——— */}
          <section className={styles.closing} aria-labelledby="fecho-title">
            <div className={styles.inner}>
              <div className={styles.cta} data-reveal>
                <h2 id="fecho-title" className={styles.sectionTitle}>
                  Estamos quase a descolar, queres fazer parte desta viagem?
                </h2>
                <p className={styles.sectionLead}>
                  Reserva já o teu lugar e fica a par de todas as novidades.
                </p>
                <a href="#inscricao" className={cx(styles.primaryButton, styles.ctaButton)}>
                  Reservar o meu lugar
                  <FaArrowRight aria-hidden />
                </a>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={styles.footerLogo}
            src={withBasePath("/brand/logo-mark.webp")}
            alt="TravelPlus"
            width={152}
            height={82}
            loading="lazy"
          />
          <SocialLinks className={styles.socialFooter} />
          <div className={styles.footerBottom}>
            <p className={styles.copyright}>
              <span>© Copyright 2026</span>
              <a
                href="https://www.livetech.pt/pt/agencia/"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.livetech}
                aria-label="Livetech"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={withBasePath("/Logos/Livetech.webp")}
                  alt=""
                  width={140}
                  height={38}
                  loading="lazy"
                />
              </a>
            </p>
            <p className={styles.footerLinks}>
              <a
                href="https://www.livetech.pt/pt/politica-de-privacidade/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Política de privacidade
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
