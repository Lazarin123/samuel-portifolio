import React, { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import "./Home.scss";
import VideoHome from "../../assets/hero-video.mp4";

export default function Home() {
  const { t } = useTranslation();
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // O React nem sempre aplica `muted` no DOM; o iOS bloqueia autoplay sem isso.
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");

    const tryPlay = () => {
      const promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(() => {
          /* autoplay bloqueado (ex.: Modo de Pouca Energia): o fundo do hero fica visível */
        });
      }
    };

    tryPlay();

    // Tenta de novo quando o vídeo estiver pronto
    video.addEventListener("loadedmetadata", tryPlay);
    video.addEventListener("canplay", tryPlay);

    // Se o iOS bloqueou, o primeiro toque na página libera a reprodução
    const onFirstInteraction = () => {
      tryPlay();
      window.removeEventListener("touchstart", onFirstInteraction);
      window.removeEventListener("click", onFirstInteraction);
    };
    window.addEventListener("touchstart", onFirstInteraction, {
      passive: true,
    });
    window.addEventListener("click", onFirstInteraction);

    // Retoma o vídeo ao voltar para a aba/app
    const onVisibility = () => {
      if (!document.hidden) tryPlay();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      video.removeEventListener("loadedmetadata", tryPlay);
      video.removeEventListener("canplay", tryPlay);
      window.removeEventListener("touchstart", onFirstInteraction);
      window.removeEventListener("click", onFirstInteraction);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <section id="hero" className="hero">
      {/* O vídeo entra aqui, antes do overlay */}
      <video
        ref={videoRef}
        className="hero__video"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden="true"
      >
        <source src={VideoHome} type="video/mp4" />
        Seu navegador não suporta vídeos.
      </video>

      <div className="hero__overlay"></div>

      <div className="hero__content">
        <h1 className="hero__name">Samuel Lazarin</h1>
        <h2 className="hero__subtitle">{t("hero.role")}</h2>

        <h3 className="hero__tech-subtitle">
          <span>{t("hero.subtitle")}</span>
        </h3>

        <div className="hero__socials">
          <a
            href="https://www.linkedin.com/in/samuel-lazarin/"
            target="_blank"
            rel="noreferrer"
            className="hero__social-link"
          >
            LinkedIn
          </a>
          <a
            href="https://github.com/Lazarin123"
            target="_blank"
            rel="noreferrer"
            className="hero__social-link"
          >
            GitHub
          </a>
          <a
            href="https://www.instagram.com/sam_lazarin"
            target="_blank"
            rel="noreferrer"
            className="hero__social-link"
          >
            Instagram
          </a>
        </div>
      </div>

      <a href="#about" className="hero__scroll">
        <span>↓</span>
        <p>{t("hero.scroll_down")}</p>
      </a>
    </section>
  );
}
