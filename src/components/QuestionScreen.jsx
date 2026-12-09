import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Heart } from 'lucide-react';
import { PROPOSAL_CONFIG } from '../config/proposalConfig';
import './QuestionScreen.css';

const VIEWPORT_MARGIN = 16;
const TOP_SAFE_MARGIN = 76;
const BOTTOM_SAFE_MARGIN = 24;
const YES_EXCLUSION_PADDING = 24;

function rectsOverlap(a, b) {
  return !(
    a.right <= b.left ||
    a.left >= b.right ||
    a.bottom <= b.top ||
    a.top >= b.bottom
  );
}

export function QuestionScreen({ onAccept }) {
  const yesButtonRef = useRef(null);
  const noButtonRef = useRef(null);
  const lastDodgeAtRef = useRef(0);

  const [isEscaping, setIsEscaping] = useState(false);
  const [noPosition, setNoPosition] = useState({ x: 0, y: 0 });
  const [dodgeCount, setDodgeCount] = useState(0);
  const [playfulMessage, setPlayfulMessage] = useState('');

  const getSafePosition = useCallback((currentPos) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const noRect = noButtonRef.current?.getBoundingClientRect();
    const btnWidth = noRect ? Math.ceil(noRect.width) : 112;
    const btnHeight = noRect ? Math.ceil(noRect.height) : 52;

    const minX = VIEWPORT_MARGIN;
    const maxX = Math.max(minX, vw - btnWidth - VIEWPORT_MARGIN);
    const minY = TOP_SAFE_MARGIN;
    const maxY = Math.max(minY, vh - btnHeight - BOTTOM_SAFE_MARGIN);

    const yesRect = yesButtonRef.current?.getBoundingClientRect();
    const forbiddenRect = yesRect
      ? {
          left: yesRect.left - YES_EXCLUSION_PADDING,
          right: yesRect.right + YES_EXCLUSION_PADDING,
          top: yesRect.top - YES_EXCLUSION_PADDING,
          bottom: yesRect.bottom + YES_EXCLUSION_PADDING,
        }
      : null;

    let bestCandidate = null;
    let bestScore = -Infinity;

    for (let attempt = 0; attempt < 48; attempt += 1) {
      const candidateX = minX + Math.random() * (maxX - minX);
      const candidateY = minY + Math.random() * (maxY - minY);

      const candidateRect = {
        left: candidateX,
        right: candidateX + btnWidth,
        top: candidateY,
        bottom: candidateY + btnHeight,
      };

      const hitsYes = forbiddenRect ? rectsOverlap(candidateRect, forbiddenRect) : false;

      const distFromCurrent = currentPos
        ? Math.hypot(candidateX - currentPos.x, candidateY - currentPos.y)
        : 120;

      if (!hitsYes && distFromCurrent >= 72) {
        return {
          x: Math.round(candidateX),
          y: Math.round(candidateY),
        };
      }

      // Score fallback candidate by distance from YES center + current position
      const yesCenterX = yesRect ? (yesRect.left + yesRect.right) / 2 : vw / 2;
      const yesCenterY = yesRect ? (yesRect.top + yesRect.bottom) / 2 : vh / 2;
      const distFromYes = Math.hypot(
        candidateX + btnWidth / 2 - yesCenterX,
        candidateY + btnHeight / 2 - yesCenterY
      );
      const score = (hitsYes ? -1000 : 0) + distFromYes + Math.min(distFromCurrent, 160);

      if (score > bestScore) {
        bestScore = score;
        bestCandidate = {
          x: Math.round(candidateX),
          y: Math.round(candidateY),
        };
      }
    }

    return (
      bestCandidate || {
        x: Math.round(minX),
        y: Math.round(minY),
      }
    );
  }, []);

  const dodgeNoButton = useCallback(() => {
    const now = performance.now();
    if (now - lastDodgeAtRef.current < 220) {
      return;
    }
    lastDodgeAtRef.current = now;

    const currentRect = noButtonRef.current?.getBoundingClientRect();
    const currentPos = isEscaping
      ? noPosition
      : currentRect
        ? { x: currentRect.left, y: currentRect.top }
        : null;

    const nextPos = getSafePosition(currentPos);
    setIsEscaping(true);
    setNoPosition(nextPos);

    setDodgeCount((prev) => {
      const nextCount = prev + 1;
      const messages = PROPOSAL_CONFIG.playfulNoMessages;
      // Show a playful message immediately on first try and every 1-2 dodges reliably
      if (nextCount <= messages.length) {
        setPlayfulMessage(messages[nextCount - 1]);
      } else {
        const randomMsg = messages[Math.floor(Math.random() * messages.length)];
        setPlayfulMessage(randomMsg);
      }
      return nextCount;
    });
  }, [getSafePosition, isEscaping, noPosition]);

  // Keep the escaping NO button strictly inside the viewport if window resizes or phone rotates
  useEffect(() => {
    if (!isEscaping) return;

    const handleResize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const noRect = noButtonRef.current?.getBoundingClientRect();
      const btnWidth = noRect ? Math.ceil(noRect.width) : 112;
      const btnHeight = noRect ? Math.ceil(noRect.height) : 52;

      const minX = VIEWPORT_MARGIN;
      const maxX = Math.max(minX, vw - btnWidth - VIEWPORT_MARGIN);
      const minY = TOP_SAFE_MARGIN;
      const maxY = Math.max(minY, vh - btnHeight - BOTTOM_SAFE_MARGIN);

      setNoPosition((prev) => ({
        x: Math.min(maxX, Math.max(minX, prev.x)),
        y: Math.min(maxY, Math.max(minY, prev.y)),
      }));
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [isEscaping]);

  const handleNoPointerEnter = (event) => {
    if (event.pointerType === 'mouse') {
      dodgeNoButton();
    }
  };

  const handleNoPointerDown = (event) => {
    if (event.pointerType !== 'mouse') {
      event.preventDefault();
      dodgeNoButton();
    }
  };

  const handleNoClick = (event) => {
    event.preventDefault();
    dodgeNoButton();
  };

  const noButtonElement = (
    <button
      ref={noButtonRef}
      type="button"
      className={`btn-secondary no-button ${isEscaping ? 'no-button--escaping' : ''}`}
      style={
        isEscaping
          ? {
              left: `${noPosition.x}px`,
              top: `${noPosition.y}px`,
            }
          : undefined
      }
      onPointerEnter={handleNoPointerEnter}
      onPointerDown={handleNoPointerDown}
      onClick={handleNoClick}
      aria-label="No (playfully runs away)"
    >
      No 😌
    </button>
  );

  return (
    <section className="love-card question-card" aria-labelledby="question-heading">
      <div className="seal-badge" aria-hidden="true">
        <Heart size={25} fill="currentColor" />
      </div>

      <div className="question-prelude">
        <p className="lead-copy">I’ve been thinking about this for a while…</p>
        <p className="lead-copy">And I think it’s time I asked you properly.</p>
      </div>

      <h1 id="question-heading" className="display-heading question-title">
        Will you be my girlfriend? ❤️
      </h1>

      <div className="playful-toast-slot" aria-live="polite">
        {playfulMessage ? (
          <p key={dodgeCount} className="playful-toast">
            {playfulMessage}
          </p>
        ) : (
          <span className="playful-toast-placeholder" aria-hidden="true">
            &nbsp;
          </span>
        )}
      </div>

      <div className="question-actions">
        <button
          ref={yesButtonRef}
          type="button"
          className="btn-primary yes-button"
          onClick={onAccept}
        >
          YES, of course! ❤️
        </button>

        {isEscaping ? (
          <span className="no-button-spacer" aria-hidden="true">
            No 😌
          </span>
        ) : (
          noButtonElement
        )}
      </div>

      {isEscaping && createPortal(noButtonElement, document.body)}
    </section>
  );
}
