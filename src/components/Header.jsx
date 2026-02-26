import React from 'react';
import { Shield, Bell, ChevronLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Header = () => {
  const { state, navigate } = useApp();

  const activeModule = state?.nav?.activeModule ?? null;
  const patientWeight = state?.patient?.weight ?? null;

  const isModulePage = activeModule && activeModule !== 'home';

  return (
    <header
      style={{
        height: '56px',
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E2E8F0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingLeft: '16px',
        paddingRight: '16px',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        flexShrink: 0,
      }}
    >
      {/* Left side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {isModulePage ? (
          <button
            onClick={() => navigate('home')}
            aria-label="Back to home"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px',
              borderRadius: '8px',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              color: '#374151',
              marginRight: '2px',
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = '#F1F5F9')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <ChevronLeft size={24} strokeWidth={2.5} />
          </button>
        ) : (
          /* Shield logo icon */
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: '#D1FAE5',
            }}
          >
            <Shield size={18} color="#059669" strokeWidth={2.5} />
          </div>
        )}

        <span
          style={{
            fontFamily: '"DM Sans", "Inter", sans-serif',
            fontWeight: 700,
            fontSize: '18px',
            color: '#0F172A',
            letterSpacing: '-0.3px',
          }}
        >
          BierBlock Pro
        </span>
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* Patient weight badge */}
        {patientWeight && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#DBEAFE',
              borderRadius: '999px',
              paddingLeft: '10px',
              paddingRight: '10px',
              paddingTop: '3px',
              paddingBottom: '3px',
            }}
          >
            <span
              style={{
                fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
                fontWeight: 600,
                fontSize: '12px',
                color: '#2563EB',
              }}
            >
              {patientWeight}kg
            </span>
          </div>
        )}

        {/* Notification bell */}
        <button
          aria-label="Notifications"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '6px',
            borderRadius: '8px',
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            color: '#64748B',
            position: 'relative',
            transition: 'background 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = '#F1F5F9')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          <Bell size={22} strokeWidth={2} />
        </button>
      </div>
    </header>
  );
};

export default Header;
