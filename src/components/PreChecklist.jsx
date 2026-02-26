import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  AlertTriangle,
  CheckCircle,
  Circle,
  ChevronRight,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ClipboardList,
} from 'lucide-react';

// ─── Data ────────────────────────────────────────────────────────────────────

const CONTRAINDICATIONS = [
  // Absolute
  {
    id: 'ci_allergy',
    label: 'Known allergy to local anaesthetic (amide group)',
    type: 'absolute',
  },
  {
    id: 'ci_refusal',
    label: 'Patient refusal / inability to consent',
    type: 'absolute',
  },
  {
    id: 'ci_sickle_cell',
    label: 'Sickle cell disease or trait',
    type: 'absolute',
  },
  {
    id: 'ci_pvd',
    label: 'Severe peripheral vascular disease (e.g., Raynaud\'s)',
    type: 'absolute',
  },
  {
    id: 'ci_hypertension',
    label: 'Uncontrolled hypertension (systolic >180 mmHg)',
    type: 'absolute',
  },
  {
    id: 'ci_crush',
    label: 'Crush injury or compartment syndrome risk',
    type: 'absolute',
  },
  {
    id: 'ci_infection',
    label: 'Cellulitis / infection at tourniquet or IV site',
    type: 'absolute',
  },
  // Relative
  {
    id: 'ci_liver',
    label: 'Severe liver disease (amide LA metabolism)',
    type: 'relative',
  },
  {
    id: 'ci_epilepsy',
    label: 'Epilepsy (lowered seizure threshold)',
    type: 'relative',
  },
  {
    id: 'ci_paeds',
    label: 'Patient weight <25 kg (paediatric — specialist only)',
    type: 'relative',
  },
  {
    id: 'ci_duration',
    label: 'Procedure expected to exceed 60 minutes',
    type: 'relative',
  },
];

