// A project's reel, playing on an iPhone in its details, and Cinema view: the
// same phone, much larger, over the page.
//
// There is one <video>. It lives in a <dialog> that ProjectReel.css shows in
// place while it is closed; Cinema view opens that dialog as a modal. So the
// video is never moved, copied or downloaded twice, and it plays straight on.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { X } from "lucide-react";
import "./ProjectReel.css";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
function onMotionChange(callback) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
// True in the prerendered HTML, so nothing plays before the visitor's choice is known.
function useReducedMotion() {
  return useSyncExternalStore(onMotionChange, () => window.matchMedia(REDUCED_MOTION).matches, () => true);
}

function Phone({ children }) {
  return (
    <div className="phone">
      <span className="phone-button is-action" />
      <span className="phone-button is-volume-up" />
      <span className="phone-button is-volume-down" />
      <span className="phone-button is-power" />
      <div className="phone-glass">
        <span className="phone-island" />
      </div>
      {children}
    </div>
  );
}

// reel: { src, poster, title }
export default function ProjectReel({ reel, name }) {
  const stageRef = useRef(null);
  const videoRef = useRef(null);
  const cinemaRef = useRef(null);
  const openerRef = useRef(null); // the button Cinema view was opened with
  const [visible, setVisible] = useState(false);
  const [seen, setSeen] = useState(false); // the poster waits for this: browsers load it at once
  const [cinema, setCinema] = useState(false);
  const reducedMotion = useReducedMotion();

  // On screen or not. A closed popup counts as off screen, so this also
  // starts the reel when the popup opens and stops it when it closes.
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const { isIntersecting } = entries.at(-1); // several changes can arrive at once; the last is current
      setVisible(isIntersecting);
      if (isIntersecting) setSeen(true);
    }, { threshold: 0.2 });
    observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, []);

  // With reduced motion it only plays from the controls in Cinema view.
  const playing = !reducedMotion && (cinema || visible);
  useEffect(() => {
    const video = videoRef.current;
    if (!playing) {
      video.pause();
      return;
    }
    // Refused (a phone saving power, say) or cut short by a pause: the poster
    // or the current frame stays, and Cinema view has a play button.
    video.play().catch(() => {});
  }, [playing, cinema]);

  const open = (e) => {
    openerRef.current = e.currentTarget;
    cinemaRef.current.showModal();
    setCinema(true);
  };
  const onClose = () => {
    setCinema(false);
    openerRef.current?.focus({ preventScroll: true }); // Safari doesn't focus a clicked button, so it can't restore it
  };

  return (
    <div className="reel">
      <div className="reel-stage" ref={stageRef}>
        {/* Keeps the phone in the popup while the real one is in Cinema view. */}
        {cinema && (
          <Phone>
            <img className="phone-media" src={reel.poster} alt="" />
          </Phone>
        )}
        <button type="button" className="reel-open" aria-haspopup="dialog" aria-label={`Watch the ${name} reel in Cinema view`} onClick={open} />
        <dialog
          ref={cinemaRef}
          className="reel-cinema"
          role={cinema ? undefined : "presentation"}
          aria-label={cinema ? `${name} reel, Cinema view` : undefined}
          onClose={onClose}
          onClick={(e) => cinema && e.target === e.currentTarget && e.currentTarget.close()}
        >
          <button type="button" className="icon-link reel-close" aria-label="Close Cinema view" onClick={() => cinemaRef.current.close()}>
            <X size={20} strokeWidth={2.4} />
          </button>
          <p className="reel-title">{reel.title}</p>
          <Phone>
            <video
              ref={videoRef}
              className="phone-media"
              src={reel.src}
              poster={seen ? reel.poster : undefined}
              preload="none"
              loop
              playsInline
              muted={!cinema}
              controls={cinema}
              aria-label={`${name} reel`}
            />
          </Phone>
        </dialog>
      </div>
      <button type="button" className="reel-link" aria-haspopup="dialog" onClick={open}>
        Cinema view <span aria-hidden="true">↗</span>
      </button>
    </div>
  );
}
