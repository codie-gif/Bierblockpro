import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Info,
  CheckCircle,
  Activity,
} from 'lucide-react';

// ─── Agent configuration ────────────────────────────────────────────────────
const AGENTS = {
  prilocaine: {
    id: 'prilocaine',
    label: 'Prilocaine 0.5%',
    dosePerKg: 5,
    hardCapMg: 400,
    concentration: 5,   // mg/mL
    maxVolMl: 80,
    rule: '5 mg/kg, capped at 400 mg (ANZCA)',
  },
  lidocaine: {
    id: 'lidocaine',
    label: 'Lidocaine 0.5%',
    dosePerKg: 3,
    hardCapMg: 200,
    concentration: 5,   // mg/mL
    maxVolMl: 40,
    rule: '3 mg/kg, capped at 200 mg (ANZCA)',
  },
};

// ─── Calculation helper ──────────────────────────────────────────────────────
function calculateDose(weight, agent) {
  if (!weight || weight <= 0 || !agent) return null;
  const cfg = AGENTS[agent];
  const calculatedDose = weight * cfg.dosePerKg;
  const finalDoseMg = Math.min(calculatedDose, cfg.hardCapMg);
  const finalVolumeMl = finalDoseMg / cfg.concentration;
  const isCapped = calculatedDose > cfg.hardCapMg;
  return {
    calculatedDose: Math.round(calculatedDose),
    finalDoseMg,
    finalVolumeMl,
    isCapped,
    agent: cfg,
  };
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function SectionCard({ children, className = '' }) {
  return (
    <div
      className={`bg-white rounded-2xl shadow-sm border border-slate-100 p-5 ${className}`}
    >
      {children}
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <p
      className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3"
      style={{ fontFamily: 'DM Sans, sans-serif' }}
    >
      {children}
    </p>
  );
}

// ─── Weight Input ────────────────────────────────────────────────────────────
function WeightInput({ weight, savedWeight, onChange }) {
  const isUsingSaved = savedWeight && weight === savedWeight;

  function clamp(val) {
    return Math.min(150, Math.max(30, val));
  }

  function handleInput(e) {
    const raw = e.target.value;
    if (raw === '') {
      onChange(0);
      return;
    }
    const parsed = parseInt(raw, 10);
    if (!isNaN(parsed)) onChange(clamp(parsed));
  }

  function step(delta) {
    onChange(clamp((weight || 0) + delta));
  }

  return (
    <SectionCard>
      <SectionLabel>Patient Weight</SectionLabel>

      {savedWeight > 0 && (
        <div className="flex items-center gap-2 mb-3">
          <span
            className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{
              backgroundColor: '#DBEAFE',
              color: '#2563EB',
              fontFamily: 'Plus Jakarta Sans, sans-serif',
            }}
          >
            <Info size={11} />
            Using saved weight
          </span>
        </div>
      )}

      <div className="flex items-center gap-3">
        {/* Decrement */}
        <button
          onClick={() => step(-1)}
          aria-label="Decrease weight"
          className="flex-shrink-0 w-14 h-14 rounded-xl border-2 border-slate-200 flex items-center justify-center text-2xl font-light text-slate-600 active:bg-slate-100 transition-colors"
          style={{ touchAction: 'manipulation' }}
        >
          −
        </button>

        {/* Input */}
        <div className="relative flex-1">
          <input
            type="number"
            inputMode="numeric"
            min={30}
            max={150}
            value={weight > 0 ? weight : ''}
            onChange={handleInput}
            placeholder="70"
            className="w-full h-14 text-center text-3xl font-bold rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:outline-none text-slate-800 bg-slate-50"
            style={{ fontFamily: 'DM Sans, sans-serif' }}
          />
          <span
            className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            kg
          </span>
        </div>

        {/* Increment */}
        <button
          onClick={() => step(1)}
          aria-label="Increase weight"
          className="flex-shrink-0 w-14 h-14 rounded-xl border-2 border-slate-200 flex items-center justify-center text-2xl font-light text-slate-600 active:bg-slate-100 transition-colors"
          style={{ touchAction: 'manipulation' }}
        >
          +
        </button>
      </div>

      <p
        className="text-xs text-slate-400 text-center mt-2"
        style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
      >
        Valid range: 30 – 150 kg
      </p>
    </SectionCard>
  );
}

// ─── Agent Toggle ────────────────────────────────────────────────────────────
function AgentToggle({ selectedAgent, onChange }) {
  return (
    <SectionCard>
      <SectionLabel>Local Anaesthetic Agent</SectionLabel>
      <div className="grid grid-cols-2 gap-3">
        {Object.values(AGENTS).map((agent) => {
          const active = selectedAgent === agent.id;
          return (
            <button
              key={agent.id}
              onClick={() => onChange(agent.id)}
              className={`min-h-[56px] rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-all ${
                active
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-600 active:bg-slate-50'
              }`}
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              {agent.label}
              {active && (
                <span className="ml-1 text-blue-400">✓</span>
              )}
            </button>
          );
        })}
      </div>
    </SectionCard>
  );
}