const EQUIPMENT_ITEMS = [
  {
    id: 'eq_tourniquet_tested',
    label: 'Double-cuff tourniquet tested and functional',
    critical: false,
  },
  {
    id: 'eq_tourniquet_calibrated',
    label: 'Tourniquet pressure gauge calibrated',
    critical: false,
  },
  {
    id: 'eq_two_ivs',
    label: 'Two IV cannulae available (operative arm + contralateral)',
    critical: false,
  },
  {
    id: 'eq_esmarch',
    label: 'Esmarch/elevation exsanguination bandage available',
    critical: false,
  },
  {
    id: 'eq_la_drawn',
    label: 'Local anaesthetic drawn up and labelled (drug, dose, concentration, date/time/initials)',
    critical: false,
  },
  {
    id: 'eq_intralipid',
    label: '20% Intralipid at bedside (NOT in locked cupboard)',
    critical: true,
  },
  {
    id: 'eq_resus_trolley',
    label: 'Resuscitation trolley checked and within reach',
    critical: false,
  },
  {
    id: 'eq_monitoring',
    label: 'Monitoring attached: ECG, SpO₂, NIBP (cycling q3min)',
    critical: false,
  },
  {
    id: 'eq_suction',
    label: 'Suction tested and functional',
    critical: false,
  },
  {
    id: 'eq_anaesthetist',
    label: 'Anaesthetist present or immediately available',
    critical: false,
  },
  {
    id: 'eq_iv_fluids',
    label: 'IV fluids connected on contralateral arm',
    critical: false,
  },
  {
    id: 'eq_consent',
    label: 'Written consent confirmed',
    critical: false,
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function useChecklistState(stateKey) {
  const { state } = useApp();
  return state?.[stateKey] ?? {};
}

// ─── Sub-components ──────────────────────────────────────────────────────────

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

// ─── Progress Bar ─────────────────────────────────────────────────────────────
function ProgressBar({ completed, total }) {
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
  const allDone = completed === total && total > 0;

  return (
    <div
      className="px-4 py-3 border-b border-slate-100"
      style={{ backgroundColor: '#F8FAFC' }}
    >
      <div className="flex items-center justify-between mb-1.5">
        <span
          className="text-xs font-semibold text-slate-500"
          style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          Equipment checklist
        </span>
        <span
          className={`text-xs font-bold ${allDone ? '' : 'text-slate-600'}`}
          style={{
            color: allDone ? '#059669' : undefined,
            fontFamily: 'DM Sans, sans-serif',
          }}
        >
          {completed}/{total}
        </span>
      </div>
      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${pct}%`,
            backgroundColor: allDone ? '#059669' : '#2563EB',
          }}
        />
      </div>
    </div>
  );
}

// ─── Tab Bar ──────────────────────────────────────────────────────────────────
function TabBar({ activeTab, onTabChange, absoluteCount, relativeCount }) {
  return (
    <div className="flex border-b border-slate-200 bg-white">
      {[
        { id: 'contraindications', label: 'Contraindications', Icon: ShieldAlert },
        { id: 'equipment', label: 'Equipment', Icon: ClipboardList },
      ].map(({ id, label, Icon }) => {
        const active = activeTab === id;
        const badgeCount =
          id === 'contraindications' ? absoluteCount + relativeCount : 0;
        return (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-semibold transition-colors border-b-2 ${
              active
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-slate-500'
            }`}
            style={{ fontFamily: 'DM Sans, sans-serif' }}
          >
            <Icon size={15} />
            {label}
            {badgeCount > 0 && (
              <span
                className="inline-flex items-center justify-center w-4 h-4 rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: '#DC2626' }}
              >
                {badgeCount}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ─── Contraindication Row ─────────────────────────────────────────────────────
function ContraindicationRow({ item, isChecked, onToggle }) {
  const isAbsolute = item.type === 'absolute';

  // Unchecked: white card (safe = not present)
  // Checked: red for absolute, amber for relative (flagged as present)
  let bgColor = 'white';
  let borderColor = '#E2E8F0';
  let labelColor = '#334155';
  let badgeBg = '#F1F5F9';
  let badgeText = '#64748B';

  if (isChecked) {
    if (isAbsolute) {
      bgColor = '#FEE2E2';
      borderColor = '#DC2626';
      labelColor = '#991B1B';
      badgeBg = '#DC2626';
      badgeText = 'white';
    } else {
      bgColor = '#FEF3C7';
      borderColor = '#D97706';
      labelColor = '#92400E';
      badgeBg = '#D97706';
      badgeText = 'white';
    }
  }

  return (
    <button
      onClick={() => onToggle(item.id)}
      className="w-full flex items-center gap-3 rounded-2xl border-2 px-4 transition-all"
      style={{
        minHeight: '56px',
        backgroundColor: bgColor,
        borderColor,
        touchAction: 'manipulation',
        paddingTop: '12px',
        paddingBottom: '12px',
      }}
    >
      {/* Check indicator */}
      <div className="flex-shrink-0">
        {isChecked ? (
          <AlertTriangle
            size={20}
            color={isAbsolute ? '#DC2626' : '#D97706'}
          />
        ) : (
          <Circle size={20} color="#CBD5E1" />
        )}
      </div>

      {/* Label */}
      <span
        className="flex-1 text-sm font-medium text-left leading-snug"
        style={{ color: labelColor, fontFamily: 'Plus Jakarta Sans, sans-serif' }}
      >
        {item.label}
      </span>

      {/* Type badge */}
      <span
        className="flex-shrink-0 text-xs font-bold px-2 py-0.5 rounded-full"
        style={{ backgroundColor: badgeBg, color: badgeText, fontFamily: 'DM Sans, sans-serif' }}
      >
        {isAbsolute ? 'Absolute' : 'Relative'}
      </span>
    </button>
  );
}

// ─── Contraindications Section ───────────────────────────────────────────────
function ContraindicationsSection({ checkedIds, onToggle }) {
  const absoluteChecked = CONTRAINDICATIONS.filter(
    (c) => c.type === 'absolute' && checkedIds[c.id]
  );
  const relativeChecked = CONTRAINDICATIONS.filter(
    (c) => c.type === 'relative' && checkedIds[c.id]
  );

  const absolutes = CONTRAINDICATIONS.filter((c) => c.type === 'absolute');
  const relatives = CONTRAINDICATIONS.filter((c) => c.type === 'relative');

  return (
    <div className="p-4 space-y-4">
      {/* Hard stop banner */}
      {absoluteChecked.length > 0 && (
        <div
          className="rounded-2xl border-2 p-4 flex items-start gap-3"
          style={{ backgroundColor: '#FEE2E2', borderColor: '#DC2626' }}
        >
          <ShieldAlert size={22} color="#DC2626" className="flex-shrink-0 mt-0.5" />
          <div>
            <p
              className="text-sm font-extrabold mb-1"
              style={{ color: '#DC2626', fontFamily: 'DM Sans, sans-serif' }}
            >
              ABSOLUTE CONTRAINDICATION PRESENT
            </p>
            <p
              className="text-xs leading-relaxed"
              style={{ color: '#991B1B', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Consult anaesthetist before proceeding. Do NOT continue with IVRA.
            </p>
            <ul className="mt-2 space-y-1">
              {absoluteChecked.map((c) => (
                <li
                  key={c.id}
                  className="text-xs font-semibold"
                  style={{ color: '#DC2626', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  • {c.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Relative warnings */}
      {relativeChecked.length > 0 && (
        <div
          className="rounded-2xl border-2 p-4 flex items-start gap-3"
          style={{ backgroundColor: '#FEF3C7', borderColor: '#D97706' }}
        >
          <AlertTriangle size={20} color="#D97706" className="flex-shrink-0 mt-0.5" />
          <div>
            <p
              className="text-sm font-bold mb-1"
              style={{ color: '#D97706', fontFamily: 'DM Sans, sans-serif' }}
            >
              Relative Contraindication{relativeChecked.length > 1 ? 's' : ''} Flagged
            </p>
            <p
              className="text-xs"
              style={{ color: '#92400E', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Flag for anaesthetist review before proceeding.
            </p>
            <ul className="mt-2 space-y-1">
              {relativeChecked.map((c) => (
                <li
                  key={c.id}
                  className="text-xs font-semibold"
                  style={{ color: '#92400E', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  • {c.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Instruction */}
      <div
        className="rounded-xl px-4 py-2.5"
        style={{ backgroundColor: '#DBEAFE' }}
      >
        <p
          className="text-xs"
          style={{ color: '#1E40AF', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          Toggle each item <span className="font-bold">ON</span> if that
          contraindication is present in this patient.
        </p>
      </div>

      {/* Absolute contraindications */}
      <div className="space-y-2">
        <SectionLabel>Absolute Contraindications</SectionLabel>
        {absolutes.map((item) => (
          <ContraindicationRow
            key={item.id}
            item={item}
            isChecked={!!checkedIds[item.id]}
            onToggle={onToggle}
          />
        ))}
      </div>

      {/* Relative contraindications */}
      <div className="space-y-2">
        <SectionLabel>Relative Contraindications</SectionLabel>
        {relatives.map((item) => (
          <ContraindicationRow
            key={item.id}
            item={item}
            isChecked={!!checkedIds[item.id]}
            onToggle={onToggle}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Equipment Row ────────────────────────────────────────────────────────────
function EquipmentRow({ item, isChecked, onToggle }) {
  let bgColor = item.critical && !isChecked ? '#FEF3C7' : 'white';
  let borderColor = '#E2E8F0';
  let labelColor = '#334155';

  if (isChecked) {
    bgColor = '#D1FAE5';
    borderColor = '#059669';
    labelColor = '#065F46';
  } else if (item.critical) {
    borderColor = '#D97706';
  }

  return (
    <button
      onClick={() => onToggle(item.id)}
      className="w-full flex items-center gap-3 rounded-2xl border-2 px-4 transition-all"
      style={{
        minHeight: '56px',
        backgroundColor: bgColor,
        borderColor,
        touchAction: 'manipulation',
        paddingTop: '12px',
        paddingBottom: '12px',
      }}
    >
      {/* Checkbox indicator */}
      <div className="flex-shrink-0">
        {isChecked ? (
          <CheckCircle size={22} color="#059669" />
        ) : (
          <Circle size={22} color={item.critical ? '#D97706' : '#CBD5E1'} />
        )}
      </div>

      {/* Label */}
      <span
        className="flex-1 text-sm font-medium text-left leading-snug"
        style={{ color: labelColor, fontFamily: 'Plus Jakarta Sans, sans-serif' }}
      >
        {item.label}
      </span>

      {/* Critical badge */}
      {item.critical && !isChecked && (
        <span
          className="flex-shrink-0 text-xs font-bold px-2 py-0.5 rounded-full"
          style={{
            backgroundColor: '#D97706',
            color: 'white',
            fontFamily: 'DM Sans, sans-serif',
          }}
        >
          Critical
        </span>
      )}

      {isChecked && (
        <span
          className="flex-shrink-0 text-xs font-bold px-2 py-0.5 rounded-full"
          style={{
            backgroundColor: '#059669',
            color: 'white',
            fontFamily: 'DM Sans, sans-serif',
          }}
        >
          Confirmed
        </span>
      )}
    </button>
  );
}

// ─── Equipment Section ────────────────────────────────────────────────────────
function EquipmentSection({ checkedIds, onToggle }) {
  const completedCount = EQUIPMENT_ITEMS.filter((e) => checkedIds[e.id]).length;
  const totalCount = EQUIPMENT_ITEMS.length;
  const allDone = completedCount === totalCount;

  return (
    <div className="p-4 space-y-3">
      {/* Completion banner */}
      {allDone && (
        <div
          className="rounded-2xl border-2 p-4 flex items-center gap-3"
          style={{ backgroundColor: '#D1FAE5', borderColor: '#059669' }}
        >
          <ShieldCheck size={22} color="#059669" className="flex-shrink-0" />
          <div>
            <p
              className="text-sm font-extrabold"
              style={{ color: '#059669', fontFamily: 'DM Sans, sans-serif' }}
            >
              Equipment checklist complete
            </p>
            <p
              className="text-xs"
              style={{ color: '#047857', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              All {totalCount} items confirmed. Ready to proceed.
            </p>
          </div>
        </div>
      )}

      {/* Intralipid critical note */}
      {!checkedIds['eq_intralipid'] && (
        <div
          className="rounded-xl px-4 py-2.5 flex items-center gap-2"
          style={{ backgroundColor: '#FEF3C7', border: '1px solid #D97706' }}
        >
          <AlertTriangle size={14} color="#D97706" className="flex-shrink-0" />
          <p
            className="text-xs font-semibold"
            style={{ color: '#92400E', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            20% Intralipid must be at bedside — not stored in locked cupboard.
          </p>
        </div>
      )}

      {/* Equipment list */}
      <div className="space-y-2">
        {EQUIPMENT_ITEMS.map((item) => (
          <EquipmentRow
            key={item.id}
            item={item}
            isChecked={!!checkedIds[item.id]}
            onToggle={onToggle}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Reset Confirmation ───────────────────────────────────────────────────────
function ResetButton({ onReset }) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="flex items-center justify-center gap-3">
        <span
          className="text-sm text-slate-500"
          style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          Reset all checklist items?
        </span>
        <button
          onClick={() => {
            onReset();
            setConfirming(false);
          }}
          className="text-sm font-bold text-red-600 underline"
          style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          Yes, reset
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="text-sm font-medium text-slate-500"
          style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-600 transition-colors"
      style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
    >
      <RotateCcw size={13} />
      Reset Checklist
    </button>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function PreChecklist() {
  const { state, dispatch, navigate } = useApp();

  const [activeTab, setActiveTab] = useState('contraindications');

  // Read checked state from global state (or fallback to empty)
  const contraindications = state?.checklist?.contraindications ?? {};
  const equipment = state?.checklist?.equipment ?? {};

  // Derived
  const absoluteCheckedIds = useMemo(
    () =>
      CONTRAINDICATIONS.filter(
        (c) => c.type === 'absolute' && contraindications[c.id]
      ),
    [contraindications]
  );

  const relativeCheckedIds = useMemo(
    () =>
      CONTRAINDICATIONS.filter(
        (c) => c.type === 'relative' && contraindications[c.id]
      ),
    [contraindications]
  );

  const equipmentCompleted = useMemo(
    () => EQUIPMENT_ITEMS.filter((e) => equipment[e.id]).length,
    [equipment]
  );

  const equipmentTotal = EQUIPMENT_ITEMS.length;
  const allEquipmentDone = equipmentCompleted === equipmentTotal;
  const hasAbsoluteContraindication = absoluteCheckedIds.length > 0;

  const canBegin = allEquipmentDone && !hasAbsoluteContraindication;

  // Dispatch handlers
  function handleToggleContraindication(id) {
    dispatch({ type: 'TOGGLE_CONTRAINDICATION', payload: id });
  }

  function handleToggleEquipment(id) {
    dispatch({ type: 'TOGGLE_EQUIPMENT', payload: id });
  }

  function handleReset() {
    // Reset both sections
    CONTRAINDICATIONS.forEach((c) => {
      if (contraindications[c.id]) {
        dispatch({ type: 'TOGGLE_CONTRAINDICATION', payload: c.id });
      }
    });
    EQUIPMENT_ITEMS.forEach((e) => {
      if (equipment[e.id]) {
        dispatch({ type: 'TOGGLE_EQUIPMENT', payload: e.id });
      }
    });
  }

  function handleBegin() {
    if (!canBegin) return;
    dispatch({ type: 'SET_PROCEDURE_PHASE', payload: 'pre-check' });
    navigate('procedure');
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: '#F8FAFC', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
    >
      {/* Page header */}
      <div className="px-4 pt-6 pb-3 bg-white border-b border-slate-100">
        <h1
          className="text-2xl font-bold text-slate-800"
          style={{ fontFamily: 'DM Sans, sans-serif' }}
        >
          Pre-Procedure Checklist
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Complete both sections before beginning IVRA
        </p>
      </div>

      {/* Progress bar — always shows equipment progress */}
      <ProgressBar completed={equipmentCompleted} total={equipmentTotal} />

      {/* Tab bar */}
      <TabBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        absoluteCount={absoluteCheckedIds.length}
        relativeCount={relativeCheckedIds.length}
      />

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto pb-40">
        {activeTab === 'contraindications' ? (
          <ContraindicationsSection
            checkedIds={contraindications}
            onToggle={handleToggleContraindication}
          />
        ) : (
          <EquipmentSection
            checkedIds={equipment}
            onToggle={handleToggleEquipment}
          />
        )}
      </div>

      {/* Fixed bottom action area */}
      <div
        className="fixed bottom-0 left-0 right-0 border-t border-slate-200 px-4 pt-3 pb-6 space-y-2"
        style={{ backgroundColor: '#F8FAFC' }}
      >
        {/* Status hints */}
        {!canBegin && (
          <div className="flex flex-col gap-1 mb-1">
            {!allEquipmentDone && (
              <p
                className="text-xs text-center"
                style={{ color: '#94A3B8', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
              >
                {equipmentTotal - equipmentCompleted} equipment item
                {equipmentTotal - equipmentCompleted !== 1 ? 's' : ''} remaining
              </p>
            )}
            {hasAbsoluteContraindication && (
              <p
                className="text-xs font-semibold text-center"
                style={{ color: '#DC2626', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
              >
                Cannot proceed — absolute contraindication present
              </p>
            )}
          </div>
        )}

        {/* Begin button */}
        <button
          onClick={handleBegin}
          disabled={!canBegin}
          className={`w-full min-h-[56px] rounded-2xl flex items-center justify-center gap-2 font-bold text-base transition-all ${
            canBegin
              ? 'text-white shadow-md active:scale-95'
              : 'text-slate-400 cursor-not-allowed'
          }`}
          style={{
            backgroundColor: canBegin ? '#059669' : '#E2E8F0',
            fontFamily: 'DM Sans, sans-serif',
          }}
        >
          {canBegin ? (
            <>
              Begin Procedure
              <ChevronRight size={18} />
            </>
          ) : (
            <>
              Begin Procedure
              <ChevronRight size={18} />
            </>
          )}
        </button>

        {/* Reset */}
        <div className="flex justify-center pt-1">
          <ResetButton onReset={handleReset} />
        </div>
      </div>
    </div>
  );
}
