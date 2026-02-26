import React from 'react';
import {
  CheckSquare,
  Calculator,
  Timer,
  AlertOctagon,
  BookOpen,
  GraduationCap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const MODULE_CARDS = [
  {
    id: 'pre-procedure',
    label: 'Pre-Procedure',
    descriptor: 'Safety checklist & contraindications',
    icon: CheckSquare,
    bg: '#ECFDF5',
    iconColor: '#059669',
    route: 'checklist',
  },
  {
    id: 'dose-calculator',
    label: 'Dose Calculator',
    descriptor: 'Weight-based LA dosing',
    icon: Calculator,
    bg: '#DBEAFE',
    iconColor: '#2563EB',
    route: 'calculator',
  },
  {
    id: 'procedure-timer',
    label: 'Procedure Timer',
    descriptor: 'Rule of 20 & cuff management',
    icon: Timer,
    bg: '#EDE9FE',
    iconColor: '#7C3AED',
    route: 'procedure',
  },
  {
    id: 'last-protocol',
    label: 'LAST Protocol',
    descriptor: 'Emergency lipid rescue',
    icon: AlertOctagon,
    bg: '#FEE2E2',
    iconColor: '#DC2626',
    route: 'last',
  },
  {
    id: 'quick-reference',
    label: 'Quick Reference',
    descriptor: 'Protocols & drug tables',
    icon: BookOpen,
    bg: '#FEF3C7',
    iconColor: '#D97706',
    route: 'reference',
  },
  {
    id: 'competency-quiz',
    label: 'Competency Quiz',
    descriptor: 'Test your knowledge',
    icon: GraduationCap,
    bg: '#FCE7F3',
    iconColor: '#DB2777',
    route: 'quiz',
  },
];

const ModuleCard = ({ card, onPress }) => {
  const Icon = card.icon;
  const [hovered, setHovered] = React.useState(false);
  const [pressed, setPressed] = React.useState(false);

  return (
    <button
      onClick={() => onPress(card.route)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setPressed(false); }}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onTouchStart={() => setPressed(true)}
      onTouchEnd={() => setPressed(false)}
      aria-label={card.label}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        backgroundColor: card.bg,
        borderRadius: '16px',
        padding: '16px',
        minHeight: '120px',
        border: 'none',
        cursor: 'pointer',
        textAlign: 'left',
        boxShadow: hovered
          ? '0 4px 16px rgba(15, 23, 42, 0.1)'
          : '0 1px 4px rgba(15, 23, 42, 0.05)',
        transform: pressed ? 'scale(0.96)' : hovered ? 'scale(1.02)' : 'scale(1)',
        transition: 'transform 0.13s ease, box-shadow 0.13s ease',
        WebkitTapHighlightColor: 'transparent',
        outline: 'none',
        width: '100%',
      }}
    >
      {/* Icon container */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '44px',
          height: '44px',
          borderRadius: '12px',
          backgroundColor: 'rgba(255,255,255,0.65)',
          marginBottom: '12px',
          flexShrink: 0,
        }}
      >
        <Icon size={24} color={card.iconColor} strokeWidth={2} />
      </div>

      {/* Text */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <span
          style={{
            fontFamily: '"DM Sans", "Inter", sans-serif',
            fontWeight: 700,
            fontSize: '14px',
            color: '#0F172A',
            lineHeight: 1.2,
            letterSpacing: '-0.1px',
          }}
        >
          {card.label}
        </span>
        <span
          style={{
            fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
            fontWeight: 400,
            fontSize: '11px',
            color: '#64748B',
            lineHeight: 1.35,
          }}
        >
          {card.descriptor}
        </span>
      </div>
    </button>
  );
};

const HomePage = () => {
  const { state, navigate } = useApp();

  const patientWeight = state?.patient?.weight ?? null;

  return (
    <div
      style={{
        flex: 1,
        backgroundColor: '#F8FAFC',
        overflowY: 'auto',
        paddingBottom: '96px', // clear the bottom nav
      }}
    >
      <div
        style={{
          maxWidth: '480px',
          margin: '0 auto',
          padding: '24px 16px 16px',
        }}
      >
        {/* Patient weight badge */}
        {patientWeight && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              backgroundColor: '#DBEAFE',
              borderRadius: '999px',
              paddingLeft: '12px',
              paddingRight: '12px',
              paddingTop: '5px',
              paddingBottom: '5px',
              marginBottom: '16px',
            }}
          >
            <span
              style={{
                fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
                fontWeight: 600,
                fontSize: '13px',
                color: '#2563EB',
              }}
            >
              Patient: {patientWeight}kg
            </span>
          </div>
        )}

        {/* Title block */}
        <div style={{ marginBottom: '28px' }}>
          <h1
            style={{
              fontFamily: '"DM Sans", "Inter", sans-serif',
              fontWeight: 800,
              fontSize: '30px',
              color: '#0F172A',
              margin: 0,
              letterSpacing: '-0.5px',
              lineHeight: 1.15,
            }}
          >
            BierBlock Pro
          </h1>
          <p
            style={{
              fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
              fontWeight: 500,
              fontSize: '14px',
              color: '#64748B',
              margin: '4px 0 0 0',
              letterSpacing: '0.01em',
            }}
          >
            ANZCA Safety Suite v2.0
          </p>

          <p
            style={{
              fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
              fontWeight: 400,
              fontSize: '13px',
              color: '#94A3B8',
              margin: '12px 0 0 0',
            }}
          >
            Select a module to begin
          </p>
        </div>

        {/* 2x3 Module card grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            marginBottom: '28px',
          }}
        >
          {MODULE_CARDS.map(card => (
            <ModuleCard
              key={card.id}
              card={card}
              onPress={navigate}
            />
          ))}
        </div>

        {/* Clinical disclaimer */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            padding: '12px 14px',
            boxShadow: '0 1px 4px rgba(15, 23, 42, 0.06)',
            borderLeft: '3px solid #E2E8F0',
          }}
        >
          <p
            style={{
              fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif',
              fontWeight: 400,
              fontSize: '11px',
              color: '#94A3B8',
              margin: 0,
              lineHeight: 1.6,
            }}
          >
            Decision-support tool only. Validate all doses against local protocols.
          </p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
