import { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  BookOpen,
  AlertTriangle,
  ClipboardList,
  ChevronDown,
  ChevronUp,
  Info,
  Clock,
  Shield,
  Activity,
  Droplets,
} from 'lucide-react';

// ─────────────────────────────────────────────
// Data / constants
// ─────────────────────────────────────────────

const PRILOCAINE_CONCENTRATION = 5;   // mg/mL (0.5%)
const PRILOCAINE_DOSE_PER_KG   = 5;   // mg/kg
const PRILOCAINE_MAX_DOSE      = 400; // mg

const LIDOCAINE_CONCENTRATION  = 5;   // mg/mL (0.5%)
const LIDOCAINE_DOSE_PER_KG    = 3;   // mg/kg
const LIDOCAINE_MAX_DOSE       = 200; // mg

const DOSE_WEIGHTS = [40, 50, 60, 70, 80, 90, 100, 110];
const LIPID_WEIGHTS = [50, 60, 70, 80, 90, 100];

function calcPrilocaine(kg) {
  const raw = kg * PRILOCAINE_DOSE_PER_KG;
  const capped = Math.min(raw, PRILOCAINE_MAX_DOSE);
  return {
    mg: capped,
    mL: +(capped / PRILOCAINE_CONCENTRATION).toFixed(1),
    capped: raw > PRILOCAINE_MAX_DOSE,
  };
}

function calcLidocaine(kg) {
  const raw = kg * LIDOCAINE_DOSE_PER_KG;
  const capped = Math.min(raw, LIDOCAINE_MAX_DOSE);
  return {
    mg: capped,
    mL: +(capped / LIDOCAINE_CONCENTRATION).toFixed(1),
    capped: raw > LIDOCAINE_MAX_DOSE,
  };
}

function calcLipidRow(kg) {
  return {
    bolus: +(kg * 1.5).toFixed(1),
    infusion: +(kg * 0.25).toFixed(2),
    infusionHr: +(kg * 15).toFixed(1),
    max: +(kg * 12).toFixed(1),
  };
}

// ─────────────────────────────────────────────
// Shared UI
// ─────────────────────────────────────────────

