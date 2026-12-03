"use client";

import { withBasePath } from "@/lib/basePath";
import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";

// ?v=2: remuxed with the index (moov) first so playback starts without a
// second request for the end of the file. Video frames are bit-identical.
const VIDEO_SRC = withBasePath(encodeURI("/Video/Video.mp4") + "?v=2");
const IMAGE_SRC = withBasePath("/Img/Background.webp");
// Centre 810x1080 slice of the same image at the same scale: on screens with
// aspect <= 3/4, object-fit: cover never shows more than this, so the visible
// pixels are identical while phones download ~half the bytes.
const IMAGE_PORTRAIT_SRC = withBasePath("/Img/Background-portrait.webp");
const PORTRAIT_MEDIA = "(max-aspect-ratio: 3/4)";
const LANDSCAPE_MEDIA = "not all and (max-aspect-ratio: 3/4)";

export default function BackgroundMedia() {
  // A <picture> opts out of React's automatic image preload, so preload the
  // one variant each screen will use (as the single <img> was before).
  preload(IMAGE_PORTRAIT_SRC, { as: "image", media: PORTRAIT_MEDIA });
  preload(IMAGE_SRC, { as: "image", media: LANDSCAPE_MEDIA });

  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoSrc, setVideoSrc] = useState<string | undefined>(undefined);
  const [isVideoReady, setIsVideoReady] = useState(false);

  // The 12 MB video only starts downloading once the page has loaded, so it
  // doesn't compete with the CSS, JS, font and images the first paint needs.
  // Until then the background image shows, exactly as it did while the video
  // was buffering.
  useEffect(() => {
    const start = () => setVideoSrc(VIDEO_SRC);

    if (document.readyState === "complete") {
      start();
      return;
    }

    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoSrc) return;

    const revealVideo = () => {
      video
        .play()
        .then(() => setIsVideoReady(true))
        .catch(() => setIsVideoReady(true));
    };

    if (video.readyState >= 3) {
      revealVideo();
      return;
    }

    video.addEventListener("canplaythrough", revealVideo, { once: true });

    return () => {
      video.removeEventListener("canplaythrough", revealVideo);
    };
  }, [videoSrc]);

  return (
    <div className="coming-soon-background">
      <picture>
        <source media={PORTRAIT_MEDIA} srcSet={IMAGE_PORTRAIT_SRC} type="image/webp" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={IMAGE_SRC}
          alt=""
          className="coming-soon-background-image"
        />
      </picture>

      <video
        ref={videoRef}
        className={`coming-soon-background-video${isVideoReady ? " is-ready" : ""}`}
        src={videoSrc}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />

      <div className="coming-soon-background-overlay" aria-hidden="true" />
    </div>
  );
}
