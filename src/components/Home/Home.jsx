// import React from "react";
// import { useTranslation } from "react-i18next";
// import "./Home.scss";
// import DesktopBg from "../../assets/desktop.jpeg";
// import MobileBg from "../../assets/mobile.jpeg";

// export default function Home() {
//   const { t } = useTranslation();

//   return (
//     <section id="hero" className="hero">
//       {/* Fundo: imagem desktop por padrão, imagem mobile até 768px */}
//       <picture className="hero__picture">
//         <source media="(max-width: 768px)" srcSet={MobileBg} />
//         <img
//           src={DesktopBg}
//           alt=""
//           className="hero__bg"
//           loading="eager"
//           decoding="async"
//           aria-hidden="true"
//         />
//       </picture>

//       <div className="hero__overlay"></div>

//       <div className="hero__content">
//         <h1 className="hero__name">Samuel Lazarin</h1>
//         <h2 className="hero__subtitle">{t("hero.role")}</h2>

//         <h3 className="hero__tech-subtitle">
//           <span>{t("hero.subtitle")}</span>
//         </h3>

//         <div className="hero__socials">
//           <a
//             href="https://www.linkedin.com/in/samuel-lazarin/"
//             target="_blank"
//             rel="noreferrer"
//             className="hero__social-link"
//           >
//             LinkedIn
//           </a>
//           <a
//             href="https://github.com/Lazarin123"
//             target="_blank"
//             rel="noreferrer"
//             className="hero__social-link"
//           >
//             GitHub
//           </a>
//           <a
//             href="https://www.instagram.com/sam_lazarin"
//             target="_blank"
//             rel="noreferrer"
//             className="hero__social-link"
//           >
//             Instagram
//           </a>
//         </div>
//       </div>

//       <a href="#about" className="hero__scroll">
//         <span>↓</span>
//         <p>{t("hero.scroll_down")}</p>
//       </a>
//     </section>
//   );
// }

import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import "./Home.scss";
import VideoDesktop from "../../assets/video-desktop.mp4";
import VideoMobile from "../../assets/video-mobile.mp4";

const MOBILE_BREAKPOINT = "(max-width: 768px)";

export default function Home() {
  const { t } = useTranslation();
  const videoRef = useRef(null);

  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(MOBILE_BREAKPOINT).matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia(MOBILE_BREAKPOINT);
    const handleMediaChange = (event) => {
      setIsMobile(event.matches);
    };

    setIsMobile(mediaQuery.matches);

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleMediaChange);
      return () => mediaQuery.removeEventListener("change", handleMediaChange);
    }

    mediaQuery.addListener(handleMediaChange);
    return () => mediaQuery.removeListener(handleMediaChange);
  }, []);

  const currentVideoSrc = isMobile ? VideoMobile : VideoDesktop;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // O React nem sempre aplica `muted` no DOM; o iOS bloqueia autoplay sem isso.
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");

    // Garante que a troca entre desktop e mobile carregue e rode o novo vídeo
    video.load();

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
  }, [currentVideoSrc]);

  return (
    <section id="hero" className="hero">
      {/* Fundo em vídeo: mobile até 768px, desktop acima de 768px */}
      <video
        ref={videoRef}
        key={currentVideoSrc}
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
        <source src={currentVideoSrc} type="video/mp4" />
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
