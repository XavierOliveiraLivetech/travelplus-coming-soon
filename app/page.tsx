"use client";

import BackgroundMedia from "@/components/BackgroundMedia";
import EmailForm from "@/components/EmailForm";
import Gallery from "@/components/Gallery";
import Logo from "@/components/Logo";
import { withBasePath } from "@/lib/basePath";
import { MotionConfig, motion } from "motion/react";

const LIVETECH_LOGO_SRC = withBasePath("/Logos/Livetech.webp");

/*
 * The page entrance (header, title, CTA, gallery, footer, form, social icons
 * and the "Reserve já" underline) is a CSS animation — see "Page entrance" in
 * globals.css — so it starts at first paint instead of waiting for hydration.
 * Its timings are the ones the previous Motion variants produced.
 */
export default function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="coming-soon-page">
        <BackgroundMedia />

        <div className="coming-soon-scale">
          <header className="coming-soon-header">
            <Logo />
          </header>

          <div className="coming-soon-body">
            <main className="coming-soon-main">
              <div className="text">
                <h1 className="coming-soon-title">
                  <span className="coming-soon-title-line">
                    Há uma novidade a caminho.
                  </span>
                  <span className="coming-soon-title-line">
                    E promete mudar a forma como trabalha
                  </span>
                </h1>
              </div>

              <div className="cta">
                <p className="coming-soon-description">
                  <span className="coming-soon-description-line">
                    Quer fazer parte desta viagem?
                  </span>{" "}
                  <span className="coming-soon-description-line">
                    <span className="coming-soon-reserve-highlight">
                      Reserve já
                    </span>{" "}
                    o seu lugar.
                  </span>
                </p>

                <div className="coming-soon-form-section">
                  <EmailForm />
                </div>
              </div>
            </main>

            <Gallery />
          </div>

          <footer className="coming-soon-footer">
            <p className="coming-soon-copyright">
              <span>© Copyright 2026 .</span>
              <motion.a
                href="https://www.livetech.pt/pt/agencia/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Livetech"
                className="coming-soon-copyright-logo-link"
                whileHover={{ opacity: 0.85 }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={LIVETECH_LOGO_SRC}
                  alt="Livetech"
                  width={140}
                  height={38}
                  className="coming-soon-copyright-logo"
                />
              </motion.a>
            </p>
          </footer>
        </div>
      </div>
    </MotionConfig>
  );
}
