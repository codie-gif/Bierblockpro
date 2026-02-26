import React, { useState, useEffect, useRef, useCallback } from 'react'
import {
  Timer,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RotateCcw,
  Activity,
  Zap,
  Shield,
  Clock,
  ChevronRight,
  AlertOctagon,
} from 'lucide-react'
import { useApp } from '../context/AppContext'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatTime = (totalSeconds) => {
  const s = Math.max(0, totalSeconds)
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

// Typography / colour tokens shared across the file
const font = {
  display: '"DM Sans", "Inter", sans-serif',
  body: '"Plus Jakarta Sans", "Inter", sans-serif',
}

const colors = {
  safe: { bg: '#D1FAE5', text: '#059669', border: '#6EE7B7' },
  caution: { bg: '#FEF3C7', text: '#D97706', border: '#FCD34D' },
  emergency: { bg: '#FEE2E2', text: '#DC2626', border: '#FCA5A5' },
  info: { bg: '#DBEAFE', text: '#2563EB', border: '#93C5FD' },
  page: '#F8FAFC',
  card: '#FFFFFF',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
}

// ─── Keyframe injection (once) ─────────────────────────────────────────────

const STYLE_ID = 'bierblock-simulator-styles'
if (typeof document !== 'undefined' && !document.getElementById(STYLE_ID)) {
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = `
    @keyframes pulseAmber {
      0%, 100% { box-shadow: 0 0 0 0 rgba(217, 119, 6, 0.4); }
      50%       { box-shadow: 0 0 0 12px rgba(217, 119, 6, 0); }
    }
    @keyframes pulseRed {
      0%, 100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.5); }
      50%       { box-shadow: 0 0 0 16px rgba(220, 38, 38, 0); }
    }
    @keyframes pulseGreen {
      0%, 100% { box-shadow: 0 0 0 0 rgba(5, 150, 105, 0.35); }
      50%       { box-shadow: 0 0 0 10px rgba(5, 150, 105, 0); }
    }
    @keyframes dotPulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50%       { opacity: 0.55; transform: scale(0.75); }
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `
  document.head.appendChild(style)
}

// ─── Sub-components ────────────────────────────────────────────────────────

/** Persistent LAST alert button shown on active / deflation / monitoring phases */
const LastAlertButton = ({ activateLAST }) => (
  <button
    onClick={activateLAST}
    style={{
      width: '100%',
      padding: '14px 20px',
      backgroundColor: colors.emergency.bg,
      border: `2px solid ${colors.emergency.border}`,
      borderRadius: '14px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '10px',
      animation: 'pulseRed 2.6s ease-in-out infinite',
      WebkitTapHighlightColor: 'transparent',
    }}
  >
    <AlertOctagon size={22} color={colors.emergency.text} strokeWidth={2.5} />
    <span
      style={{
        fontFamily: font.display,
        fontWeight: 800,
        fontSize: '15px',
        color: colors.emergency.text,
        letterSpacing: '-0.2px',
      }}
    >
      LAST Symptoms Detected
    </span>
  </button>
)

/** Circular SVG countdown arc */
const CountdownArc = ({ value, max, color }) => {
  const r = 72
  const circ = 2 * Math.PI * r
  const ratio = Math.max(0, Math.min(1, value / max))
  const offset = circ * (1 - ratio)
  return (
    <svg width="180" height="180" style={{ display: 'block' }}>
      <circle cx="90" cy="90" r={r} fill="none" stroke="#E2E8F0" strokeWidth="10" />
      <circle
        cx="90"
        cy="90"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        transform="rotate(-90 90 90)"
        style={{ transition: 'stroke-dashoffset 0.6s ease' }}
      />
    </svg>
  )
}

// ─── Phase: idle ──────────────────────────────────────────────────────────────

const IdlePhase = ({ dispatch }) => (
  <div style={{ animation: 'fadeIn 0.3s ease' }}>
    <div
      style={{
        backgroundColor: colors.card,
        borderRadius: '20px',
        boxShadow: '0 1px 8px rgba(15,23,42,0.08)',
        padding: '32px 24px',
        textAlign: 'center',
      }}
    >
      {/* Icon */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          backgroundColor: '#EDE9FE',
          marginBottom: '20px',
        }}
      >
        <Timer size={36} color="#7C3AED" strokeWidth={2} />
      </div>

      <h2
        style={{
          fontFamily: font.display,
          fontWeight: 800,
          fontSize: '24px',
          color: colors.textPrimary,
          margin: '0 0 8px',
          letterSpacing: '-0.4px',
        }}
      >
        Procedure Simulator
      </h2>

      <p
        style={{
          fontFamily: font.body,
          fontSize: '14px',
          color: colors.textSecondary,
          margin: '0 0 28px',
          lineHeight: 1.6,
        }}
      >
        This timer enforces the{' '}
        <strong style={{ color: colors.textPrimary }}>Rule of 20</strong> — the tourniquet
        must remain inflated for a minimum of 20 minutes before deflation to prevent systemic
        local anaesthetic toxicity.
      </p>

      {/* Rule of 20 reminder card */}
      <div
        style={{
          backgroundColor: colors.info.bg,
          border: `1px solid ${colors.info.border}`,
          borderRadius: '12px',
          padding: '14px 16px',
          marginBottom: '28px',
          textAlign: 'left',
        }}
      >
        <p
          style={{
            fontFamily: font.body,
            fontWeight: 600,
            fontSize: '13px',
            color: colors.info.text,
            margin: '0 0 6px',
          }}
        >
          Before you start, confirm:
        </p>
        {[
          'Tourniquet pressure set (systolic BP + 50–100 mmHg)',
          'IV access confirmed in isolated limb',
          'Resuscitation equipment at hand',
          'LAST protocol available',
        ].map((item, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              marginTop: '5px',
            }}
          >
            <ChevronRight size={14} color={colors.info.text} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span
              style={{
                fontFamily: font.body,
                fontSize: '12px',
                color: colors.info.text,
                lineHeight: 1.5,
              }}
            >
              {item}
            </span>
          </div>
        ))}
      </div>

      {/* Start button */}
      <button
        onClick={() => dispatch({ type: 'START_PROCEDURE_TIMER' })}
        style={{
          width: '100%',
          padding: '16px 24px',
          backgroundColor: '#059669',
          border: 'none',
          borderRadius: '14px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          animation: 'pulseGreen 2.2s ease-in-out infinite',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        <Zap size={20} color="#fff" strokeWidth={2.5} />
        <span
          style={{
            fontFamily: font.display,
            fontWeight: 800,
            fontSize: '16px',
            color: '#fff',
            letterSpacing: '-0.2px',
          }}
        >
          Inflate Cuff &amp; Start Timer
        </span>
      </button>
    </div>
  </div>
)

// ─── Phase: active ────────────────────────────────────────────────────────────

/** Derives the safety phase config for the dwell timer */
const getDwellConfig = (elapsed) => {
  if (elapsed < 1200) {
    // 0:00 – 19:59  AMBER / unsafe
    return {
      color: colors.caution,
      pulseAnim: 'pulseAmber 1.6s ease-in-out infinite',
      headerEmoji: '🟡',
      headerLabel: 'UNSAFE TO DEFLATE',
      subLabel: `Minimum time remaining: ${formatTime(1200 - elapsed)}`,
    }
  } else if (elapsed < 3600) {
    // 20:00 – 59:59  GREEN / safe
    return {
      color: colors.safe,
      pulseAnim: 'pulseGreen 2.4s ease-in-out infinite',
      headerEmoji: '🟢',
      headerLabel: 'SAFE TO DEFLATE',
      subLabel: null,
    }
  } else if (elapsed < 5400) {
    // 60:00 – 89:59  AMBER / extended
    return {
      color: colors.caution,
      pulseAnim: 'pulseAmber 1.8s ease-in-out infinite',
      headerEmoji: '⚠️',
      headerLabel: 'EXTENDED — REASSESS',
      subLabel: 'Consider wound infiltration or alternative technique',
    }
  } else {
    // 90:00+  RED / critical
    return {
      color: colors.emergency,
      pulseAnim: 'pulseRed 1.2s ease-in-out infinite',
      headerEmoji: '🔴',
      headerLabel: 'CRITICAL TIME',
      subLabel: 'Risk of ischaemic injury — deflate immediately after LA metabolism allows',
    }
  }
}

const ActivePhase = ({ state, dispatch, activateLAST }) => {
  const [showDeflateModal, setShowDeflateModal] = useState(false)
  const elapsed = state.procedure.elapsedSeconds
  const cfg = getDwellConfig(elapsed)
  const canDeflate = elapsed >= 1200
  const canSwitchCuff = elapsed >= 600

  const { systolicBP, } = state.patient
  const { proximalInflated, distalInflated, targetPressureMin, targetPressureMax } = state.procedure

  const handleDeflatePress = () => {
    if (!canDeflate) {
      setShowDeflateModal(true)
    } else {
      dispatch({ type: 'START_DEFLATION' })
    }
  }

  const handleOverrideDeflate = () => {
    setShowDeflateModal(false)
    // Log override in state then proceed
    dispatch({ type: 'START_DEFLATION' })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', animation: 'fadeIn 0.3s ease' }}>

      {/* ── 1. DWELL TIMER CARD ── */}
      <div
        style={{
          backgroundColor: cfg.color.bg,
          border: `2px solid ${cfg.color.border}`,
          borderRadius: '20px',
          padding: '24px 20px',
          textAlign: 'center',
          animation: cfg.pulseAnim,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            marginBottom: '12px',
          }}
        >
          <span style={{ fontSize: '16px' }}>{cfg.headerEmoji}</span>
          <span
            style={{
              fontFamily: font.display,
              fontWeight: 800,
              fontSize: '13px',
              color: cfg.color.text,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            {cfg.headerLabel}
          </span>
        </div>

        {/* Elapsed time */}
        <div
          style={{
            fontFamily: font.display,
            fontWeight: 900,
            fontSize: '72px',
            lineHeight: 1,
            color: cfg.color.text,
            letterSpacing: '-2px',
            margin: '0 0 8px',
          }}
        >
          {formatTime(elapsed)}
        </div>

        <p
          style={{
            fontFamily: font.body,
            fontSize: '12px',
            color: cfg.color.text,
            margin: 0,
            opacity: 0.8,
            minHeight: '18px',
          }}
        >
          {cfg.subLabel || 'Continue monitoring the patient'}
        </p>
      </div>

      {/* ── 2. CUFF STATUS CARD ── */}
      <div
        style={{
          backgroundColor: colors.card,
          borderRadius: '20px',
          boxShadow: '0 1px 6px rgba(15,23,42,0.07)',
          padding: '20px',
        }}
      >
        <p
          style={{
            fontFamily: font.display,
            fontWeight: 700,
            fontSize: '13px',
            color: colors.textPrimary,
            margin: '0 0 14px',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          Cuff Status
        </p>

        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          {[
            { label: 'PROXIMAL', active: proximalInflated },
            { label: 'DISTAL', active: distalInflated },
          ].map(({ label, active }) => (
            <div
              key={label}
              style={{
                flex: 1,
                backgroundColor: active ? colors.safe.bg : '#F1F5F9',
                border: `1.5px solid ${active ? colors.safe.border : '#E2E8F0'}`,
                borderRadius: '12px',
                padding: '14px 12px',
                textAlign: 'center',
              }}
            >
              {/* Pulse dot */}
              <div
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  backgroundColor: active ? '#059669' : '#CBD5E1',
                  margin: '0 auto 8px',
                  animation: active ? 'dotPulse 1.4s ease-in-out infinite' : 'none',
                }}
              />
              <p
                style={{
                  fontFamily: font.display,
                  fontWeight: 700,
                  fontSize: '12px',
                  color: active ? colors.safe.text : '#94A3B8',
                  margin: '0 0 2px',
                  letterSpacing: '0.04em',
                }}
              >
                {label}
              </p>
              <p
                style={{
                  fontFamily: font.body,
                  fontSize: '11px',
                  color: active ? colors.safe.text : '#CBD5E1',
                  margin: 0,
                  fontWeight: 600,
                }}
              >
                {active ? 'INFLATED' : 'DEFLATED'}
              </p>
            </div>
          ))}
        </div>

        {/* Switch Cuff button */}
        <button
          onClick={() => dispatch({ type: 'SWITCH_CUFF' })}
          disabled={!canSwitchCuff}
          style={{
            width: '100%',
            padding: '12px 16px',
            backgroundColor: canSwitchCuff ? '#EDE9FE' : '#F1F5F9',
            border: `1.5px solid ${canSwitchCuff ? '#C4B5FD' : '#E2E8F0'}`,
            borderRadius: '10px',
            cursor: canSwitchCuff ? 'pointer' : 'not-allowed',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            opacity: canSwitchCuff ? 1 : 0.55,
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          <RotateCcw size={16} color={canSwitchCuff ? '#7C3AED' : '#94A3B8'} strokeWidth={2} />
          <span
            style={{
              fontFamily: font.body,
              fontWeight: 600,
              fontSize: '13px',
              color: canSwitchCuff ? '#7C3AED' : '#94A3B8',
            }}
          >
            {canSwitchCuff
              ? 'Inflate Distal, Deflate Proximal'
              : `Switch available at 10:00 (${formatTime(600 - elapsed)} remaining)`}
          </span>
        </button>
      </div>

      {/* ── 3. TOURNIQUET PRESSURE CARD ── */}
      <div
        style={{
          backgroundColor: colors.info.bg,
          border: `1.5px solid ${colors.info.border}`,
          borderRadius: '16px',
          padding: '16px 18px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <Shield size={16} color={colors.info.text} strokeWidth={2} />
          <span
            style={{
              fontFamily: font.display,
              fontWeight: 700,
              fontSize: '13px',
              color: colors.info.text,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Tourniquet Pressure
          </span>
        </div>

        {systolicBP ? (
          <p
            style={{
              fontFamily: font.body,
              fontWeight: 700,
              fontSize: '20px',
              color: colors.info.text,
              margin: '0 0 4px',
            }}
          >
            Target: {targetPressureMin}–{targetPressureMax} mmHg
          </p>
        ) : (
          <p
            style={{
              fontFamily: font.body,
              fontSize: '13px',
              color: colors.info.text,
              margin: '0 0 4px',
              opacity: 0.85,
            }}
          >
            Enter BP in Dose Calculator for personalised pressure guidance
          </p>
        )}
        <p
          style={{
            fontFamily: font.body,
            fontSize: '12px',
            color: colors.info.text,
            margin: 0,
            opacity: 0.7,
          }}
        >
          Typical range: 200–300 mmHg (upper limb)
        </p>
      </div>

      {/* ── 4. DEFLATE BUTTON ── */}
      <button
        onClick={handleDeflatePress}
        style={{
          width: '100%',
          padding: '16px 24px',
          backgroundColor: canDeflate ? '#059669' : colors.caution.bg,
          border: `2px solid ${canDeflate ? '#059669' : colors.caution.border}`,
          borderRadius: '14px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          WebkitTapHighlightColor: 'transparent',
          animation: canDeflate ? 'none' : 'pulseAmber 2s ease-in-out infinite',
        }}
      >
        {!canDeflate && (
          <AlertTriangle size={20} color={colors.caution.text} strokeWidth={2.5} />
        )}
        {canDeflate && <CheckCircle size={20} color="#fff" strokeWidth={2.5} />}
        <span
          style={{
            fontFamily: font.display,
            fontWeight: 800,
            fontSize: '16px',
            color: canDeflate ? '#fff' : colors.caution.text,
            letterSpacing: '-0.2px',
          }}
        >
          {canDeflate ? 'Deflate Tourniquet' : 'Deflate Tourniquet (Too Early)'}
        </span>
      </button>

      {/* ── LAST button ── */}
      <LastAlertButton activateLAST={activateLAST} />

      {/* ── EARLY DEFLATION MODAL ── */}
      {showDeflateModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.72)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
          }}
          onClick={(e) => e.target === e.currentTarget && setShowDeflateModal(false)}
        >
          <div
            style={{
              backgroundColor: colors.card,
              borderRadius: '20px',
              width: '100%',
              maxWidth: '400px',
              overflow: 'hidden',
              boxShadow: '0 24px 48px rgba(15,23,42,0.28)',
              animation: 'fadeIn 0.2s ease',
            }}
          >
            {/* Modal header */}
            <div
              style={{
                backgroundColor: colors.emergency.bg,
                padding: '20px 20px 16px',
                borderBottom: `2px solid ${colors.emergency.border}`,
                textAlign: 'center',
              }}
            >
              <AlertOctagon size={32} color={colors.emergency.text} strokeWidth={2.5} style={{ margin: '0 auto 8px' }} />
              <h3
                style={{
                  fontFamily: font.display,
                  fontWeight: 900,
                  fontSize: '18px',
                  color: colors.emergency.text,
                  margin: 0,
                  letterSpacing: '-0.3px',
                }}
              >
                CRITICAL SAFETY ALERT
              </h3>
            </div>

            {/* Modal body */}
            <div style={{ padding: '20px' }}>
              <div
                style={{
                  backgroundColor: '#FFF7F7',
                  borderRadius: '10px',
                  padding: '14px',
                  marginBottom: '16px',
                  border: `1px solid ${colors.emergency.border}`,
                }}
              >
                <p
                  style={{
                    fontFamily: font.body,
                    fontSize: '13px',
                    color: colors.textPrimary,
                    margin: '0 0 6px',
                  }}
                >
                  <strong>Current dwell time:</strong>{' '}
                  <span style={{ color: colors.emergency.text, fontWeight: 700 }}>
                    {formatTime(elapsed)}
                  </span>
                </p>
                <p
                  style={{
                    fontFamily: font.body,
                    fontSize: '13px',
                    color: colors.textPrimary,
                    margin: '0 0 6px',
                  }}
                >
                  <strong>Minimum safe time:</strong>{' '}
                  <span style={{ color: colors.safe.text, fontWeight: 700 }}>20:00</span>
                </p>
                <p
                  style={{
                    fontFamily: font.body,
                    fontSize: '13px',
                    color: colors.emergency.text,
                    margin: 0,
                    fontWeight: 600,
                    lineHeight: 1.5,
                  }}
                >
                  Deflating before 20 minutes risks systemic local anaesthetic toxicity (LAST).
                </p>
              </div>

              {/* Cancel — primary */}
              <button
                onClick={() => setShowDeflateModal(false)}
                style={{
                  width: '100%',
                  padding: '15px',
                  backgroundColor: '#059669',
                  border: 'none',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  marginBottom: '10px',
                  WebkitTapHighlightColor: 'transparent',
                }}
              >
                <span
                  style={{
                    fontFamily: font.display,
                    fontWeight: 800,
                    fontSize: '15px',
                    color: '#fff',
                  }}
                >
                  CANCEL — KEEP INFLATED
                </span>
              </button>

              {/* Override — secondary */}
              <button
                onClick={handleOverrideDeflate}
                style={{
                  width: '100%',
                  padding: '11px',
                  backgroundColor: 'transparent',
                  border: `2px solid ${colors.emergency.border}`,
                  borderRadius: '12px',
                  cursor: 'pointer',
                  WebkitTapHighlightColor: 'transparent',
                }}
              >
                <span
                  style={{
                    fontFamily: font.body,
                    fontWeight: 600,
                    fontSize: '12px',
                    color: colors.emergency.text,
                  }}
                >
                  OVERRIDE — ANAESTHETIST DIRECTED DEFLATION
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Phase: deflation ─────────────────────────────────────────────────────────

const DEFLATION_STEPS = [
  { step: 1, label: 'DEFLATE CUFF',        duration: 10, color: colors.emergency, icon: XCircle },
  { step: 2, label: 'RE-INFLATE CUFF',     duration: 60, color: colors.safe,      icon: CheckCircle },
  { step: 3, label: 'DEFLATE CUFF AGAIN',  duration: 10, color: colors.emergency, icon: XCircle },
  { step: 4, label: 'RE-INFLATE CUFF',     duration: 60, color: colors.safe,      icon: CheckCircle },
  { step: 5, label: 'FINAL DEFLATION — CUFF OFF', duration: 5, color: colors.info, icon: Activity },
]

const DeflationPhase = ({ state, dispatch, activateLAST }) => {
  const stepIndex = state.procedure.deflationStep - 1
  const currentStep = DEFLATION_STEPS[Math.min(stepIndex, DEFLATION_STEPS.length - 1)]
  const [countdown, setCountdown] = useState(currentStep.duration)

  // Reset countdown whenever the step changes
  useEffect(() => {
    const s = DEFLATION_STEPS[Math.min(state.procedure.deflationStep - 1, DEFLATION_STEPS.length - 1)]
    setCountdown(s.duration)
  }, [state.procedure.deflationStep])

  // Count down, auto-advance
  useEffect(() => {
    if (countdown <= 0) {
      if (currentStep.step === 5) {
        dispatch({ type: 'START_MONITORING' })
      } else {
        dispatch({ type: 'ADVANCE_DEFLATION_STEP' })
      }
      return
    }
    const id = setInterval(() => setCountdown((c) => c - 1), 1000)
    return () => clearInterval(id)
  }, [countdown, currentStep.step, dispatch])

  const { color } = currentStep
  const StepIcon = currentStep.icon

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', animation: 'fadeIn 0.25s ease' }}>

      {/* Step progress chips */}
      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
        {DEFLATION_STEPS.map((s) => (
          <div
            key={s.step}
            style={{
              width: '28px',
              height: '6px',
              borderRadius: '3px',
              backgroundColor:
                s.step < currentStep.step
                  ? '#059669'
                  : s.step === currentStep.step
                  ? color.text
                  : '#E2E8F0',
              transition: 'background-color 0.3s',
            }}
          />
        ))}
      </div>

      {/* Main deflation card */}
      <div
        style={{
          backgroundColor: color.bg,
          border: `2px solid ${color.border}`,
          borderRadius: '20px',
          padding: '32px 24px',
          textAlign: 'center',
        }}
      >
        <p
          style={{
            fontFamily: font.body,
            fontSize: '12px',
            fontWeight: 600,
            color: color.text,
            margin: '0 0 8px',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            opacity: 0.75,
          }}
        >
          Step {currentStep.step} of {DEFLATION_STEPS.length}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '28px' }}>
          <StepIcon size={28} color={color.text} strokeWidth={2.5} />
          <h2
            style={{
              fontFamily: font.display,
              fontWeight: 900,
              fontSize: '22px',
              color: color.text,
              margin: 0,
              letterSpacing: '-0.3px',
            }}
          >
            {currentStep.label}
          </h2>
        </div>

        {/* Arc countdown */}
        <div style={{ position: 'relative', display: 'inline-block', marginBottom: '8px' }}>
          <CountdownArc value={countdown} max={currentStep.duration} color={color.text} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
            }}
          >
            <span
              style={{
                fontFamily: font.display,
                fontWeight: 900,
                fontSize: '42px',
                lineHeight: 1,
                color: color.text,
                letterSpacing: '-1px',
              }}
            >
              {countdown}
            </span>
            <span
              style={{
                fontFamily: font.body,
                fontSize: '11px',
                color: color.text,
                opacity: 0.7,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              seconds
            </span>
          </div>
        </div>

        {currentStep.step === 5 && (
          <p
            style={{
              fontFamily: font.body,
              fontSize: '13px',
              color: color.text,
              margin: '12px 0 0',
              fontWeight: 600,
            }}
          >
            Remove tourniquet — begin monitoring
          </p>
        )}
      </div>

      {/* LAST button */}
      <LastAlertButton activateLAST={activateLAST} />
    </div>
  )
}

// ─── Phase: monitoring ────────────────────────────────────────────────────────

const getMonitoringConfig = (secs) => {
  if (secs < 300) {
    return {
      color: colors.emergency,
      label: 'HIGH VIGILANCE',
      message:
        'Monitor for LA toxicity: metallic taste, tinnitus, perioral numbness, dizziness, agitation',
    }
  } else if (secs < 900) {
    return {
      color: colors.caution,
      label: 'CONTINUED MONITORING',
      message: 'Assess sensation return, check vitals',
    }
  } else {
    return {
      color: colors.safe,
      label: 'OBSERVATION PERIOD',
      message: 'Monitor vitals, assess block regression',
    }
  }
}

const MonitoringPhase = ({ state, dispatch, activateLAST }) => {
  const postSecs = state.procedure.postDeflationSeconds
  const totalMonitoring = 1800 // 30 minutes
  const remaining = Math.max(0, totalMonitoring - postSecs)
  const cfg = getMonitoringConfig(postSecs)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', animation: 'fadeIn 0.3s ease' }}>

      {/* Status badge */}
      <div
        style={{
          backgroundColor: cfg.color.bg,
          border: `1.5px solid ${cfg.color.border}`,
          borderRadius: '12px',
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <Activity size={16} color={cfg.color.text} strokeWidth={2} />
        <span
          style={{
            fontFamily: font.display,
            fontWeight: 800,
            fontSize: '13px',
            color: cfg.color.text,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}
        >
          {cfg.label}
        </span>
      </div>

      {/* Main monitoring card */}
      <div
        style={{
          backgroundColor: colors.card,
          borderRadius: '20px',
          boxShadow: '0 1px 8px rgba(15,23,42,0.08)',
          padding: '28px 20px',
          textAlign: 'center',
        }}
      >
        <p
          style={{
            fontFamily: font.body,
            fontSize: '12px',
            fontWeight: 600,
            color: colors.textMuted,
            margin: '0 0 4px',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}
        >
          Observation Remaining
        </p>
        <div
          style={{
            fontFamily: font.display,
            fontWeight: 900,
            fontSize: '68px',
            lineHeight: 1,
            color: cfg.color.text,
            letterSpacing: '-2px',
            margin: '8px 0 16px',
          }}
        >
          {formatTime(remaining)}
        </div>

        {/* Progress bar */}
        <div
          style={{
            backgroundColor: '#F1F5F9',
            borderRadius: '99px',
            height: '8px',
            overflow: 'hidden',
            marginBottom: '16px',
          }}
        >
          <div
            style={{
              width: `${Math.min(100, (postSecs / totalMonitoring) * 100)}%`,
              height: '100%',
              backgroundColor: cfg.color.text,
              borderRadius: '99px',
              transition: 'width 1s linear',
            }}
          />
        </div>

        <p
          style={{
            fontFamily: font.body,
            fontSize: '13px',
            color: colors.textSecondary,
            margin: 0,
            lineHeight: 1.55,
          }}
        >
          {cfg.message}
        </p>
      </div>

      {/* Symptoms checklist card */}
      <div
        style={{
          backgroundColor: colors.card,
          borderRadius: '16px',
          boxShadow: '0 1px 6px rgba(15,23,42,0.07)',
          padding: '16px 18px',
        }}
      >
        <p
          style={{
            fontFamily: font.display,
            fontWeight: 700,
            fontSize: '12px',
            color: colors.textPrimary,
            margin: '0 0 10px',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          LA Toxicity Symptoms to Watch
        </p>
        {[
          { label: 'Metallic taste / lip tingling', phase: 'early' },
          { label: 'Tinnitus / visual changes', phase: 'early' },
          { label: 'Dizziness / agitation', phase: 'early' },
          { label: 'Muscle twitching', phase: 'late' },
          { label: 'Seizures', phase: 'late' },
          { label: 'Cardiovascular collapse', phase: 'late' },
        ].map(({ label, phase }) => (
          <div
            key={label}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '5px 0',
              borderBottom: '1px solid #F1F5F9',
            }}
          >
            <div
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: phase === 'early' ? colors.caution.text : colors.emergency.text,
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontFamily: font.body,
                fontSize: '12px',
                color: colors.textSecondary,
                flex: 1,
              }}
            >
              {label}
            </span>
            <span
              style={{
                fontFamily: font.body,
                fontSize: '10px',
                fontWeight: 600,
                color: phase === 'early' ? colors.caution.text : colors.emergency.text,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              {phase}
            </span>
          </div>
        ))}
      </div>

      {/* LAST button */}
      <LastAlertButton activateLAST={activateLAST} />
    </div>
  )
}

// ─── Phase: complete ──────────────────────────────────────────────────────────

const CompletePhase = ({ dispatch }) => (
  <div style={{ animation: 'fadeIn 0.35s ease' }}>
    <div
      style={{
        backgroundColor: colors.safe.bg,
        border: `2px solid ${colors.safe.border}`,
        borderRadius: '20px',
        padding: '36px 24px',
        textAlign: 'center',
        marginBottom: '14px',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          backgroundColor: 'rgba(5,150,105,0.12)',
          marginBottom: '16px',
        }}
      >
        <CheckCircle size={40} color={colors.safe.text} strokeWidth={2} />
      </div>

      <h2
        style={{
          fontFamily: font.display,
          fontWeight: 900,
          fontSize: '26px',
          color: colors.safe.text,
          margin: '0 0 8px',
          letterSpacing: '-0.4px',
        }}
      >
        Procedure Complete
      </h2>

      <p
        style={{
          fontFamily: font.body,
          fontSize: '14px',
          color: colors.safe.text,
          margin: '0 0 28px',
          opacity: 0.85,
          lineHeight: 1.55,
        }}
      >
        30-minute observation period completed. Document the procedure in the patient's medical
        record.
      </p>

      {/* Summary bullets */}
      {[
        'Rule of 20 observed',
        'Cyclic deflation protocol completed',
        '30-minute post-deflation monitoring done',
      ].map((item) => (
        <div
          key={item}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            backgroundColor: 'rgba(5,150,105,0.08)',
            borderRadius: '10px',
            padding: '10px 14px',
            marginBottom: '8px',
            textAlign: 'left',
          }}
        >
          <CheckCircle size={16} color={colors.safe.text} strokeWidth={2.5} />
          <span
            style={{
              fontFamily: font.body,
              fontSize: '13px',
              fontWeight: 600,
              color: colors.safe.text,
            }}
          >
            {item}
          </span>
        </div>
      ))}
    </div>

    <button
      onClick={() => dispatch({ type: 'RESET_PROCEDURE' })}
      style={{
        width: '100%',
        padding: '16px 24px',
        backgroundColor: colors.card,
        border: `2px solid #E2E8F0`,
        borderRadius: '14px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <RotateCcw size={18} color={colors.textSecondary} strokeWidth={2} />
      <span
        style={{
          fontFamily: font.display,
          fontWeight: 700,
          fontSize: '15px',
          color: colors.textSecondary,
        }}
      >
        New Procedure
      </span>
    </button>
  </div>
)

// ─── Root component ───────────────────────────────────────────────────────────

const ProcedureSimulator = () => {
  const { state, dispatch, activateLAST } = useApp()
  const { phase } = state.procedure

  // ── RAF-based dwell timer (active phase) ──────────────────────────────────
  const rafRef = useRef(null)
  const startTimeRef = useRef(null)

  useEffect(() => {
    if (phase === 'active') {
      startTimeRef.current = state.procedure.timerStartedAt || Date.now()
      const tick = () => {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000)
        dispatch({ type: 'UPDATE_ELAPSED', payload: elapsed })
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
      return () => cancelAnimationFrame(rafRef.current)
    }
  }, [phase]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── RAF-based post-deflation monitoring timer ─────────────────────────────
  const monitoringStartRef = useRef(null)
  const monitoringRafRef = useRef(null)

  useEffect(() => {
    if (phase === 'monitoring') {
      monitoringStartRef.current = Date.now()
      const tick = () => {
        const secs = Math.floor((Date.now() - monitoringStartRef.current) / 1000)
        dispatch({ type: 'UPDATE_POST_DEFLATION', payload: secs })
        if (secs >= 1800) {
          dispatch({ type: 'COMPLETE_PROCEDURE' })
          cancelAnimationFrame(monitoringRafRef.current)
          return
        }
        monitoringRafRef.current = requestAnimationFrame(tick)
      }
      monitoringRafRef.current = requestAnimationFrame(tick)
      return () => cancelAnimationFrame(monitoringRafRef.current)
    }
  }, [phase]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Phase label map for header ────────────────────────────────────────────
  const phaseLabel = {
    idle: 'Procedure Simulator',
    active: 'Procedure Active',
    deflation: 'Cyclic Deflation',
    monitoring: 'Post-Deflation Monitoring',
    complete: 'Procedure Complete',
  }[phase] ?? 'Procedure Simulator'

  return (
    <div
      style={{
        flex: 1,
        backgroundColor: colors.page,
        overflowY: 'auto',
        paddingBottom: '96px',
      }}
    >
      <div
        style={{
          maxWidth: '480px',
          margin: '0 auto',
          padding: '20px 16px 16px',
        }}
      >
        {/* Section header */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: '#EDE9FE',
              }}
            >
              <Timer size={20} color="#7C3AED" strokeWidth={2} />
            </div>
            <div>
              <h1
                style={{
                  fontFamily: font.display,
                  fontWeight: 800,
                  fontSize: '18px',
                  color: colors.textPrimary,
                  margin: 0,
                  letterSpacing: '-0.3px',
                }}
              >
                {phaseLabel}
              </h1>
              {phase === 'active' && (
                <p
                  style={{
                    fontFamily: font.body,
                    fontSize: '12px',
                    color: colors.textMuted,
                    margin: 0,
                  }}
                >
                  Rule of 20 — minimum 20 min dwell time
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Phase renderer */}
        {phase === 'idle' && <IdlePhase dispatch={dispatch} />}
        {phase === 'active' && (
          <ActivePhase state={state} dispatch={dispatch} activateLAST={activateLAST} />
        )}
        {phase === 'deflation' && (
          <DeflationPhase state={state} dispatch={dispatch} activateLAST={activateLAST} />
        )}
        {phase === 'monitoring' && (
          <MonitoringPhase state={state} dispatch={dispatch} activateLAST={activateLAST} />
        )}
        {phase === 'complete' && <CompletePhase dispatch={dispatch} />}
      </div>
    </div>
  )
}

export default ProcedureSimulator
