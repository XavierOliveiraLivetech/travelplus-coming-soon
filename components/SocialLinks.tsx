"use client";

import { motion } from "motion/react";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaWhatsapp } from "react-icons/fa";

const links = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/livetech.pt/?locale=pt_PT",
    Icon: FaFacebookF,
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/travelplus.pt?hvrq=dWF4ZGNseXJ6OHZj",
    Icon: FaInstagram,
  },
  {
    name: "LinkedIn",
    href: "https://pt.linkedin.com/company/livetech-agencia-web",
    Icon: FaLinkedinIn,
  },
  {
    name: "WhatsApp",
    href: "https://wa.me/+351913447690",
    Icon: FaWhatsapp,
  },
];

export default function SocialLinks() {
  return (
    // Entrance (staggered fade/rise) is CSS (globals.css, "Page entrance"),
    // so it starts at first paint; Motion only handles hover and tap.
    <nav aria-label="Redes sociais" className="social-media-nav">
      {links.map(({ name, href, Icon }) => (
        <motion.a
          key={name}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={name}
          className="social-media-link"
          whileHover={{ y: -3, color: "#d87225" }}
          whileTap={{ scale: 0.94 }}
        >
          <Icon className="social-media-icon" aria-hidden />
        </motion.a>
      ))}
    </nav>
  );
}
