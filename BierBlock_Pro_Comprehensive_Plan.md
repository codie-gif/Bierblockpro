# BierBlock Pro — Comprehensive Application Plan

**ANZCA Safety Suite & Clinical Competency Platform**
**Version 2.0 — Revised & Expanded**

---

## 1. Executive Summary

BierBlock Pro is a single-page React application for perioperative nursing and anaesthetic teams. It functions as both a classroom training simulator and a bedside cognitive aid for Intravenous Regional Anaesthesia (IVRA / Bier Block). The app is designed to reduce cognitive load during high-pressure procedures, enforce evidence-based safety rails, and serve as a living competency passport aligned to ANZCA PS03 (2024) and ACORN Standards.

> **Clinical Governance Note:** This application is a decision-support tool and does not replace clinical judgment, institutional protocols, or direct supervision by a qualified anaesthetist. All drug doses and protocols should be validated against your hospital's local guidelines before deployment.

---

## 2. Design Direction

### 2.1 Aesthetic Philosophy

Inspired by modern clinical productivity apps — clean card-based layouts, soft pastel accent blocks, bold sans-serif typography, and generous whitespace. The goal is an interface that feels calm and organised under pressure, not cluttered or alarming by default.

### 2.2 Design System

| Token | Value | Usage |
|---|---|---|
| **Primary BG** | `#F8FAFC` (Slate-50) | Main canvas — light, clinical, low eye-strain |
| **Card BG** | `#FFFFFF` | Content cards with subtle `shadow-sm` and `rounded-2xl` |
| **Safe / Go** | `#D1FAE5` bg / `#059669` text (Emerald) | Validated states, safe-to-proceed indicators |
| **Caution / Wait** | `#FEF3C7` bg / `#D97706` text (Amber) | Timer warnings, pre-threshold states |
| **Emergency / LAST** | `#FEE2E2` bg / `#DC2626` text (Red) | Critical alerts, LAST protocol activation |
| **Info / Neutral** | `#DBEAFE` bg / `#2563EB` text (Blue) | Educational content, calculator inputs |
| **Accent Cards** | Soft pastels (`#EDE9FE`, `#FCE7F3`, `#ECFDF5`) | Feature tiles on home dashboard |
| **Typography** | `DM Sans` (headings), `Plus Jakarta Sans` (body) | Bold, rounded, modern medical feel |
| **Icon Set** | Lucide React | Consistent stroke-width, clinical clarity |
| **Corner Radius** | `rounded-2xl` (16px) cards, `rounded-xl` (12px) buttons | Soft, approachable, touch-friendly |
| **Spacing Scale** | Tailwind default, minimum `p-4` on all touch targets | Meets 44×44pt minimum tap target (WCAG) |

### 2.3 Layout Architecture

```
┌─────────────────────────────────┐
│  Status Bar / Header            │
│  "BierBlock Pro" + 🔔 Alerts   │
├─────────────────────────────────┤
│                                 │
│  Greeting / Context Bar         │
│  "Hi [User], How can I help?"   │
│                                 │
├────────┬────────┬───────────────┤
│        │        │               │
│  Dose  │ Proce- │  Checklist    │
│  Calc  │ dure   │               │
│  💊    │  ⏱️    │  ✅           │
│        │        │               │
├────────┼────────┼───────────────┤
│        │        │               │
│  LAST  │ Quiz   │  Reference    │
│  🚨    │  📋    │  📖           │
│        │        │               │
└────────┴────────┴───────────────┘
│  Bottom Nav: Home | Timer | SOS │
└─────────────────────────────────┘
```

Each module is presented as a large pastel-tinted card tile on the home dashboard (2×3 grid), similar to the screenshot reference. Tapping a tile opens a full-screen module view with a back chevron and module title in the header.

### 2.4 Critical UX Principles

- **One-Handed Operation:** All critical actions reachable in the lower 60% of the screen (thumb zone).
- **Progressive Disclosure:** Home → Module → Detail. Never more than two taps to any safety feature.
- **LAST Button Persistent:** A floating red SOS button is visible on every screen. One tap activates the emergency protocol — no confirmation dialogs during a crisis.
- **High-Contrast Emergency Mode:** When LAST is activated, the entire UI inverts to a high-contrast red/white scheme with enlarged text (minimum 18pt) for readability under stress.
- **No Login Required:** Zero-friction access. No authentication barrier between a nurse and a safety tool.