function SectionCard({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden ${className}`}>
      {children}
    </div>
  );
}

function SectionHeader({ icon: Icon, title, color = 'blue' }) {
  const colorMap = {
    blue: 'bg-blue-600 text-white',
    red: 'bg-red-700 text-white',
    green: 'bg-green-600 text-white',
    amber: 'bg-amber-500 text-white',
    purple: 'bg-purple-600 text-white',
  };
  return (
    <div className={`px-5 py-3 flex items-center gap-3 ${colorMap[color]}`}>
      {Icon && <Icon size={22} />}
      <h3 className="text-lg font-bold tracking-wide uppercase">{title}</h3>
    </div>
  );
}

function WarningBadge({ children }) {
  return (
    <div className="flex items-start gap-2 bg-red-50 border border-red-300 rounded-xl p-4">
      <AlertTriangle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
      <p className="text-red-700 font-semibold text-sm leading-snug">{children}</p>
    </div>
  );
}

function InfoBadge({ children }) {
  return (
    <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-xl p-4">
      <Info size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
      <p className="text-blue-700 font-medium text-sm leading-snug">{children}</p>
    </div>
  );
}

// ─────────────────────────────────────────────
// Tab 1 – Drug Doses
// ─────────────────────────────────────────────

function DrugDosesTab() {
  return (
    <div className="space-y-5">
      {/* Main dose table */}
      <SectionCard>
        <SectionHeader icon={Droplets} title="Pre-Calculated Drug Doses" color="blue" />
        <div className="p-4">
          <p className="text-xs text-gray-500 font-medium mb-3">
            All doses based on 0.5% solution (5 mg/mL). Administered into isolated limb after tourniquet inflation.
          </p>
          <div className="overflow-x-auto -mx-1">
            <table className="w-full border-collapse font-mono text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="text-left px-3 py-2.5 font-bold text-gray-700 border-b-2 border-gray-300 whitespace-nowrap">
                    Weight
                  </th>
                  <th className="text-right px-3 py-2.5 font-bold text-blue-700 border-b-2 border-gray-300 whitespace-nowrap">
                    Prilocaine 0.5%
                    <span className="block text-xs font-normal text-gray-500">mg / mL</span>
                  </th>
                  <th className="text-right px-3 py-2.5 font-bold text-purple-700 border-b-2 border-gray-300 whitespace-nowrap">
                    Lidocaine 0.5%
                    <span className="block text-xs font-normal text-gray-500">mg / mL</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {DOSE_WEIGHTS.map((kg, i) => {
                  const p = calcPrilocaine(kg);
                  const l = calcLidocaine(kg);
                  return (
                    <tr
                      key={kg}
                      className={`${
                        i % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                      } border-b border-gray-100`}
                    >
                      <td className="px-3 py-2.5 font-bold text-gray-800">
                        {kg} kg
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <span className="text-blue-700 font-bold">
                          {p.mg} mg
                        </span>
                        <span className="text-gray-400 mx-1">/</span>
                        <span className="text-blue-600">
                          {p.mL} mL
                        </span>
                        {p.capped && (
                          <span
                            className="ml-1 text-amber-500 font-bold"
                            title="Dose capped at maximum"
                          >
                            ⚠️
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <span className="text-purple-700 font-bold">
                          {l.mg} mg
                        </span>
                        <span className="text-gray-400 mx-1">/</span>
                        <span className="text-purple-600">
                          {l.mL} mL
                        </span>
                        {l.capped && (
                          <span
                            className="ml-1 text-amber-500 font-bold"
                            title="Dose capped at maximum"
                          >
                            ⚠️
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-amber-50 border-t-2 border-amber-300">
                  <td className="px-3 py-2 text-amber-800 font-bold text-xs">
                    MAX DOSE
                  </td>
                  <td className="px-3 py-2 text-right text-amber-800 font-bold text-xs">
                    400 mg / 80 mL
                  </td>
                  <td className="px-3 py-2 text-right text-amber-800 font-bold text-xs">
                    200 mg / 40 mL
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="mt-3 space-y-1.5">
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <span className="text-amber-500 font-bold">⚠️</span>
              Dose capped at maximum — do not exceed regardless of weight
            </p>
            <p className="text-xs text-gray-500">
              Prilocaine: 5 mg/kg · max 400 mg · at 5 mg/mL (0.5%)
            </p>
            <p className="text-xs text-gray-500">
              Lidocaine: 3 mg/kg · max 200 mg · at 5 mg/mL (0.5%)
            </p>
          </div>
        </div>
      </SectionCard>

      {/* Rule of 20 */}
      <SectionCard>
        <SectionHeader icon={Clock} title="Rule of 20" color="amber" />
        <div className="p-4 space-y-3">
          <div className="bg-amber-50 border-2 border-amber-400 rounded-xl p-4">
            <p className="text-amber-900 font-black text-lg text-center leading-tight">
              Do not deflate the tourniquet before{' '}
              <span className="text-3xl block mt-1">20 minutes</span>
              dwell time from LA injection
            </p>
          </div>
          <p className="text-gray-600 text-sm">
            Minimum dwell time allows local anaesthetic to bind to tissue and reduces the
            peak systemic concentration on tourniquet release.
          </p>
        </div>
      </SectionCard>

      {/* Cyclic deflation */}
      <SectionCard>
        <SectionHeader icon={Activity} title="Cyclic Deflation Protocol" color="green" />
        <div className="p-4">
          <p className="text-gray-600 text-sm mb-4">
            When deflating after the minimum dwell time, use cyclic (intermittent) deflation
            to titrate drug release and allow monitoring between each deflation cycle.
          </p>
          <ol className="space-y-3">
            {[
              {
                step: '1',
                text: 'Confirm minimum 20-minute dwell time has elapsed',
              },
              {
                step: '2',
                text: 'Deflate tourniquet for 10 seconds',
              },
              {
                step: '3',
                text: 'Re-inflate for 10 seconds — observe patient for LAST signs',
              },
              {
                step: '4',
                text: 'Repeat deflation/inflation cycle 3–5 times',
              },
              {
                step: '5',
                text: 'Final deflation — maintain observation for minimum 10 minutes post-release',
              },
              {
                step: '6',
                text: 'Document tourniquet times and patient observations in anaesthetic record',
              },
            ].map((item) => (
              <li key={item.step} className="flex items-start gap-3">
                <span className="flex-shrink-0 bg-green-600 text-white font-black text-sm
                                  w-7 h-7 rounded-full flex items-center justify-center mt-0.5">
                  {item.step}
                </span>
                <p className="text-gray-700 text-sm font-medium leading-snug pt-0.5">
                  {item.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </SectionCard>

      <WarningBadge>
        Never deflate the tourniquet in the first 20 minutes after LA injection regardless
        of patient or surgical request.
      </WarningBadge>
    </div>
  );
}

// ─────────────────────────────────────────────
// Tab 2 – LAST Signs
// ─────────────────────────────────────────────

function LASTSignsTab() {
  return (
    <div className="space-y-5">
      {/* Early signs */}
      <SectionCard>
        <SectionHeader icon={AlertTriangle} title="Early Signs — CNS Excitation" color="amber" />
        <div className="p-4">
          <ul className="space-y-2.5">
            {[
              { sign: 'Metallic taste', note: 'Often first reported symptom' },
              { sign: 'Tinnitus', note: 'Ringing or buzzing in ears' },
              { sign: 'Perioral numbness', note: 'Numbness / tingling around mouth' },
              { sign: 'Dizziness / light-headedness', note: 'May progress rapidly' },
              { sign: 'Agitation / confusion', note: 'Behavioural change, restlessness' },
              { sign: 'Visual disturbance', note: 'Blurred vision, diplopia' },
            ].map((item) => (
              <li
                key={item.sign}
                className="flex items-start gap-3 bg-amber-50 rounded-xl p-3 border border-amber-200"
              >
                <span className="text-amber-500 font-black text-lg flex-shrink-0 mt-0.5">
                  ●
                </span>
                <div>
                  <p className="font-bold text-gray-800 text-sm">{item.sign}</p>
                  <p className="text-gray-500 text-xs mt-0.5">{item.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </SectionCard>

      {/* Progressive signs */}
      <SectionCard>
        <SectionHeader icon={AlertTriangle} title="Progressive Signs — CNS Depression & Cardiovascular" color="red" />
        <div className="p-4">
          <ul className="space-y-2.5">
            {[
              {
                sign: 'Slurred speech → drowsiness → LOC',
                note: 'Rapid deterioration possible',
                severity: 'high',
              },
              {
                sign: 'Muscle twitching → generalised seizures',
                note: 'Benzodiazepine first-line. Avoid propofol.',
                severity: 'high',
              },
              {
                sign: 'Bradycardia → hypotension',
                note: 'Cardiovascular depression — early sign of serious toxicity',
                severity: 'high',
              },
              {
                sign: 'Arrhythmias → cardiac arrest',
                note: 'VT / VF. Start ALS. Initiate lipid rescue.',
                severity: 'critical',
              },
            ].map((item) => (
              <li
                key={item.sign}
                className={`flex items-start gap-3 rounded-xl p-3 border ${
                  item.severity === 'critical'
                    ? 'bg-red-100 border-red-400'
                    : 'bg-red-50 border-red-200'
                }`}
              >
                <span
                  className={`font-black text-lg flex-shrink-0 mt-0.5 ${
                    item.severity === 'critical' ? 'text-red-700' : 'text-red-400'
                  }`}
                >
                  ▶
                </span>
                <div>
                  <p
                    className={`font-bold text-sm ${
                      item.severity === 'critical' ? 'text-red-800' : 'text-gray-800'
                    }`}
                  >
                    {item.sign}
                  </p>
                  <p className="text-gray-500 text-xs mt-0.5">{item.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </SectionCard>

      {/* Lipid rescue reference table */}
      <SectionCard>
        <SectionHeader icon={Droplets} title="Lipid Rescue — Reference Doses" color="purple" />
        <div className="p-4">
          <p className="text-xs text-gray-500 font-medium mb-3">
            20% Intralipid. Values are weight-based — confirm with full calculator in LAST protocol.
          </p>
          <div className="overflow-x-auto -mx-1">
            <table className="w-full border-collapse font-mono text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="text-left px-3 py-2.5 font-bold text-gray-700 border-b-2 border-gray-300">
                    Weight
                  </th>
                  <th className="text-right px-3 py-2.5 font-bold text-blue-700 border-b-2 border-gray-300 whitespace-nowrap">
                    Bolus
                    <span className="block text-xs font-normal text-gray-500">1.5 mL/kg</span>
                  </th>
                  <th className="text-right px-3 py-2.5 font-bold text-green-700 border-b-2 border-gray-300 whitespace-nowrap">
                    Infusion
                    <span className="block text-xs font-normal text-gray-500">0.25 mL/kg/min</span>
                  </th>
                  <th className="text-right px-3 py-2.5 font-bold text-purple-700 border-b-2 border-gray-300 whitespace-nowrap">
                    Max Total
                    <span className="block text-xs font-normal text-gray-500">12 mL/kg</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {LIPID_WEIGHTS.map((kg, i) => {
                  const r = calcLipidRow(kg);
                  return (
                    <tr
                      key={kg}
                      className={`${
                        i % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                      } border-b border-gray-100`}
                    >
                      <td className="px-3 py-2.5 font-bold text-gray-800">{kg} kg</td>
                      <td className="px-3 py-2.5 text-right text-blue-700 font-bold">
                        {r.bolus} mL
                      </td>
                      <td className="px-3 py-2.5 text-right text-green-700 font-bold">
                        {r.infusion} mL/min
                        <span className="block text-xs text-green-500">
                          ({r.infusionHr} mL/hr)
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right text-purple-700 font-bold">
                        {r.max} mL
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-3 space-y-2">
            <InfoBadge>
              Maximum 3 boluses total (initial + 2 repeat). Repeat boluses at 5-minute
              intervals if cardiovascular compromise persists.
            </InfoBadge>
            <WarningBadge>
              Do not administer more than the cumulative maximum dose (12 mL/kg total).
            </WarningBadge>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

// ─────────────────────────────────────────────
// Tab 3 – Protocols
// ─────────────────────────────────────────────

function AccordionItem({ title, icon: Icon, color = 'blue', children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const colorMap = {
    blue: 'bg-blue-50 border-blue-200 text-blue-800',
    red: 'bg-red-50 border-red-200 text-red-800',
    green: 'bg-green-50 border-green-200 text-green-800',
    amber: 'bg-amber-50 border-amber-200 text-amber-800',
    purple: 'bg-purple-50 border-purple-200 text-purple-800',
    gray: 'bg-gray-50 border-gray-200 text-gray-800',
  };
  return (
    <div className="rounded-2xl border border-gray-200 overflow-hidden bg-white shadow-sm">
      <button
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center justify-between px-5 py-4 text-left transition-colors
                    hover:bg-gray-50 active:bg-gray-100`}
      >
        <div className="flex items-center gap-3">
          {Icon && <Icon size={20} className="text-gray-500 flex-shrink-0" />}
          <span className="font-bold text-gray-800 text-base">{title}</span>
        </div>
        {open ? (
          <ChevronUp size={20} className="text-gray-400 flex-shrink-0" />
        ) : (
          <ChevronDown size={20} className="text-gray-400 flex-shrink-0" />
        )}
      </button>
      {open && (
        <div className="border-t border-gray-100 p-5 space-y-3">{children}</div>
      )}
    </div>
  );
}