// ─── Results Card ────────────────────────────────────────────────────────────
function ResultsCard({ result, weight }) {
  if (!result) return null;
  const { finalDoseMg, finalVolumeMl, isCapped, agent } = result;

  return (
    <div
      className="rounded-2xl border-2 p-5 shadow-sm"
      style={{ backgroundColor: '#D1FAE5', borderColor: '#059669' }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <CheckCircle size={18} color="#059669" />
        <p
          className="text-xs font-bold uppercase tracking-widest"
          style={{ color: '#059669', fontFamily: 'DM Sans, sans-serif' }}
        >
          Maximum Safe Dose
        </p>
      </div>

      {/* Main dose */}
      <div className="text-center mb-4">
        <p
          className="text-6xl font-extrabold leading-none"
          style={{ color: '#065F46', fontFamily: 'DM Sans, sans-serif' }}
        >
          {finalDoseMg} mg
        </p>
        <p
          className="text-lg font-semibold mt-2"
          style={{ color: '#047857', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          {finalVolumeMl} mL of 0.5% {agent.label.split(' ')[0]}
        </p>
      </div>

      {/* Meta */}
      <div
        className="rounded-xl p-3 mb-3"
        style={{ backgroundColor: 'rgba(5, 150, 105, 0.12)' }}
      >
        <div className="flex justify-between items-center text-sm mb-1">
          <span style={{ color: '#047857', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            Patient weight
          </span>
          <span
            className="font-bold"
            style={{ color: '#065F46', fontFamily: 'DM Sans, sans-serif' }}
          >
            {weight} kg
          </span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span style={{ color: '#047857', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            Rule applied
          </span>
          <span
            className="font-semibold text-right max-w-[60%]"
            style={{ color: '#065F46', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            {agent.rule}
          </span>
        </div>
      </div>

      {/* Capped warning */}
      {isCapped && (
        <div
          className="flex items-start gap-2 rounded-xl p-3 mb-3"
          style={{ backgroundColor: '#FEF3C7', border: '1px solid #D97706' }}
        >
          <AlertTriangle size={16} color="#D97706" className="flex-shrink-0 mt-0.5" />
          <p
            className="text-sm font-semibold"
            style={{ color: '#92400E', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            Dose capped at ANZCA maximum ({agent.hardCapMg} mg)
          </p>
        </div>
      )}

      {/* Hard stop */}
      <div className="rounded-xl p-3 text-center" style={{ backgroundColor: '#FEE2E2' }}>
        <p
          className="text-sm font-extrabold tracking-wide"
          style={{ color: '#DC2626', fontFamily: 'DM Sans, sans-serif' }}
        >
          DO NOT EXCEED THIS VOLUME
        </p>
      </div>
    </div>
  );
}

// ─── BP / Tourniquet Section ─────────────────────────────────────────────────
function TourniquetSection({ bp, onBpChange }) {
  const [open, setOpen] = useState(false);

  const low = bp ? bp + 50 : null;
  const high = bp ? bp + 100 : null;

  function handleInput(e) {
    const raw = e.target.value;
    if (raw === '') {
      onBpChange(0);
      return;
    }
    const parsed = parseInt(raw, 10);
    if (!isNaN(parsed)) onBpChange(parsed);
  }

  return (
    <SectionCard>
      <button
        className="w-full flex items-center justify-between"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <div className="flex items-center gap-2">
          <Activity size={16} color="#2563EB" />
          <span
            className="text-sm font-semibold text-slate-700"
            style={{ fontFamily: 'DM Sans, sans-serif' }}
          >
            Tourniquet Pressure Guidance
          </span>
        </div>
        {open ? (
          <ChevronUp size={18} color="#94a3b8" />
        ) : (
          <ChevronDown size={18} color="#94a3b8" />
        )}
      </button>

      {open && (
        <div className="mt-4 space-y-3">
          <p
            className="text-xs text-slate-500"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            Enter patient's systolic blood pressure to calculate recommended tourniquet
            pressure range.
          </p>

          <div className="flex items-center gap-3">
            <input
              type="number"
              inputMode="numeric"
              value={bp > 0 ? bp : ''}
              onChange={handleInput}
              placeholder="e.g. 120"
              className="flex-1 h-12 text-center text-xl font-bold rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:outline-none text-slate-800 bg-slate-50"
              style={{ fontFamily: 'DM Sans, sans-serif' }}
            />
            <span
              className="text-sm font-semibold text-slate-500"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              mmHg systolic
            </span>
          </div>

          {bp > 0 && (
            <div
              className="rounded-xl p-4"
              style={{ backgroundColor: '#DBEAFE' }}
            >
              <p
                className="text-xs font-bold uppercase tracking-widest mb-1"
                style={{ color: '#2563EB', fontFamily: 'DM Sans, sans-serif' }}
              >
                Recommended Tourniquet Pressure
              </p>
              <p
                className="text-2xl font-extrabold"
                style={{ color: '#1E3A8A', fontFamily: 'DM Sans, sans-serif' }}
              >
                {low} – {high} mmHg
              </p>
              <p
                className="text-xs mt-1"
                style={{ color: '#2563EB', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
              >
                Systolic BP ({bp} mmHg) + 50 to +100 mmHg
              </p>
            </div>
          )}
        </div>
      )}
    </SectionCard>
  );
}

// ─── Bupivacaine Warning ─────────────────────────────────────────────────────
function BupivacaineWarning() {
  return (
    <div
      className="rounded-2xl p-4 flex items-start gap-3 border-2"
      style={{ backgroundColor: '#FEE2E2', borderColor: '#DC2626' }}
    >
      <AlertTriangle size={20} color="#DC2626" className="flex-shrink-0 mt-0.5" />
      <div>
        <p
          className="text-sm font-extrabold mb-1"
          style={{ color: '#DC2626', fontFamily: 'DM Sans, sans-serif' }}
        >
          BUPIVACAINE — ABSOLUTELY CONTRAINDICATED
        </p>
        <p
          className="text-xs leading-relaxed"
          style={{ color: '#991B1B', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          Bupivacaine must NEVER be used for IVRA (Bier Block). Its high protein
          binding and cardiotoxicity make systemic release potentially fatal. Use
          Prilocaine 0.5% (preferred) or Lidocaine 0.5% only.
        </p>
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────
export default function DoseCalculator() {
  const { state, dispatch } = useApp();

  // Initialise from saved state or defaults
  const savedWeight = state?.patient?.weight ?? 0;
  const savedAgent = state?.calculator?.agent ?? 'prilocaine';
  const savedBp = state?.patient?.systolicBp ?? 0;

  const [weight, setWeight] = useState(savedWeight || 0);
  const [agent, setAgent] = useState(savedAgent);
  const [bp, setBp] = useState(savedBp || 0);

  // Pre-populate from patient record on mount
  useEffect(() => {
    if (savedWeight && savedWeight > 0) {
      setWeight(savedWeight);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Derived calculation
  const result = useMemo(() => calculateDose(weight, agent), [weight, agent]);

  // Dispatch side-effects when inputs change
  useEffect(() => {
    if (weight > 0) {
      dispatch({ type: 'SET_PATIENT_WEIGHT', payload: weight });
    }
    if (result) {
      dispatch({
        type: 'SET_CALCULATOR',
        payload: {
          agent,
          weight,
          finalDoseMg: result.finalDoseMg,
          finalVolumeMl: result.finalVolumeMl,
          isCapped: result.isCapped,
          rule: AGENTS[agent].rule,
        },
      });
    }
  }, [weight, agent, result]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (bp > 0) {
      dispatch({ type: 'SET_PATIENT_BP', payload: bp });
    }
  }, [bp]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleWeightChange(val) {
    setWeight(val);
  }

  function handleAgentChange(val) {
    setAgent(val);
    dispatch({ type: 'SET_CALCULATOR', payload: { agent: val } });
  }

  function handleBpChange(val) {
    setBp(val);
  }

  return (
    <div
      className="min-h-screen pb-10"
      style={{ backgroundColor: '#F8FAFC', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
    >
      {/* Page header */}
      <div className="px-4 pt-6 pb-2">
        <h1
          className="text-2xl font-bold text-slate-800"
          style={{ fontFamily: 'DM Sans, sans-serif' }}
        >
          Dose Calculator
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Weight-based LA dosing for IVRA
        </p>
      </div>

      {/* Info banner */}
      <div className="px-4 mt-2 mb-4">
        <div
          className="flex items-start gap-2 rounded-xl px-4 py-3"
          style={{ backgroundColor: '#DBEAFE' }}
        >
          <Info size={15} color="#2563EB" className="flex-shrink-0 mt-0.5" />
          <p
            className="text-xs leading-relaxed"
            style={{ color: '#1E40AF', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            Doses are calculated per ANZCA guidelines. Always confirm with the
            supervising anaesthetist before drawing up agents.
          </p>
        </div>
      </div>

      {/* Content sections */}
      <div className="px-4 space-y-4">
        {/* Weight input */}
        <WeightInput
          weight={weight}
          savedWeight={savedWeight}
          onChange={handleWeightChange}
        />

        {/* Agent selection */}
        <AgentToggle selectedAgent={agent} onChange={handleAgentChange} />

        {/* Results */}
        {weight > 0 && (
          <ResultsCard result={result} weight={weight} />
        )}

        {/* Tourniquet / BP */}
        <TourniquetSection bp={bp} onBpChange={handleBpChange} />

        {/* Bupivacaine warning — always visible */}
        <BupivacaineWarning />
      </div>
    </div>
  );
}