---

## 3. Module Specifications

### 3.1 Pre-Procedure Checklist *(New Module)*

A structured safety screen to be completed before any IVRA procedure begins. Based on ANZCA PS03 and WHO Surgical Safety Checklist principles.

#### 3.1.1 Contraindications Screen

A mandatory pass/fail gate. If any item is checked "Yes," the app displays a hard-stop warning advising the user to consult the anaesthetist before proceeding.

| # | Contraindication | Category |
|---|---|---|
| 1 | Known allergy to local anaesthetic (amide group) | Absolute |
| 2 | Patient refusal / inability to consent | Absolute |
| 3 | Sickle cell disease or trait | Absolute |
| 4 | Severe peripheral vascular disease (e.g., Raynaud's) | Absolute |
| 5 | Uncontrolled hypertension (systolic >180 mmHg) | Absolute |
| 6 | Crush injury or compartment syndrome risk | Absolute |
| 7 | Cellulitis / infection at tourniquet or IV site | Absolute |
| 8 | Severe liver disease (amide LA metabolism) | Relative — flag for anaesthetist |
| 9 | Epilepsy (lowered seizure threshold) | Relative — flag for anaesthetist |
| 10 | Patient weight <25 kg (paediatric — specialist only) | Relative — flag for anaesthetist |
| 11 | Procedure expected to exceed 60 minutes | Relative — flag for anaesthetist |

#### 3.1.2 Equipment Verification Checklist

Interactive toggle list — each item must be individually confirmed before the procedure timer can be initiated.

- [ ] Double-cuff tourniquet tested and functional
- [ ] Tourniquet pressure gauge calibrated
- [ ] Two IV cannulae available (one operative arm, one contralateral for emergency access)
- [ ] Esmarch/Elevation exsanguination bandage available
- [ ] Selected local anaesthetic drawn up and labelled (drug, dose, concentration, date, time, initials)
- [ ] 20% Intralipid immediately available (not locked in a cupboard — physically at bedside)
- [ ] Resuscitation trolley checked and within reach
- [ ] Monitoring attached: ECG, SpO₂, NIBP (cycling q3 min)
- [ ] Suction tested and functional
- [ ] Anaesthetist present or immediately available
- [ ] IV fluids connected on contralateral arm
- [ ] Written consent confirmed

#### 3.1.3 UX Behaviour

- Checklist items are large toggle rows (full card width, min 56px height).
- Completed items slide to a soft green state. Incomplete items remain white.
- A progress bar at the top fills as items are confirmed.
- The "Begin Procedure" button remains disabled and greyed until 100% completion.
- A "Reset Checklist" option clears all toggles (with a confirmation dialog).

---

### 3.2 Dose Calculator

Weight-based maximum dose calculator for safe IVRA drug administration per ANZCA/ACORN standards.

#### 3.2.1 Inputs

| Field | Type | Validation | Notes |
|---|---|---|---|
| Patient Weight | Numeric stepper (kg) | Range: 30–150 kg. Outside range triggers a warning to verify with anaesthetist. | Default blank — forces deliberate entry |
| Agent Selection | Segmented toggle | Two options only | See agents below |

#### 3.2.2 Agent Profiles

| Agent | Concentration | Max Dose (mg/kg) | Hard Cap (mg) | Hard Cap Volume (mL) | Notes |
|---|---|---|---|---|---|
| **Prilocaine 0.5%** | 5 mg/mL | 5 mg/kg | 400 mg | 80 mL | Preferred agent for IVRA — lower cardiotoxicity, rapid onset |
| **Lidocaine 0.5%** | 5 mg/mL | 3 mg/kg | 200 mg | 40 mL | Alternative when prilocaine unavailable |

#### 3.2.3 Calculation Logic

```
calculated_dose = weight_kg × dose_per_kg
final_dose_mg   = min(calculated_dose, hard_cap_mg)
final_volume_mL = final_dose_mg / concentration_mg_per_mL
```

**Example:** 80 kg patient, Prilocaine 0.5%
- Calculated: 80 × 5 = 400 mg → does not exceed cap → **400 mg / 80 mL**

**Example:** 90 kg patient, Prilocaine 0.5%
- Calculated: 90 × 5 = 450 mg → **capped at 400 mg / 80 mL**
- App displays: ⚠️ "Dose capped at maximum 400 mg (ANZCA limit)"

**Example:** 50 kg patient, Lidocaine 0.5%
- Calculated: 50 × 3 = 150 mg → does not exceed cap → **150 mg / 30 mL**

#### 3.2.4 Output Display

A large, unmistakable results card:

```
┌──────────────────────────────────┐
│  MAXIMUM SAFE DOSE               │
│                                  │
│      360 mg                      │  ← Large bold (32pt)
│      72 mL of 0.5% Prilocaine   │  ← Secondary (18pt)
│                                  │
│  Patient: 72 kg                  │
│  Rule: 5 mg/kg, capped at 400mg │
│                                  │
│  ⚠️ DO NOT EXCEED THIS VOLUME   │
└──────────────────────────────────┘
```

#### 3.2.5 Safety Rails

- **Bupivacaine Exclusion:** No option to select Bupivacaine. If a user somehow queries it, a persistent red banner states: *"Bupivacaine is CONTRAINDICATED for IVRA due to extreme cardiotoxicity risk in the event of tourniquet failure. This is an ANZCA absolute contraindication."*
- **Weight Persistence:** Once entered, patient weight auto-populates into the LAST/Lipid Rescue module and the Procedure Simulator header. Changing weight triggers a recalculation cascade with a confirmation toast.
- **Dose Cap Notification:** Whenever the hard cap is applied (i.e., the weight-based calculation exceeds the absolute maximum), a visible amber badge appears on the result card.

---

### 3.3 Procedure Simulator

A real-time safety timer and cuff management interface that enforces the critical timing rules of IVRA.

#### 3.3.1 Tourniquet Dwell Timer ("Rule of 20")

The core safety mechanism. A live-counting timer from the moment of cuff inflation.

| Time Window | Status | Colour | Behaviour |
|---|---|---|---|
| 0:00 – 19:59 | 🟡 UNSAFE TO DEFLATE | Amber | Large countdown to 20:00. Pulsing amber border on timer card. |
| 20:00 – 59:59 | 🟢 SAFE TO DEFLATE | Emerald | Timer continues counting up. Green confirmation banner. |
| 60:00+ | 🟡 EXTENDED — REASSESS | Amber | Flashing prompt: "Tourniquet time >60 min. Risk of ischaemic injury increases. Consult anaesthetist." |
| 90:00+ | 🔴 CRITICAL TIME | Red | Hard warning: "Recommended maximum tourniquet time exceeded. Deflate and reassess." |

**Premature Deflation Lockout:** If the user attempts to deflate before 20:00, a full-screen modal appears:

```
┌─────────────────────────────────┐
│  🔴 CRITICAL SAFETY ALERT       │
│                                  │
│  Tourniquet dwell time: 14:32    │
│  Minimum safe time: 20:00        │
│                                  │
│  Deflating before 20 minutes     │
│  risks systemic LA toxicity      │
│  (L.A.S.T.)                      │
│                                  │
│  [CANCEL — KEEP INFLATED]        │  ← Primary (green, large)
│  [OVERRIDE — ANAESTHETIST        │  ← Secondary (red, smaller)
│   DIRECTED DEFLATION]            │
│                                  │
│  Override will be logged.         │
└─────────────────────────────────┘
```

#### 3.3.2 Double-Cuff Management System

Tracks the state of the proximal (upper) and distal (lower) tourniquet cuffs.

**State Machine:**

```
Phase 1: INITIAL INFLATION
  → Proximal cuff inflated (default state)
  → Distal cuff deflated
  → Timer starts

Phase 2: CUFF SWITCH (optional, after 10:00)
  → Prompt: "Patient reporting tourniquet discomfort?"
  → Action: Inflate distal cuff → Verify pressure → Deflate proximal
  → Visual: Proximal indicator dims, Distal indicator activates green

Phase 3: DEFLATION (after 20:00)
  → Cyclic Deflation Protocol initiated
```

#### 3.3.3 Tourniquet Pressure Guidance *(New)*

Display a persistent info badge:

> **Target Pressure:** 50–100 mmHg above patient's systolic blood pressure.
> Typical range: 200–300 mmHg for upper limb.

The app does not control the tourniquet but provides a reference card:
- If systolic BP is entered (optional field), the app calculates the recommended inflation range.
- Example: Systolic 130 mmHg → Recommended: 180–230 mmHg.

#### 3.3.4 Cyclic Deflation Protocol

When the user initiates deflation (post-20 min), the app guides them through the graduated release protocol to minimise bolus LA washout:

| Step | Action | Timer |
|---|---|---|
| 1 | Deflate cuff completely | 10 seconds countdown |
| 2 | Re-inflate cuff | 60 seconds countdown |
| 3 | Deflate cuff completely | 10 seconds countdown |
| 4 | Re-inflate cuff | 60 seconds countdown |
| 5 | Final deflation — cuff off | — |
| 6 | **Post-deflation monitoring begins** | 30-minute timer |

Each step auto-advances with audio + haptic alerts (vibration). The screen displays only the current step in large text with the active countdown. No distractions.

#### 3.3.5 Post-Deflation Monitoring *(New)*

After final deflation, a 30-minute observation timer starts automatically with prompts:

| Time Post-Deflation | Prompt |
|---|---|
| 0 – 5 min | "HIGH VIGILANCE — Monitor for LA toxicity signs: metallic taste, tinnitus, perioral numbness, dizziness, agitation" |
| 5 – 15 min | "CONTINUED MONITORING — Assess sensation return, check vitals" |
| 15 – 30 min | "OBSERVATION PERIOD — Monitor vitals, assess block regression" |
| 30 min | "Observation complete. Safe for discharge from PACU if criteria met." |

At any point during monitoring, a "LAST Symptoms Detected" button is prominently displayed, which instantly opens the LAST emergency module.

---

### 3.4 Emergency Protocol — L.A.S.T. (Local Anaesthetic Systemic Toxicity)

A persistent, high-visibility emergency interface providing structured cognitive offloading during a LAST event. This module must be accessible in under 1 second from any screen.

#### 3.4.1 Activation

- **Floating SOS Button:** Visible on every screen (bottom-right, red circle, 64px diameter). Single tap activates with no confirmation required.
- **Voice Command (Future):** "Hey BierBlock, LAST protocol" (accessibility enhancement for future versions).
- **Auto-Prompt:** If the user taps "LAST Symptoms Detected" during the post-deflation monitoring phase.

#### 3.4.2 Recognition Panel

Displayed immediately upon activation — bold, scannable format:

**Early Warning Signs (CNS Excitation):**
- Metallic taste
- Tinnitus (ringing in ears)
- Perioral numbness/tingling
- Light-headedness / dizziness
- Agitation / confusion
- Visual disturbance

**Progression Signs (CNS Depression → Cardiovascular):**
- Slurred speech → Drowsiness → Loss of consciousness
- Muscle twitching → Tonic-clonic seizures
- Bradycardia → Hypotension → Arrhythmias → Cardiac arrest

#### 3.4.3 Immediate Actions Checklist

Large, tappable action items. Each can be marked complete. Non-sequential — all should happen simultaneously with team allocation.

| # | Action | Detail |
|---|---|---|
| 1 | **STOP INJECTION** | If still injecting — stop immediately |
| 2 | **RE-INFLATE TOURNIQUET** | If cuff has been deflated — re-inflate immediately to contain LA |
| 3 | **CALL FOR HELP** | MET Call / Anaesthesia emergency. State "Suspected LAST event." |
| 4 | **AIRWAY & OXYGEN** | 100% O₂ via face mask. Prepare for intubation if required. |
| 5 | **IV ACCESS** | Confirm patent IV on contralateral (non-operative) arm |
| 6 | **SEIZURE MANAGEMENT** | Benzodiazepine first-line: Midazolam 0.05–0.1 mg/kg IV. **Avoid propofol** (lipid-soluble — competes with Intralipid binding). Small doses of thiopentone are an alternative. |
| 7 | **INITIATE LIPID RESCUE** | See Lipid Rescue Calculator below |
| 8 | **CPR IF REQUIRED** | Standard ALS. **Avoid vasopressin. Limit adrenaline to ≤1 mcg/kg.** Prolonged resuscitation may be required — LA cardiotoxicity can be refractory. |

#### 3.4.4 Lipid Rescue Calculator

Automatically imports the patient weight from the Dose Calculator (or prompts for weight if not previously entered).

**20% Intralipid Protocol (ANZCA/AAGBI Guidelines):**

| Parameter | Formula | Example (70 kg) |
|---|---|---|
| **Initial Bolus** | 1.5 mL/kg over 1 minute | 105 mL over 1 min |
| **Infusion** | 0.25 mL/kg/min (= 15 mL/kg/hr) | 17.5 mL/min (= 1,050 mL/hr) |
| **Repeat Bolus** | 1.5 mL/kg at 5-min intervals if CV instability persists (max 2 additional boluses) | Up to 2 × 105 mL additional |
| **Rate Increase** | Double infusion to 0.5 mL/kg/min if no response | 35 mL/min |
| **Maximum Cumulative Dose** | 12 mL/kg | 840 mL total |

**Display Format:**

```
┌──────────────────────────────────┐
│  🔴 LIPID RESCUE — 70 kg        │
│                                  │
│  BOLUS NOW:  105 mL              │
│  (1.5 mL/kg over 1 minute)      │
│                                  │
│  THEN INFUSE: 17.5 mL/min       │
│  (0.25 mL/kg/min = 1,050 mL/hr) │
│                                  │
│  MAX TOTAL:   840 mL             │
│  (12 mL/kg cumulative limit)     │
│                                  │
│  [BOLUS GIVEN ✓] [INFUSION ON ✓]│
│  [REPEAT BOLUS — 5 min interval] │
└──────────────────────────────────┘
```

#### 3.4.5 Critical Drug Warnings *(New)*

Displayed as persistent red banners within the LAST module:

- ⛔ **AVOID PROPOFOL** — Lipid-soluble; competes with Intralipid for LA binding. Use midazolam or thiopentone for seizures.
- ⛔ **AVOID VASOPRESSIN** — Not recommended in LA-induced cardiac arrest.
- ⛔ **LIMIT ADRENALINE** — Use ≤1 mcg/kg boluses. Large doses may worsen arrhythmias.
- ⛔ **AVOID CALCIUM CHANNEL BLOCKERS & BETA-BLOCKERS** — May worsen cardiovascular depression.
- ℹ️ **CONSIDER ECMO/BYPASS** — If refractory to treatment, early referral for extracorporeal support.
- ℹ️ **PROLONGED CPR** — LA cardiotoxicity may require >60 min resuscitation. Do not cease prematurely.

---

### 3.5 Quick Reference Card *(New Module)*

A single-screen, non-interactive reference summary. Designed to be screenshot-friendly and printable (A4 PDF export option).

**Contents:**
- IVRA drug table (Prilocaine & Lidocaine — dose/kg, caps, volumes at common weights)
- Quick-reference weight table: pre-calculated doses at 50, 60, 70, 80, 90, 100 kg
- Rule of 20 summary
- Cyclic deflation protocol steps
- LAST recognition signs
- Lipid rescue doses at common weights
- Emergency contact numbers (configurable per hospital)

---

### 3.6 Competency Quiz

An interactive assessment to validate clinical knowledge before independent practice. Designed as a nursing competency passport aligned with perioperative education requirements.

#### 3.6.1 Question Bank

**Q1 — Pharmacology Safety**
> Why is Bupivacaine strictly contraindicated for IVRA (Bier Block)?
- A. It causes skin irritation at the injection site
- **B. It has extreme cardiotoxicity that is resistant to resuscitation if the tourniquet fails** ✅
- C. It is too expensive for routine use
- D. It doesn't provide adequate motor block

*Rationale: Bupivacaine has high myocardial binding affinity and slow dissociation from cardiac sodium channels. If released systemically (tourniquet failure), it causes refractory ventricular arrhythmias that are extremely difficult to treat — unlike lidocaine and prilocaine which have more favourable cardiac safety profiles.*

**Q2 — Timing Protocol**
> What is the 'Rule of 20' in IVRA management?
- A. Check vitals every 20 seconds during the procedure
- B. Wait 20 minutes before switching from proximal to distal cuff
- **C. Do not deflate the tourniquet before 20 minutes of dwell time** ✅
- D. Use only a 20-gauge cannula for injection

*Rationale: A minimum 20-minute dwell time allows tissue binding and redistribution of the local anaesthetic. Premature deflation releases a bolus of unbound drug into systemic circulation, risking LAST.*

**Q3 — Clinical Recognition**
> A patient reports a 'metallic taste' and 'ringing in their ears' during an IVRA procedure. What is your first action?
- A. Give the patient a glass of water and reassure them
- **B. Stop the procedure, verify cuff integrity and pressure, and prepare for possible LAST event** ✅
- C. Increase the IV fluid rate on the contralateral arm
- D. Tell the patient these are normal sensations

*Rationale: Metallic taste and tinnitus are the earliest CNS excitation signs of LA systemic toxicity. They indicate the drug may be leaking past the tourniquet. Immediate action: stop injection, check cuff, prepare lipid rescue, and call for help.*

**Q4 — Lipid Rescue *(New)***
> What is the initial bolus dose of 20% Intralipid for a suspected LAST event?
- A. 0.5 mL/kg over 1 minute
- **B. 1.5 mL/kg over 1 minute** ✅
- C. 3 mL/kg over 5 minutes
- D. 20 mL flat dose regardless of weight

*Rationale: ANZCA and AAGBI guidelines recommend 1.5 mL/kg of 20% Intralipid as an initial IV bolus over 1 minute, followed by an infusion at 0.25 mL/kg/min.*

**Q5 — Drug Safety *(New)***
> Which drug should be AVOIDED for seizure control during a LAST event?
- A. Midazolam
- B. Thiopentone
- **C. Propofol** ✅
- D. Diazepam

*Rationale: Propofol is lipid-soluble and competes with Intralipid for binding to the local anaesthetic. It may also worsen cardiovascular depression. Benzodiazepines (midazolam) are first-line for LAST seizure management.*

**Q6 — Procedure Safety *(New)***
> Why is cyclic (intermittent) deflation preferred over single continuous deflation of the tourniquet?
- A. It is more comfortable for the patient
- B. It prevents nerve damage from the tourniquet
- **C. It allows gradual systemic washout of LA, reducing peak plasma concentration** ✅
- D. It is required by hospital infection control policy

*Rationale: Cyclic deflation (10s deflation / 60s re-inflation) allows small aliquots of LA to enter the systemic circulation gradually, preventing a single large bolus that could trigger toxicity.*

#### 3.6.2 Pass Criteria

- **Pass (Validated Professional):** 6/6 correct → Green badge, timestamp recorded.
- **Near Pass (Review Recommended):** 4–5/6 → Amber badge. Rationale shown for incorrect answers. Retake available immediately.
- **Fail (Review Protocol Required):** ≤3/6 → Red badge. Full rationale review mandatory before retake. Retake available after reviewing all explanations.

#### 3.6.3 UX Behaviour

- One question per screen, large text, large tap targets for options.
- Immediate feedback after each answer (correct/incorrect + brief rationale).
- Progress dots at top of screen.
- Results screen shows score, badge, and a "Review All Rationales" expandable section.
- Badge and completion date persist locally on the device.

---

## 4. Technical Architecture

### 4.1 Stack

| Layer | Technology | Rationale |
|---|---|---|
| Framework | React 18 (functional components + hooks) | Industry standard, excellent ecosystem |
| Styling | Tailwind CSS | Utility-first, rapid prototyping, consistent design tokens |
| Icons | Lucide React | Clean, consistent, MIT-licensed |
| State | React Context + useReducer | Lightweight, no external dependency. Patient weight shared across modules. |
| Timer Engine | `useRef` + `requestAnimationFrame` | Accurate timers that don't drift. Not `setInterval`. |
| Audio/Haptic | Web Audio API + Navigator.vibrate() | Alerts for cyclic deflation steps, timer milestones |
| Persistence | In-memory React state (no localStorage for clinical safety — prevents stale data between patients) | Each session is fresh. No risk of previous patient data leaking. |
| Deployment | Single HTML file / PWA | Installable on hospital iPads. Offline-capable. |
| Export | html2canvas + jsPDF (for reference card) | PDF export for printing |

### 4.2 Shared State Model

```javascript
const AppState = {
  patient: {
    weight: null,           // number | null (kg)
    systolicBP: null,       // number | null (mmHg) — optional
  },
  calculator: {
    agent: 'prilocaine',    // 'prilocaine' | 'lidocaine'
    doseMg: null,
    volumeMl: null,
    isCapped: false,
  },
  procedure: {
    phase: 'idle',          // 'idle' | 'pre-check' | 'active' | 'deflation' | 'monitoring' | 'complete'
    timerStarted: null,     // timestamp
    elapsedSeconds: 0,
    proximalInflated: true,
    distalInflated: false,
    deflationStep: 0,       // 0–5
    postDeflationSeconds: 0,
  },
  checklist: {
    contraindications: {},  // { [id]: boolean }
    equipment: {},          // { [id]: boolean }
    allClear: false,
  },
  last: {
    active: false,
    lipidBolusGiven: 0,     // count of boluses
    infusionStarted: false,
    cumulativeLipidMl: 0,
  },
  quiz: {
    answers: {},
    score: null,
    passed: false,
    completedAt: null,
  }
};
```

### 4.3 Component Tree

```
<App>
  <AppProvider>          ← Context provider for shared state
    <Header />           ← App title, notification bell, patient weight badge
    <Router>
      <HomePage />       ← Dashboard grid of module cards
      <DoseCalculator />
      <PreChecklist />
        <ContraindicationsScreen />
        <EquipmentScreen />
      <ProcedureSimulator />
        <DwellTimer />
        <CuffManager />
        <CyclicDeflation />
        <PostDeflationMonitor />
      <LASTProtocol />
        <RecognitionPanel />
        <ActionsChecklist />
        <LipidCalculator />
        <DrugWarnings />
      <QuickReference />
      <CompetencyQuiz />
        <QuestionCard />
        <ResultsBadge />
    </Router>
    <FloatingSOSButton /> ← Always visible, opens LASTProtocol
    <BottomNav />         ← Home | Timer | SOS
  </AppProvider>
</App>
```

---

## 5. Accessibility & Compliance

| Requirement | Implementation |
|---|---|
| WCAG 2.1 AA | Minimum 4.5:1 contrast ratio on all text. All interactive elements have focus states. |
| Touch Targets | Minimum 44×44 CSS pixels on all buttons and toggles. |
| Screen Reader | All icons have `aria-label`. Timer announces milestones via `aria-live="assertive"`. |
| Color Independence | All status indicators use icon + text label in addition to colour (not colour alone). |
| Offline Capable | Service worker caches all assets. App functions fully without network. |
| No PHI Storage | No patient-identifiable data is stored. Weight is session-only and cleared on app close. |
| Print Friendly | Quick Reference module has a print-optimised CSS media query. |

---

## 6. Clinical References

1. ANZCA PS03 (2024) — Guidelines for the Management of Major Regional Analgesia.
2. AAGBI Safety Guideline — Management of Severe Local Anaesthetic Toxicity (2010, updated 2021).
3. ACORN Standards for Perioperative Nursing in Australia (2024).
4. Neal JM, et al. "ASRA Practice Advisory on Local Anesthetic Systemic Toxicity." *Regional Anesthesia & Pain Medicine.* 2020;45(2):138–149.
5. Weinberg GL. "Lipid Emulsion Infusion: Resuscitation for Local Anesthetic and Other Drug Overdose." *Anesthesiology.* 2012;117(1):180–187.
6. WHO Surgical Safety Checklist (2009) — adapted principles for procedural checklists.

---

## 7. Roadmap

### Phase 1 — MVP (Current Scope)
- Dose Calculator
- Procedure Timer with Rule of 20 enforcement
- LAST Emergency Protocol with Lipid Rescue
- Competency Quiz (6 questions)
- Pre-Procedure Checklist

### Phase 2 — Enhanced
- Quick Reference Card with PDF export
- Configurable hospital emergency contact numbers
- Multi-language support (te reo Māori prioritised for NZ)
- Procedure logging (anonymous, non-PHI) for audit compliance
- Dark mode toggle (for theatre environments)

### Phase 3 — Platform
- QR code sharing of Quick Reference cards
- Admin portal for quiz question bank management
- Integration with hospital LMS for competency tracking
- Apple Watch companion for haptic timer alerts

---

*Document prepared for BierBlock Pro development. All clinical content to be validated by a qualified anaesthetist and hospital clinical governance committee before deployment.*
