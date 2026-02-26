import React from 'react';
import { Home, Clock, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';

const BottomNav = () => {
  const { state, navigate, activateLAST } = useApp();

  const activeModule = state?.nav?.activeModule ?? 'home';

  const isHomeActive = !activeModule || activeModule === 'home';
  const isTimerActive = activeModule === 'procedure';

  const tabStyle = (isActive, isRed = false) => ({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    flex: 1,
    padding: '8px 0',
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    color: isRed ? '#DC2626' : isActive ? '#059669' : '#94A3B8',
    transition: 'color 0.15s',
    WebkitTapHighlightColor: 'transparent',
    outline: 'none',
  });

  const labelStyle = (isActive, isRed = false) => ({
    fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
    fontWeight: isActive || isRed ? 600 : 500,
    fontSize: '11px',
    color: isRed ? '#DC2626' : isActive ? '#059669' : '#94A3B8',
    letterSpacing: '0.01em',
    lineHeight: 1,
  });

  const indicatorStyle = {
    position: 'absolute',
    top: 0,
    left: '50%',
    transform: 'translateX(-50%)',
    width: '24px',
    height: '3px',
    borderRadius: '0 0 3px 3px',
    backgroundColor: '#059669',
  };

  return (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        backgroundColor: '#FFFFFF',
        borderRadius: '24px 24px 0 0',
        boxShadow: '0 -4px 24px rgba(15, 23, 42, 0.08)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          height: '64px',
        }}
      >
        {/* Home Tab */}
        <button
          onClick={() => navigate('home')}
          aria-label="Home"
          style={tabStyle(isHomeActive)}
        >
          <div style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center' }}>
            {isHomeActive && <div style={indicatorStyle} />}
            <Home
              size={22}
              strokeWidth={isHomeActive ? 2.5 : 2}
              color={isHomeActive ? '#059669' : '#94A3B8'}
            />
          </div>
          <span style={labelStyle(isHomeActive)}>Home</span>
        </button>

        {/* Timer Tab */}
        <button
          onClick={() => navigate('procedure')}
          aria-label="Procedure Timer"
          style={tabStyle(isTimerActive)}
        >
          <div style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center' }}>
            {isTimerActive && <div style={indicatorStyle} />}
            <Clock
              size={22}
              strokeWidth={isTimerActive ? 2.5 : 2}
              color={isTimerActive ? '#059669' : '#94A3B8'}
            />
          </div>
          <span style={labelStyle(isTimerActive)}>Timer</span>
        </button>

        {/* SOS Tab */}
        <button
          onClick={() => activateLAST()}
          aria-label="Activate LAST Protocol"
          style={tabStyle(false, true)}
        >
          <div style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center' }}>
            <AlertTriangle
              size={22}
              strokeWidth={2.5}
              color="#DC2626"
            />
          </div>
          <span style={labelStyle(false, true)}>SOS</span>
        </button>
      </div>
    </nav>
  );
};

export default BottomNav;
