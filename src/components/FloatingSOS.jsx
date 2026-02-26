import React from 'react';
import { useApp } from '../context/AppContext';

/* Keyframe animations injected once into the document head */
const injectStyles = () => {
  const styleId = 'floating-sos-styles';
  if (document.getElementById(styleId)) return;

  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    @keyframes sos-pulse-ring {
      0% {
        transform: scale(1);
        opacity: 0.7;
      }
      70% {
        transform: scale(1.55);
        opacity: 0;
      }
      100% {
        transform: scale(1.55);
        opacity: 0;
      }
    }

    @keyframes sos-pulse-ring-delay {
      0% {
        transform: scale(1);
        opacity: 0;
      }
      20% {
        opacity: 0.5;
      }
      70% {
        transform: scale(1.75);
        opacity: 0;
      }
      100% {
        transform: scale(1.75);
        opacity: 0;
      }
    }

    .sos-btn:active {
      transform: scale(0.93) !important;
    }
  `;
  document.head.appendChild(style);
};

const FloatingSOS = () => {
  const { state, activateLAST } = useApp();

  // Inject CSS keyframes once on first render
  React.useEffect(() => {
    injectStyles();
  }, []);

  const activeModule = state?.nav?.activeModule ?? null;

  // Hide when LAST protocol is active
  if (activeModule === 'last') return null;

  const SIZE = 56;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '96px', // sits above the 64px bottom nav + some padding
        right: '20px',
        zIndex: 40,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: `${SIZE}px`,
        height: `${SIZE}px`,
      }}
    >
      {/* Outer pulsing ring (slower, larger) */}
      <span
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          backgroundColor: '#DC2626',
          opacity: 0,
          animation: 'sos-pulse-ring-delay 2s ease-out infinite',
          animationDelay: '0.4s',
          pointerEvents: 'none',
        }}
      />

      {/* Inner pulsing ring */}
      <span
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          backgroundColor: '#DC2626',
          opacity: 0.7,
          animation: 'sos-pulse-ring 2s ease-out infinite',
          pointerEvents: 'none',
        }}
      />

      {/* Main SOS button */}
      <button
        className="sos-btn"
        onClick={() => activateLAST()}
        aria-label="Activate LAST Emergency Protocol"
        style={{
          position: 'relative',
          zIndex: 1,
          width: `${SIZE}px`,
          height: `${SIZE}px`,
          borderRadius: '50%',
          backgroundColor: '#DC2626',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 32px rgba(220, 38, 38, 0.4)',
          transition: 'transform 0.12s ease, box-shadow 0.12s ease',
          WebkitTapHighlightColor: 'transparent',
          outline: 'none',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.boxShadow = '0 10px 38px rgba(220, 38, 38, 0.55)';
          e.currentTarget.style.transform = 'scale(1.05)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.boxShadow = '0 8px 32px rgba(220, 38, 38, 0.4)';
          e.currentTarget.style.transform = 'scale(1)';
        }}
      >
        <span
          style={{
            fontFamily: '"DM Sans", "Inter", sans-serif',
            fontWeight: 800,
            fontSize: '14px',
            color: '#FFFFFF',
            letterSpacing: '0.04em',
            lineHeight: 1,
            userSelect: 'none',
          }}
        >
          SOS
        </span>
      </button>
    </div>
  );
};

export default FloatingSOS;
