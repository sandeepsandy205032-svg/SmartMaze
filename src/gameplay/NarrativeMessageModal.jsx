import React, { useEffect, useState } from 'react';
import './gameplay.css';

/**
 * NarrativeMessageModal — Redesigned as a SMALL CONTEXTUAL MESSAGE CONTAINER.
 * Auto-dismisses, no buttons.
 */
export default function NarrativeMessageModal({ message, onDismiss }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onDismiss, 500); // Wait for exit animation
      }, 2000); // 2000ms visible time
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message]);

  if (!message) return null;

  let categoryLabel = 'AWARENESS';
  let bannerColor = 'var(--color-sage)';
  let positionClass = 'pos-lower-center';

  switch (message.category) {
    case 0: // OBJECTIVE
      categoryLabel = 'OBJECTIVE'; 
      bannerColor = 'var(--color-amber-glow)'; 
      positionClass = 'pos-lower-center';
      break;
    case 1: // DISCOVERY
      categoryLabel = 'DISCOVERY'; 
      bannerColor = 'var(--color-sage-light)'; 
      positionClass = 'pos-center';
      break;
    case 2: // INTERACTION / MECHANISM
      categoryLabel = 'MECHANISM'; 
      bannerColor = 'var(--color-slate-light)'; 
      positionClass = 'pos-center';
      break;
    case 3: // OBSTACLE
      categoryLabel = 'OBSTACLE'; 
      bannerColor = 'var(--color-sage-dark)'; 
      positionClass = 'pos-lower-center';
      break;
    case 4: // FAILURE
      categoryLabel = 'FAILURE'; 
      bannerColor = '#B25D5D'; 
      positionClass = 'pos-lower-center';
      break;
    case 5: // INSIGHT / LEARNING
      categoryLabel = 'INSIGHT'; 
      bannerColor = 'var(--color-amber)'; 
      positionClass = 'pos-center';
      break;
    case 6: // WORLD_CHANGE
      categoryLabel = 'WORLD SHIFT'; 
      bannerColor = 'var(--color-sand)'; 
      positionClass = 'pos-center';
      break;
  }

  return (
    <div className={`smartmaze-contextual-message-container ${positionClass} ${isVisible ? 'visible' : ''}`}>
      <div className="smartmaze-contextual-message-content">
        <div className="smartmaze-contextual-header" style={{ color: bannerColor }}>
          {categoryLabel}
        </div>
        <h3 className="smartmaze-contextual-title">{message.title}</h3>
        <p className="smartmaze-contextual-text">{message.text}</p>
      </div>
    </div>
  );
}