function ProtocolsTab() {
  return (
    <div className="space-y-4">
      {/* ANZCA PS03 */}
      <AccordionItem
        title="ANZCA PS03 — Key Requirements"
        icon={Shield}
        defaultOpen={true}
      >
        <p className="text-xs text-gray-500 font-medium">
          ANZCA Professional Standard PS03: Guidelines for the Management of Major Regional
          Analgesia
        </p>
        <ul className="space-y-2.5">
          {[
            'Intravenous Regional Anaesthesia (IVRA/Bier Block) must be performed or directly supervised by a specialist anaesthetist',
            'A second trained clinician must be present and available throughout the procedure',
            'Resuscitation equipment and lipid emulsion (Intralipid 20%) must be immediately available',
            'Tourniquet must be tested for integrity before application and inflation',
            'LA injection must occur only after tourniquet inflation to at least 100 mmHg above systolic BP',
            'Minimum tourniquet pressure: 250 mmHg upper limb, 350 mmHg lower limb (or >100 mmHg above systolic)',
            'Continuous ECG, pulse oximetry, and non-invasive blood pressure monitoring required throughout',
            'IV access on the contralateral (non-operative) limb must be patent before starting',
            'Documented consent including LAST risk must be obtained prior to procedure',
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="flex-shrink-0 bg-blue-600 text-white font-black text-xs
                                w-5 h-5 rounded-full flex items-center justify-center mt-0.5">
                {i + 1}
              </span>
              <p className="text-gray-700 text-sm font-medium leading-snug">{item}</p>
            </li>
          ))}
        </ul>
      </AccordionItem>

      {/* Tourniquet pressure */}
      <AccordionItem title="Tourniquet Pressure Guidance" icon={Activity}>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 text-center">
            <p className="text-blue-700 font-black text-xs uppercase tracking-wide mb-2">
              Upper Limb
            </p>
            <p className="text-blue-900 text-2xl font-black">250 mmHg</p>
            <p className="text-blue-600 text-xs mt-1">minimum</p>
            <p className="text-blue-500 text-xs mt-0.5">or 100 mmHg above systolic</p>
          </div>
          <div className="bg-purple-50 border-2 border-purple-200 rounded-xl p-4 text-center">
            <p className="text-purple-700 font-black text-xs uppercase tracking-wide mb-2">
              Lower Limb
            </p>
            <p className="text-purple-900 text-2xl font-black">350 mmHg</p>
            <p className="text-purple-600 text-xs mt-1">minimum</p>
            <p className="text-purple-500 text-xs mt-0.5">or 100 mmHg above systolic</p>
          </div>
        </div>
        <ul className="space-y-2 mt-2">
          {[
            'Verify tourniquet function before applying to patient',
            'Check cuff integrity — no visible leaks or cracks',
            'Confirm limb exsanguination (Esmarch bandage) before inflation where possible',
            'Record inflation pressure and time in the anaesthetic record',
            'Reassess tourniquet position and pressure every 30 minutes',
            'Maximum tourniquet time: 90 minutes. Discuss with surgeon if longer required.',
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-gray-400 font-bold flex-shrink-0 mt-0.5">•</span>
              <p className="text-gray-700 text-sm">{item}</p>
            </li>
          ))}
        </ul>
        <WarningBadge>
          Never inflate tourniquet over bony prominences or areas of compromised skin
          integrity without padding.
        </WarningBadge>
      </AccordionItem>

      {/* Double cuff */}
      <AccordionItem title="Double-Cuff Tourniquet Management" icon={ClipboardList}>
        <p className="text-gray-600 text-sm mb-3">
          Double-cuff technique reduces tourniquet pain by inflating the distal cuff over
          anaesthetised skin once LA has taken effect.
        </p>
        <ol className="space-y-3">
          {[
            {
              step: '1',
              text: 'Apply double-cuff to upper limb with proximal cuff positioned above distal cuff',
            },
            {
              step: '2',
              text: 'Exsanguinate limb with Esmarch bandage (distal to proximal)',
            },
            {
              step: '3',
              text: 'Inflate PROXIMAL cuff first — confirm adequate pressure',
            },
            {
              step: '4',
              text: 'Remove Esmarch bandage — inject local anaesthetic slowly via IV cannula in isolated limb',
            },
            {
              step: '5',
              text: 'Await LA effect (~5–10 minutes). Test with pin-prick distally',
            },
            {
              step: '6',
              text: 'When patient reports tourniquet pain — inflate DISTAL cuff to same pressure',
            },
            {
              step: '7',
              text: 'Verify DISTAL cuff pressure is adequate before deflating PROXIMAL cuff',
            },
            {
              step: '8',
              text: 'Deflate PROXIMAL cuff — distal cuff now lies over anaesthetised skin',
            },
            {
              step: '9',
              text: 'Maintain monitoring — document cuff transition time',
            },
          ].map((item) => (
            <li key={item.step} className="flex items-start gap-3">
              <span
                className="flex-shrink-0 bg-green-600 text-white font-black text-sm
                             w-7 h-7 rounded-full flex items-center justify-center mt-0.5"
              >
                {item.step}
              </span>
              <p className="text-gray-700 text-sm font-medium leading-snug pt-0.5">
                {item.text}
              </p>
            </li>
          ))}
        </ol>
        <InfoBadge>
          Never deflate both cuffs simultaneously. Always confirm the new cuff is adequately
          inflated before releasing the other.
        </InfoBadge>
      </AccordionItem>

      {/* Post-deflation monitoring */}
      <AccordionItem title="Post-Deflation Monitoring Timeline" icon={Clock}>
        <p className="text-gray-600 text-sm mb-3">
          Monitoring must continue after tourniquet release as systemic LA levels may peak
          minutes after deflation.
        </p>
        <div className="space-y-2.5">
          {[
            {
              time: '0 min',
              label: 'Tourniquet released',
              detail: 'Begin monitoring. Note any patient symptoms immediately.',
              color: 'bg-blue-50 border-blue-200',
              timeColor: 'text-blue-700',
            },
            {
              time: '1–2 min',
              label: 'Peak LA systemic absorption',
              detail: 'Highest risk window for LAST. Observe closely for CNS signs.',
              color: 'bg-red-100 border-red-300',
              timeColor: 'text-red-700',
            },
            {
              time: '5 min',
              label: 'Continue monitoring',
              detail: 'Assess vital signs, neurological status, ECG if indicated.',
              color: 'bg-amber-50 border-amber-200',
              timeColor: 'text-amber-700',
            },
            {
              time: '10 min',
              label: 'Minimum monitoring period complete',
              detail: 'Confirm patient is asymptomatic before discharge from monitored area.',
              color: 'bg-green-50 border-green-200',
              timeColor: 'text-green-700',
            },
            {
              time: '30 min',
              label: 'PACU / recovery review',
              detail: 'Reassess limb perfusion, sensory return, and patient comfort.',
              color: 'bg-gray-50 border-gray-200',
              timeColor: 'text-gray-600',
            },
          ].map((item, i) => (
            <div
              key={i}
              className={`rounded-xl border-2 p-3.5 flex items-start gap-3 ${item.color}`}
            >
              <div className="flex-shrink-0 text-center min-w-[52px]">
                <p className={`font-black text-sm ${item.timeColor}`}>{item.time}</p>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-800 text-sm">{item.label}</p>
                <p className="text-gray-500 text-xs mt-0.5 leading-snug">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
        <WarningBadge>
          LAST can present up to 30 minutes after tourniquet deflation. All staff must remain
          vigilant throughout the monitoring period.
        </WarningBadge>
      </AccordionItem>

      {/* Emergency contacts */}
      <AccordionItem title="Emergency Contacts" icon={Info} color="gray">
        <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 text-center">
          <p className="text-gray-500 text-sm font-medium leading-relaxed">
            Emergency contact numbers have not been configured.
          </p>
          <p className="text-gray-400 text-sm mt-2 leading-relaxed">
            Configure in Settings — contact your hospital anaesthesia department to obtain
            the correct MET call number, on-call anaesthetist pager, and pharmacy emergency
            line for your institution.
          </p>
          <div className="mt-4 bg-white border border-gray-200 rounded-xl p-3 space-y-2">
            {[
              { label: 'MET / Emergency call', value: 'Not configured' },
              { label: 'On-call anaesthetist', value: 'Not configured' },
              { label: 'Pharmacy emergency line', value: 'Not configured' },
              { label: 'ICU / Intensivist', value: 'Not configured' },
            ].map((item) => (
              <div key={item.label} className="flex justify-between items-center py-1.5 border-b border-gray-100 last:border-0">
                <span className="text-gray-600 text-sm">{item.label}</span>
                <span className="text-gray-400 text-sm font-mono">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
        <InfoBadge>
          Configure emergency contacts in app Settings before beginning any procedure.
        </InfoBadge>
      </AccordionItem>
    </div>
  );
}

// ─────────────────────────────────────────────
// Tab bar
// ─────────────────────────────────────────────

const TABS = [
  { id: 'doses', label: 'Drug Doses', icon: Droplets },
  { id: 'last', label: 'LAST Signs', icon: AlertTriangle },
  { id: 'protocols', label: 'Protocols', icon: ClipboardList },
];

// ─────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────

export default function QuickReference() {
  const { state } = useApp();
  const [activeTab, setActiveTab] = useState('doses');

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="px-4 pt-safe-top pt-4 pb-2">
          <div className="flex items-center gap-3">
            <BookOpen size={24} className="text-blue-600" />
            <div>
              <h1 className="text-xl font-black text-gray-900">Quick Reference</h1>
              <p className="text-gray-500 text-xs font-medium">
                BierBlock Pro — Clinical Reference
              </p>
            </div>
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex border-t border-gray-100 mt-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-bold
                            transition-colors border-b-2 ${
                              active
                                ? 'border-blue-600 text-blue-600 bg-blue-50'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                            }`}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab content */}
      <div className="max-w-2xl mx-auto px-4 pt-5">
        {activeTab === 'doses' && <DrugDosesTab />}
        {activeTab === 'last' && <LASTSignsTab />}
        {activeTab === 'protocols' && <ProtocolsTab />}

        {/* Print note */}
        <div className="mt-6 text-center">
          <p className="text-gray-400 text-xs">
            BierBlock Pro · Clinical reference only · Always consult current ANZCA guidelines
          </p>
        </div>
        <div className="h-6" />
      </div>
    </div>
  );
}
