import { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import {
  AlertTriangle,
  CheckCircle,
  Circle,
  Droplets,
  ShieldAlert,
  Activity,
  Clock,
  ChevronDown,
  ChevronUp,
  Info,
  XCircle,
} from 'lucide-react';

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
function formatElapsed(seconds) {
  if (seconds == null || seconds < 0) return '--:--';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function calcLipid(weight) {
  const w = parseFloat(weight);
  if (!w || w <= 0) return null;
  return {
    bolus: +(w * 1.5).toFixed(1),
    infusionPerMin: +(w * 0.25).toFixed(1),
    infusionPerHr: +(w * 15).toFixed(1),
    maxTotal: +(w * 12).toFixed(1),
  };
}

// ─────────────────────────────────────────────
// Checklist items definition
// ─────────────────────────────────────────────
const CHECKLIST_ITEMS = [
  {
    id: 'stop_injection',
    title: 'STOP INJECTION',
    detail: 'If still injecting — stop immediately',
    icon: XCircle,
  },
  {
    id: 'reinflate_tourniquet',
    title: 'RE-INFLATE TOURNIQUET',
    detail: 'If cuff deflated — re-inflate to contain LA',
    icon: Activity,
  },
  {
    id: 'call_for_help',
    title: 'CALL FOR HELP',
    detail: "MET Call / Anaesthesia emergency. State 'Suspected LAST event'",
    icon: AlertTriangle,
  },
  {
    id: 'airway_oxygen',
    title: 'AIRWAY & OXYGEN',
    detail: '100% O₂ via face mask. Prepare for intubation if required',
    icon: Activity,
  },
  {
    id: 'confirm_iv',
    title: 'CONFIRM IV ACCESS',
    detail: 'Patent IV on contralateral (non-operative) arm',
    icon: Droplets,
  },
  {
    id: 'seizure_mgmt',
    title: 'SEIZURE MANAGEMENT',
    detail: 'Midazolam 0.05–0.1 mg/kg IV first-line. AVOID PROPOFOL',
    icon: ShieldAlert,
  },
  {
    id: 'lipid_rescue',
    title: 'INITIATE LIPID RESCUE',
    detail: 'See Lipid Rescue Calculator below',
    icon: Droplets,
  },
  {
    id: 'cpr',
    title: 'CPR IF REQUIRED',
    detail: 'Standard ALS. Limit adrenaline ≤1 mcg/kg. Avoid vasopressin',
    icon: Activity,
  },
];

// ─────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────

function DeactivateButton({ onDeactivate }) {
  const TAPS_REQUIRED = 3;
  const [tapsLeft, setTapsLeft] = useState(TAPS_REQUIRED);
  const [resetting, setResetting] = useState(false);

  // Reset tap counter after 4 seconds of inactivity
  useEffect(() => {
    if (tapsLeft < TAPS_REQUIRED) {
      const timer = setTimeout(() => {
        setTapsLeft(TAPS_REQUIRED);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [tapsLeft]);

  const handleTap = () => {
    const next = tapsLeft - 1;
    if (next <= 0) {
      setTapsLeft(TAPS_REQUIRED);
      onDeactivate();
    } else {
      setTapsLeft(next);
    }
  };

  const label =
    tapsLeft === TAPS_REQUIRED
      ? 'Deactivate'
      : tapsLeft === 1
      ? 'Tap 1 more time'
      : `Tap ${tapsLeft} more times`;

  return (
    <button
      onClick={handleTap}
      className="border-2 border-white text-white text-sm font-bold px-3 py-2 rounded-lg
                 hover:bg-white hover:text-red-800 active:scale-95 transition-all duration-150
                 whitespace-nowrap min-h-[44px] min-w-[140px]"
      aria-label="Deactivate LAST emergency mode"
    >
      {label}
    </button>
  );
}

function ChecklistItem({ item, checked, onToggle }) {
  const Icon = item.icon;
  return (
    <button
      onClick={() => onToggle(item.id)}
      className={`w-full text-left rounded-xl p-4 flex items-start gap-4 transition-all duration-200
                  active:scale-[0.98] min-h-[72px] border-2
                  ${
                    checked
                      ? 'bg-green-600 border-green-400 text-white'
                      : 'bg-white border-transparent text-gray-900 hover:border-red-300'
                  }`}
      aria-pressed={checked}
    >
      <div className="flex-shrink-0 mt-0.5">
        {checked ? (
          <CheckCircle size={32} className="text-white" />
        ) : (
          <Circle size={32} className="text-red-800" />
        )}
      </div>
      <div className="flex-1">
        <p
          className={`text-xl font-black tracking-wide ${
            checked ? 'text-white' : 'text-red-900'
          }`}
        >
          {item.title}
        </p>
        <p
          className={`text-base mt-0.5 font-medium ${
            checked ? 'text-green-100' : 'text-gray-600'
          }`}
        >
          {item.detail}
        </p>
      </div>
    </button>
  );
}

function LipidCalculator({ state, dispatch }) {
  const weight = state.patient?.weight;
  const [localWeight, setLocalWeight] = useState('');
  const [effectiveWeight, setEffectiveWeight] = useState(weight || '');

  const lipid = calcLipid(effectiveWeight);
  const bolusCount = state.last?.lipidBoluses ?? 0;
  const infusionActive = state.last?.lipidInfusionStarted ?? false;
  const MAX_BOLUSES = 3;

  const totalGiven = lipid
    ? +(bolusCount * lipid.bolus).toFixed(1)
    : 0;
  const approaching = lipid && totalGiven >= lipid.maxTotal * 0.8;
  const exceeded = lipid && totalGiven > lipid.maxTotal;

  const handleWeightSubmit = () => {
    const w = parseFloat(localWeight);
    if (w > 0) setEffectiveWeight(w);
  };

  const handleBolus = () => {
    if (!lipid || bolusCount >= MAX_BOLUSES) return;
    dispatch({ type: 'ADD_LIPID_BOLUS', payload: lipid.bolus });
  };

  const handleInfusion = () => {
    if (infusionActive) return;
    dispatch({ type: 'START_LIPID_INFUSION' });
  };

  const handleRepeatBolus = () => {
    if (!lipid || bolusCount >= MAX_BOLUSES || !infusionActive) return;
    dispatch({ type: 'ADD_LIPID_BOLUS', payload: lipid.bolus });
  };

  return (
    <div className="rounded-2xl overflow-hidden border-4 border-yellow-400">
      {/* Header */}
      <div className="bg-yellow-400 px-5 py-3 flex items-center gap-3">
        <Droplets size={28} className="text-red-900" />
        <h2 className="text-2xl font-black text-red-900 uppercase tracking-wider">
          Lipid Rescue Calculator
        </h2>
      </div>

      <div className="bg-red-900 p-5 space-y-4">
        {/* Weight input if missing */}
        {!effectiveWeight && (
          <div className="bg-yellow-100 border-2 border-yellow-400 rounded-xl p-4">
            <p className="text-yellow-900 font-bold text-lg mb-3">
              No patient weight recorded. Enter weight to calculate doses:
            </p>
            <div className="flex gap-3 items-center">
              <input
                type="number"
                value={localWeight}
                onChange={(e) => setLocalWeight(e.target.value)}
                placeholder="Weight (kg)"
                className="flex-1 text-2xl font-bold px-4 py-3 rounded-xl border-2 border-yellow-400
                           bg-white text-gray-900 focus:outline-none focus:ring-4 focus:ring-yellow-400"
                min="1"
                max="300"
                inputMode="numeric"
              />
              <button
                onClick={handleWeightSubmit}
                className="bg-yellow-400 text-red-900 font-black text-lg px-6 py-3 rounded-xl
                           hover:bg-yellow-300 active:scale-95 transition-all min-h-[56px]"
              >
                Calculate
              </button>
            </div>
          </div>
        )}

        {/* Dose display */}
        {lipid ? (
          <div className="bg-white rounded-xl p-5 space-y-4">
            <p className="text-red-800 font-bold text-base">
              Patient weight: <span className="text-2xl">{effectiveWeight} kg</span>
              {!weight && (
                <button
                  onClick={() => {
                    setEffectiveWeight('');
                    setLocalWeight('');
                  }}
                  className="ml-3 text-sm text-gray-500 underline"
                >
                  Change
                </button>
              )}
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-red-50 rounded-xl p-4 border-2 border-red-200">
                <p className="text-red-700 font-bold text-sm uppercase tracking-wide">
                  Initial Bolus
                </p>
                <p className="text-red-900 text-4xl font-black mt-1">
                  {lipid.bolus} mL
                </p>
                <p className="text-gray-600 text-sm mt-1">
                  Over 1 minute
                </p>
                <p className="text-gray-500 text-xs">
                  ({effectiveWeight} × 1.5 mL/kg)
                </p>
              </div>

              <div className="bg-blue-50 rounded-xl p-4 border-2 border-blue-200">
                <p className="text-blue-700 font-bold text-sm uppercase tracking-wide">
                  Infusion Rate
                </p>
                <p className="text-blue-900 text-4xl font-black mt-1">
                  {lipid.infusionPerMin} mL/min
                </p>
                <p className="text-gray-600 text-sm mt-1">
                  = {lipid.infusionPerHr} mL/hr
                </p>
                <p className="text-gray-500 text-xs">
                  ({effectiveWeight} × 0.25 mL/kg/min)
                </p>
              </div>

              <div className="bg-orange-50 rounded-xl p-4 border-2 border-orange-200">
                <p className="text-orange-700 font-bold text-sm uppercase tracking-wide">
                  Repeat Bolus
                </p>
                <p className="text-orange-900 text-4xl font-black mt-1">
                  {lipid.bolus} mL
                </p>
                <p className="text-gray-600 text-sm mt-1">
                  Max 2 additional (5-min intervals)
                </p>
              </div>

              <div className="bg-purple-50 rounded-xl p-4 border-2 border-purple-200">
                <p className="text-purple-700 font-bold text-sm uppercase tracking-wide">
                  Maximum Total
                </p>
                <p className="text-purple-900 text-4xl font-black mt-1">
                  {lipid.maxTotal} mL
                </p>
                <p className="text-gray-600 text-sm mt-1">
                  Cumulative limit
                </p>
                <p className="text-gray-500 text-xs">
                  ({effectiveWeight} × 12 mL/kg)
                </p>
              </div>
            </div>

            {/* Totals */}
            <div
              className={`rounded-xl p-4 border-2 ${
                exceeded
                  ? 'bg-red-100 border-red-500'
                  : approaching
                  ? 'bg-amber-100 border-amber-500'
                  : 'bg-gray-100 border-gray-300'
              }`}
            >
              <p
                className={`text-lg font-black ${
                  exceeded
                    ? 'text-red-700'
                    : approaching
                    ? 'text-amber-700'
                    : 'text-gray-700'
                }`}
              >
                Total given:{' '}
                <span className="text-2xl">
                  {totalGiven} mL
                </span>{' '}
                / {lipid.maxTotal} mL max
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Boluses given: {bolusCount} / {MAX_BOLUSES} permitted
              </p>
              {approaching && !exceeded && (
                <p className="text-amber-700 font-bold text-sm mt-2">
                  ⚠ Maximum cumulative dose approaching — review before administering more
                </p>
              )}
              {exceeded && (
                <p className="text-red-700 font-black text-sm mt-2">
                  ⛔ MAXIMUM CUMULATIVE DOSE EXCEEDED — DO NOT ADMINISTER MORE
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white bg-opacity-10 rounded-xl p-5 text-center">
            <p className="text-white text-xl font-bold">
              Enter patient weight above to calculate doses
            </p>
          </div>
        )}

        {/* Action buttons */}
        {lipid && (
          <div className="grid grid-cols-1 gap-3">
            {/* Bolus button */}
            <button
              onClick={handleBolus}
              disabled={bolusCount >= MAX_BOLUSES}
              className={`w-full rounded-xl py-5 text-xl font-black uppercase tracking-wide
                          transition-all active:scale-[0.98] min-h-[64px] border-2
                          ${
                            bolusCount >= MAX_BOLUSES
                              ? 'bg-gray-400 border-gray-400 text-gray-700 cursor-not-allowed'
                              : 'bg-green-500 border-green-400 text-white hover:bg-green-400'
                          }`}
            >
              {bolusCount >= MAX_BOLUSES
                ? `Maximum boluses reached (${MAX_BOLUSES}/${MAX_BOLUSES})`
                : `BOLUS GIVEN ✓  (${bolusCount}/${MAX_BOLUSES} given)`}
            </button>

            {/* Infusion button */}
            <button
              onClick={handleInfusion}
              disabled={infusionActive}
              className={`w-full rounded-xl py-5 text-xl font-black uppercase tracking-wide
                          transition-all active:scale-[0.98] min-h-[64px] border-2
                          ${
                            infusionActive
                              ? 'bg-green-600 border-green-400 text-white cursor-default'
                              : 'bg-white border-white text-red-900 hover:bg-gray-100'
                          }`}
            >
              {infusionActive
                ? '✓ INFUSION RUNNING'
                : 'INFUSION STARTED ✓'}
            </button>

            {/* Repeat bolus */}
            {infusionActive && bolusCount < MAX_BOLUSES && bolusCount > 0 && (
              <button
                onClick={handleRepeatBolus}
                className="w-full rounded-xl py-5 text-xl font-black uppercase tracking-wide
                           bg-orange-500 border-2 border-orange-400 text-white
                           hover:bg-orange-400 active:scale-[0.98] transition-all min-h-[64px]"
              >
                REPEAT BOLUS (5 min)  — {lipid.bolus} mL
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function RecognitionSigns() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden">
      <div className="bg-red-700 px-5 py-3">
        <h2 className="text-2xl font-black text-white uppercase tracking-wider">
          Recognition Signs
        </h2>
      </div>
      <div className="p-5">
        <div className="grid grid-cols-2 gap-4">
          {/* Early signs */}
          <div>
            <p className="text-red-800 font-black text-base uppercase tracking-wide mb-3 border-b-2 border-red-200 pb-2">
              Early CNS (Excitation)
            </p>
            <ul className="space-y-2">
              {[
                'Metallic taste',
                'Tinnitus (ringing)',
                'Perioral numbness',
                'Dizziness / light-headedness',
                'Agitation / confusion',
                'Visual disturbance',
              ].map((sign) => (
                <li key={sign} className="flex items-start gap-2 text-gray-800 text-base font-medium">
                  <span className="text-red-500 font-black mt-0.5">•</span>
                  {sign}
                </li>
              ))}
            </ul>
          </div>

          {/* Progressive signs */}
          <div>
            <p className="text-red-800 font-black text-base uppercase tracking-wide mb-3 border-b-2 border-red-200 pb-2">
              Progressive Signs
            </p>
            <ul className="space-y-2">
              {[
                'Slurred speech → drowsiness → LOC',
                'Muscle twitching → seizures',
                'Bradycardia → hypotension',
                'Arrhythmias → cardiac arrest',
              ].map((sign) => (
                <li key={sign} className="flex items-start gap-2 text-gray-800 text-base font-medium">
                  <span className="text-red-500 font-black mt-0.5">▶</span>
                  {sign}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function DrugWarnings() {
  const warnings = [
    {
      type: 'danger',
      text: 'AVOID PROPOFOL — competes with Intralipid. Use midazolam/thiopentone for seizures',
    },
    {
      type: 'danger',
      text: 'AVOID VASOPRESSIN — not recommended in LA-induced arrest',
    },
    {
      type: 'danger',
      text: 'LIMIT ADRENALINE — ≤1 mcg/kg only. Large doses worsen arrhythmias',
    },
    {
      type: 'danger',
      text: 'AVOID Ca++ BLOCKERS & BETA-BLOCKERS — worsen cardiovascular depression',
    },
    {
      type: 'info',
      text: 'CONSIDER ECMO/BYPASS — if refractory to treatment',
    },
    {
      type: 'info',
      text: 'PROLONGED CPR — may require >60 min. Do not cease prematurely',
    },
  ];

  return (
    <div className="rounded-2xl overflow-hidden border-4 border-red-400">
      <div className="bg-red-700 px-5 py-3">
        <h2 className="text-2xl font-black text-white uppercase tracking-wider">
          Critical Drug Warnings
        </h2>
      </div>
      <div className="bg-red-950 p-5 space-y-3">
        {warnings.map((w, i) => (
          <div
            key={i}
            className={`rounded-xl p-4 flex items-start gap-3 border-2 ${
              w.type === 'danger'
                ? 'bg-red-800 border-red-500'
                : 'bg-blue-900 border-blue-500'
            }`}
          >
            <span className="text-2xl flex-shrink-0">
              {w.type === 'danger' ? '⛔' : 'ℹ️'}
            </span>
            <p
              className={`text-lg font-bold leading-snug ${
                w.type === 'danger' ? 'text-white' : 'text-blue-100'
              }`}
            >
              {w.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────
export default function LASTProtocol() {
  const { state, dispatch } = useApp();

  // Elapsed tourniquet time
  const [elapsed, setElapsed] = useState(0);
  const procedureActive = state.procedure?.phase === 'active';
  const procedureStartTime = state.procedure?.timerStartedAt;

  useEffect(() => {
    if (!procedureActive || !procedureStartTime) return;
    const update = () => {
      const now = Date.now();
      setElapsed(Math.floor((now - procedureStartTime) / 1000));
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [procedureActive, procedureStartTime]);

  // Checklist state (local — resets if component unmounts, which is acceptable for emergency UX)
  const [checked, setChecked] = useState({});

  const toggleItem = useCallback((id) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleDeactivate = () => {
    dispatch({ type: 'DEACTIVATE_LAST' });
  };

  const checkedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div
      className="min-h-screen bg-red-800 pb-16"
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      {/* ── HEADER ─────────────────────────────── */}
      <div className="bg-red-900 px-4 pt-safe-top pt-4 pb-4 sticky top-0 z-50 border-b-4 border-red-600 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-black text-white leading-tight tracking-wide">
              🚨 L.A.S.T. EMERGENCY
            </h1>
            <p className="text-red-200 text-lg font-semibold mt-0.5">
              Local Anaesthetic Systemic Toxicity
            </p>
            {procedureActive && (
              <div className="flex items-center gap-2 mt-2">
                <Clock size={18} className="text-yellow-300" />
                <p className="text-yellow-300 text-base font-bold">
                  Tourniquet dwell time: {formatElapsed(elapsed)}
                </p>
              </div>
            )}
            <p className="text-red-300 text-sm mt-1 font-medium">
              {checkedCount}/{CHECKLIST_ITEMS.length} actions completed
            </p>
          </div>
          <DeactivateButton onDeactivate={handleDeactivate} />
        </div>
      </div>

      {/* ── BODY ───────────────────────────────── */}
      <div className="max-w-2xl mx-auto px-4 pt-5 space-y-5">

        {/* SECTION 1 — Recognition */}
        <RecognitionSigns />

        {/* SECTION 2 — Checklist */}
        <div>
          <div className="bg-red-700 rounded-t-2xl px-5 py-3">
            <h2 className="text-2xl font-black text-white uppercase tracking-wider">
              Immediate Actions
            </h2>
            <p className="text-red-200 text-sm font-medium mt-0.5">
              Tap each item to mark complete
            </p>
          </div>
          <div className="bg-red-800 rounded-b-2xl p-4 space-y-3">
            {CHECKLIST_ITEMS.map((item, index) => (
              <ChecklistItem
                key={item.id}
                item={{ ...item, title: `${index + 1}. ${item.title}` }}
                checked={!!checked[item.id]}
                onToggle={toggleItem}
              />
            ))}
          </div>
        </div>

        {/* SECTION 3 — Lipid calculator */}
        <LipidCalculator state={state} dispatch={dispatch} />

        {/* SECTION 4 — Drug warnings */}
        <DrugWarnings />

        {/* Bottom spacer for safe area */}
        <div className="h-8" />
      </div>
    </div>
  );
}
