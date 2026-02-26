import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  CheckCircle,
  XCircle,
  ChevronRight,
  RotateCcw,
  Award,
  BookOpen,
  AlertTriangle,
  Info,
  ChevronDown,
  ChevronUp,
  Clock,
  Shield,
} from 'lucide-react';

// ─────────────────────────────────────────────
// QUESTION DATA
// ─────────────────────────────────────────────
const QUESTIONS = [
  {
    id: 1,
    category: 'Pharmacology Safety',
    question:
      'Why is Bupivacaine strictly contraindicated for IVRA (Bier Block)?',
    options: [
      { id: 'a', text: 'It causes skin irritation at the injection site' },
      {
        id: 'b',
        text: 'It has extreme cardiotoxicity that is resistant to resuscitation if the tourniquet fails',
      },
      { id: 'c', text: 'It is too expensive for routine use' },
      { id: 'd', text: "It doesn't provide adequate motor block" },
    ],
    correct: 'b',
    rationale:
      'Bupivacaine has high myocardial binding affinity and slow dissociation from cardiac sodium channels. If released systemically (tourniquet failure), it causes refractory ventricular arrhythmias that are extremely difficult to treat — unlike lidocaine and prilocaine which have more favourable cardiac safety profiles.',
  },
  {
    id: 2,
    category: 'Timing Protocol',
    question: "What is the 'Rule of 20' in IVRA management?",
    options: [
      {
        id: 'a',
        text: 'Check vitals every 20 seconds during the procedure',
      },
      {
        id: 'b',
        text: 'Wait 20 minutes before switching from proximal to distal cuff',
      },
      {
        id: 'c',
        text: 'Do not deflate the tourniquet before 20 minutes of dwell time',
      },
      { id: 'd', text: 'Use only a 20-gauge cannula for injection' },
    ],
    correct: 'c',
    rationale:
      'A minimum 20-minute dwell time allows tissue binding and redistribution of the local anaesthetic. Premature deflation releases a bolus of unbound drug into systemic circulation, risking LAST (Local Anaesthetic Systemic Toxicity).',
  },
  {
    id: 3,
    category: 'Clinical Recognition',
    question:
      "A patient reports a 'metallic taste' and 'ringing in their ears' during an IVRA procedure. What is your first action?",
    options: [
      {
        id: 'a',
        text: 'Give the patient a glass of water and reassure them',
      },
      {
        id: 'b',
        text: 'Stop the procedure, verify cuff integrity and pressure, and prepare for possible LAST event',
      },
      {
        id: 'c',
        text: 'Increase the IV fluid rate on the contralateral arm',
      },
      { id: 'd', text: 'Tell the patient these are normal sensations' },
    ],
    correct: 'b',
    rationale:
      'Metallic taste and tinnitus are the earliest CNS excitation signs of LA systemic toxicity. They indicate the drug may be leaking past the tourniquet. Immediate action: stop injection, check cuff, prepare lipid rescue, and call for help.',
  },
  {
    id: 4,
    category: 'Lipid Rescue',
    question:
      'What is the initial bolus dose of 20% Intralipid for a suspected LAST event?',
    options: [
      { id: 'a', text: '0.5 mL/kg over 1 minute' },
      { id: 'b', text: '1.5 mL/kg over 1 minute' },
      { id: 'c', text: '3 mL/kg over 5 minutes' },
      { id: 'd', text: '20 mL flat dose regardless of weight' },
    ],
    correct: 'b',
    rationale:
      'ANZCA and AAGBI guidelines recommend 1.5 mL/kg of 20% Intralipid as an initial IV bolus over 1 minute, followed by an infusion at 0.25 mL/kg/min. The maximum cumulative dose is 12 mL/kg.',
  },
  {
    id: 5,
    category: 'Drug Safety',
    question:
      'Which drug should be AVOIDED for seizure control during a LAST event?',
    options: [
      { id: 'a', text: 'Midazolam' },
      { id: 'b', text: 'Thiopentone' },
      { id: 'c', text: 'Propofol' },
      { id: 'd', text: 'Diazepam' },
    ],
    correct: 'c',
    rationale:
      'Propofol is lipid-soluble and competes with Intralipid for binding to the local anaesthetic. It may also worsen cardiovascular depression. Benzodiazepines (midazolam) are the first-line treatment for LAST-related seizures.',
  },
  {
    id: 6,
    category: 'Procedure Safety',
    question:
      'Why is cyclic (intermittent) deflation preferred over single continuous deflation of the tourniquet?',
    options: [
      { id: 'a', text: 'It is more comfortable for the patient' },
      { id: 'b', text: 'It prevents nerve damage from the tourniquet' },
      {
        id: 'c',
        text: 'It allows gradual systemic washout of LA, reducing peak plasma concentration',
      },
      {
        id: 'd',
        text: 'It is required by hospital infection control policy',
      },
    ],
    correct: 'c',
    rationale:
      'Cyclic deflation (10s deflation / 60s re-inflation repeated twice) allows small aliquots of LA to enter the systemic circulation gradually, preventing a single large bolus that could trigger life-threatening toxicity.',
  },
];

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────
function formatTimestamp(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-AU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function calculateScore(answers) {
  return QUESTIONS.reduce((acc, q) => {
    return acc + (answers[q.id] === q.correct ? 1 : 0);
  }, 0);
}

function getScoreMeta(score) {
  if (score === 6) {
    return {
      badge: 'VALIDATED',
      badgeIcon: '✓',
      label: 'VALIDATED PROFESSIONAL ✓',
      passText: 'Pass — competency validated for independent practice',
      color: 'green',
      bgClass: 'bg-emerald-100',
      textClass: 'text-emerald-700',
      borderClass: 'border-emerald-300',
    };
  }
  if (score >= 4) {
    return {
      badge: 'REVIEW RECOMMENDED',
      badgeIcon: '!',
      label: 'NEAR PASS — Review recommended',
      passText:
        'Rationale shown for incorrect answers. Retake available immediately.',
      color: 'amber',
      bgClass: 'bg-amber-100',
      textClass: 'text-amber-700',
      borderClass: 'border-amber-300',
    };
  }
  return {
    badge: 'REVIEW REQUIRED',
    badgeIcon: '✗',
    label: 'REQUIRES REVIEW',
    passText: 'Full review mandatory before retake.',
    color: 'red',
    bgClass: 'bg-red-100',
    textClass: 'text-red-700',
    borderClass: 'border-red-300',
  };
}

// ─────────────────────────────────────────────
// SUB-COMPONENTS
// ─────────────────────────────────────────────

// Progress Dots
function ProgressDots({ total, current, answers }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-6">
      {Array.from({ length: total }).map((_, i) => {
        const qId = QUESTIONS[i].id;
        const answered = answers[qId] !== undefined;
        const isCurrent = i === current;
        return (
          <div
            key={i}
            className={`rounded-full transition-all duration-300 ${
              isCurrent
                ? 'w-4 h-4 bg-blue-600 ring-2 ring-blue-200'
                : answered
                ? 'w-3 h-3 bg-blue-400'
                : 'w-3 h-3 bg-slate-200'
            }`}
          />
        );
      })}
    </div>
  );
}

// Category Chip
function CategoryChip({ label }) {
  return (
    <span className="inline-block bg-blue-50 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full mb-3 tracking-wide uppercase">
      {label}
    </span>
  );
}

// Option Button
function OptionButton({ option, status, onSelect, disabled }) {
  // status: 'idle' | 'correct' | 'incorrect' | 'correct-highlight'
  const base =
    'w-full text-left px-5 py-4 rounded-2xl border-2 transition-all duration-200 font-medium text-base leading-snug min-h-[64px] flex items-center gap-3';

  let style = '';
  let iconEl = null;

  if (status === 'correct') {
    style = 'bg-emerald-50 border-emerald-400 text-emerald-800';
    iconEl = <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />;
  } else if (status === 'incorrect') {
    style = 'bg-red-50 border-red-400 text-red-800';
    iconEl = <XCircle className="w-5 h-5 text-red-500 shrink-0" />;
  } else if (status === 'correct-highlight') {
    style = 'bg-emerald-50 border-emerald-400 text-emerald-800';
    iconEl = <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />;
  } else {
    style =
      'bg-white border-slate-200 text-slate-800 hover:border-blue-400 hover:bg-blue-50 active:scale-[0.99]';
  }

  return (
    <button
      onClick={!disabled ? onSelect : undefined}
      disabled={disabled}
      className={`${base} ${style} ${disabled && status === 'idle' ? 'cursor-not-allowed opacity-50' : ''}`}
    >
      {iconEl ? (
        iconEl
      ) : (
        <span className="w-7 h-7 rounded-full border-2 border-current flex items-center justify-center text-sm font-bold shrink-0 text-slate-400">
          {option.id.toUpperCase()}
        </span>
      )}
      <span className="flex-1">{option.text}</span>
    </button>
  );
}

// Rationale Box
function RationaleBox({ text }) {
  return (
    <div className="mt-4 p-4 rounded-2xl bg-blue-50 border border-blue-200 flex gap-3 animate-fadeIn">
      <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
      <div>
        <p className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">
          Rationale
        </p>
        <p className="text-sm text-blue-900 leading-relaxed">{text}</p>
      </div>
    </div>
  );
}

// Review Accordion Item
function ReviewItem({ question, selectedAnswer, index }) {
  const [open, setOpen] = useState(false);
  const isCorrect = selectedAnswer === question.correct;
  const selectedOption = question.options.find((o) => o.id === selectedAnswer);
  const correctOption = question.options.find((o) => o.id === question.correct);

  return (
    <div
      className={`rounded-2xl border-2 overflow-hidden transition-all duration-200 ${
        isCorrect ? 'border-emerald-300 bg-emerald-50' : 'border-red-300 bg-red-50'
      }`}
    >
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-start gap-3 p-4 text-left"
      >
        <div className="shrink-0 mt-0.5">
          {isCorrect ? (
            <CheckCircle className="w-5 h-5 text-emerald-600" />
          ) : (
            <XCircle className="w-5 h-5 text-red-500" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider mb-1 text-slate-500">
            Q{index + 1} · {question.category}
          </p>
          <p
            className={`text-sm font-semibold leading-snug ${
              isCorrect ? 'text-emerald-900' : 'text-red-900'
            }`}
          >
            {question.question}
          </p>
        </div>
        <div className="shrink-0 mt-0.5 text-slate-400">
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-2">
          {!isCorrect && (
            <div className="rounded-xl bg-red-100 border border-red-200 px-3 py-2 flex items-start gap-2">
              <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-red-600 mb-0.5">
                  Your answer
                </p>
                <p className="text-sm text-red-800">{selectedOption?.text}</p>
              </div>
            </div>
          )}
          <div className="rounded-xl bg-emerald-100 border border-emerald-200 px-3 py-2 flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-emerald-700 mb-0.5">
                Correct answer
              </p>
              <p className="text-sm text-emerald-900">{correctOption?.text}</p>
            </div>
          </div>
          <div className="rounded-xl bg-blue-50 border border-blue-200 px-3 py-2 flex items-start gap-2">
            <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-blue-700 mb-0.5">
                Rationale
              </p>
              <p className="text-sm text-blue-900 leading-relaxed">
                {question.rationale}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// SCREENS
// ─────────────────────────────────────────────

function IntroScreen({ quizState, onStart }) {
  const hasCompleted = !!quizState?.completedAt;
  const prevScore = hasCompleted
    ? calculateScore(quizState.answers || {})
    : null;
  const meta = hasCompleted ? getScoreMeta(prevScore) : null;

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      {/* Header Card */}
      <div className="bg-white rounded-2xl shadow-sm p-6 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1
              className="text-2xl font-bold text-slate-900"
              style={{ fontFamily: 'DM Sans, sans-serif' }}
            >
              Competency Assessment
            </h1>
            <p className="text-sm text-slate-500">ANZCA PS03 Aligned</p>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4 grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-slate-900">6</p>
            <p className="text-xs text-slate-500 mt-0.5">Questions</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">4+</p>
            <p className="text-xs text-slate-500 mt-0.5">To Pass</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">~5</p>
            <p className="text-xs text-slate-500 mt-0.5">Minutes</p>
          </div>
        </div>
      </div>

      {/* Topics Card */}
      <div className="bg-white rounded-2xl shadow-sm p-5">
        <p
          className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3"
          style={{ fontFamily: 'DM Sans, sans-serif' }}
        >
          Topics Covered
        </p>
        <ul className="space-y-2">
          {[
            'Pharmacology Safety',
            'Timing Protocol',
            'Clinical Recognition',
            'Lipid Rescue',
            'Drug Safety',
            'Procedure Safety',
          ].map((topic) => (
            <li key={topic} className="flex items-center gap-2 text-sm text-slate-700">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
              {topic}
            </li>
          ))}
        </ul>
      </div>

      {/* Previous Score */}
      {hasCompleted && meta && (
        <div
          className={`rounded-2xl border-2 p-4 ${meta.bgClass} ${meta.borderClass}`}
        >
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-slate-500" />
            <p className="text-xs text-slate-500">
              Last attempt: {formatTimestamp(quizState.completedAt)}
            </p>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <span
              className={`text-3xl font-bold ${meta.textClass}`}
              style={{ fontFamily: 'DM Sans, sans-serif' }}
            >
              {prevScore} / 6
            </span>
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full border ${meta.bgClass} ${meta.textClass} ${meta.borderClass}`}
            >
              {meta.badge} {meta.badgeIcon}
            </span>
          </div>
        </div>
      )}

      {/* Start Button */}
      <button
        onClick={onStart}
        className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-bold text-lg rounded-2xl py-5 shadow-md transition-all duration-150"
        style={{ fontFamily: 'DM Sans, sans-serif' }}
      >
        {hasCompleted ? 'Retake Quiz' : 'Start Quiz'}
      </button>
    </div>
  );
}

function QuestionScreen({
  questionIndex,
  answers,
  selectedAnswer,
  showRationale,
  onSelectAnswer,
  onNext,
}) {
  const question = QUESTIONS[questionIndex];
  const isAnswered = selectedAnswer !== null;
  const isLast = questionIndex === QUESTIONS.length - 1;

  function getOptionStatus(optId) {
    if (!isAnswered) return 'idle';
    if (optId === question.correct && optId === selectedAnswer) return 'correct';
    if (optId === selectedAnswer && selectedAnswer !== question.correct)
      return 'incorrect';
    if (optId === question.correct && selectedAnswer !== question.correct)
      return 'correct-highlight';
    return 'idle';
  }

  return (
    <div className="flex flex-col gap-5 animate-fadeIn">
      {/* Progress */}
      <ProgressDots
        total={QUESTIONS.length}
        current={questionIndex}
        answers={answers}
      />

      {/* Question Counter */}
      <div className="text-center">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
          Question {questionIndex + 1} of {QUESTIONS.length}
        </p>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-2xl shadow-sm p-5">
        <CategoryChip label={question.category} />
        <h2
          className="text-xl font-bold text-slate-900 leading-snug"
          style={{ fontFamily: 'DM Sans, sans-serif' }}
        >
          {question.question}
        </h2>
      </div>

      {/* Options */}
      <div className="flex flex-col gap-3">
        {question.options.map((opt) => {
          const status = getOptionStatus(opt.id);
          return (
            <OptionButton
              key={opt.id}
              option={opt}
              status={status}
              disabled={isAnswered}
              onSelect={() => onSelectAnswer(opt.id)}
            />
          );
        })}
      </div>

      {/* Rationale */}
      {showRationale && <RationaleBox text={question.rationale} />}

      {/* Next Button */}
      {isAnswered && (
        <button
          onClick={onNext}
          className="w-full bg-slate-900 hover:bg-slate-700 active:scale-[0.98] text-white font-bold text-base rounded-2xl py-4 flex items-center justify-center gap-2 transition-all duration-150 mt-1"
          style={{ fontFamily: 'DM Sans, sans-serif' }}
        >
          {isLast ? 'See Results' : 'Next Question'}
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}

function ResultsScreen({ answers, onRetake }) {
  const { dispatch } = useApp();
  const [dispatched, setDispatched] = useState(false);

  const score = calculateScore(answers);
  const meta = getScoreMeta(score);

  useEffect(() => {
    if (!dispatched) {
      dispatch({
        type: 'COMPLETE_QUIZ',
        payload: { score, passed: score >= 4 },
      });
      setDispatched(true);
    }
  }, [dispatch, score, dispatched]);

  return (
    <div className="flex flex-col gap-5 animate-fadeIn">
      {/* Score Hero */}
      <div className={`rounded-2xl p-6 ${meta.bgClass} border-2 ${meta.borderClass} text-center`}>
        <div className="flex justify-center mb-3">
          {score === 6 ? (
            <Award className={`w-12 h-12 ${meta.textClass}`} />
          ) : score >= 4 ? (
            <AlertTriangle className={`w-12 h-12 ${meta.textClass}`} />
          ) : (
            <XCircle className={`w-12 h-12 ${meta.textClass}`} />
          )}
        </div>
        <p
          className={`text-6xl font-bold ${meta.textClass} mb-1`}
          style={{ fontFamily: 'DM Sans, sans-serif' }}
        >
          {score} <span className="text-3xl opacity-60">/ 6</span>
        </p>
        <div
          className={`inline-block mt-3 px-4 py-1.5 rounded-full border-2 ${meta.bgClass} ${meta.textClass} ${meta.borderClass} text-sm font-bold`}
        >
          {meta.label}
        </div>
        <p className={`mt-3 text-sm ${meta.textClass} opacity-80 font-medium leading-snug`}>
          {meta.passText}
        </p>
      </div>

      {/* Review Header */}
      <div>
        <h2
          className="text-lg font-bold text-slate-900 mb-1"
          style={{ fontFamily: 'DM Sans, sans-serif' }}
        >
          Question Review
        </h2>
        <p className="text-sm text-slate-500">
          Tap each question to expand rationale.
        </p>
      </div>

      {/* Review Items */}
      <div className="flex flex-col gap-3">
        {QUESTIONS.map((q, i) => (
          <ReviewItem
            key={q.id}
            question={q}
            selectedAnswer={answers[q.id]}
            index={i}
          />
        ))}
      </div>

      {/* Divider */}
      <div className="border-t border-slate-100" />

      {/* Credential Badge if passed */}
      {score >= 4 && (
        <div className="bg-white rounded-2xl shadow-sm p-4 flex items-center gap-3">
          <Shield className="w-8 h-8 text-emerald-600 shrink-0" />
          <div>
            <p
              className="text-sm font-bold text-slate-900"
              style={{ fontFamily: 'DM Sans, sans-serif' }}
            >
              ANZCA PS03 Competency
            </p>
            <p className="text-xs text-slate-500">
              Score recorded: {score}/6 on {formatTimestamp(new Date().toISOString())}
            </p>
          </div>
        </div>
      )}

      {/* Retake Button */}
      <button
        onClick={onRetake}
        className="w-full border-2 border-slate-300 hover:border-blue-500 hover:bg-blue-50 active:scale-[0.98] text-slate-700 hover:text-blue-700 font-bold text-base rounded-2xl py-4 flex items-center justify-center gap-2 transition-all duration-150"
        style={{ fontFamily: 'DM Sans, sans-serif' }}
      >
        <RotateCcw className="w-5 h-5" />
        Retake Quiz
      </button>

      {/* Bottom spacing */}
      <div className="h-4" />
    </div>
  );
}

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
export default function CompetencyQuiz() {
  const { state, dispatch } = useApp();

  // Local state
  const [phase, setPhase] = useState('intro'); // 'intro' | 'question' | 'results'
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showRationale, setShowRationale] = useState(false);
  const [answers, setAnswers] = useState({});
  const [animationKey, setAnimationKey] = useState(0);

  // Read quiz state from context
  const quizState = state?.quiz || null;

  // ── Handlers ──

  function handleStart() {
    dispatch({ type: 'RESET_QUIZ' });
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowRationale(false);
    setAnswers({});
    setAnimationKey((k) => k + 1);
    setPhase('question');
  }

  function handleSelectAnswer(optionId) {
    if (selectedAnswer !== null) return; // Prevent changing answer

    const question = QUESTIONS[currentQuestion];

    // Update local answers
    setAnswers((prev) => ({ ...prev, [question.id]: optionId }));
    setSelectedAnswer(optionId);
    setShowRationale(true);

    // Dispatch to context
    dispatch({
      type: 'ANSWER_QUIZ',
      payload: { question: question.id, answer: optionId },
    });
  }

  function handleNext() {
    const nextIndex = currentQuestion + 1;
    if (nextIndex >= QUESTIONS.length) {
      setPhase('results');
    } else {
      setAnimationKey((k) => k + 1);
      setCurrentQuestion(nextIndex);
      setSelectedAnswer(null);
      setShowRationale(false);
    }
  }

  function handleRetake() {
    dispatch({ type: 'RESET_QUIZ' });
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowRationale(false);
    setAnswers({});
    setAnimationKey((k) => k + 1);
    setPhase('intro');
  }

  // ── Render ──

  return (
    <div
      className="min-h-screen pb-8"
      style={{ backgroundColor: '#F8FAFC', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
    >
      {/* Sticky Header */}
      <div className="sticky top-0 z-20 bg-white border-b border-slate-100 shadow-sm">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1
              className="text-base font-bold text-slate-900 leading-none"
              style={{ fontFamily: 'DM Sans, sans-serif' }}
            >
              Competency Quiz
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">ANZCA PS03</p>
          </div>
          {phase === 'question' && (
            <div className="ml-auto">
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                {currentQuestion + 1} / {QUESTIONS.length}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-lg mx-auto px-4 pt-6">
        {phase === 'intro' && (
          <IntroScreen quizState={quizState} onStart={handleStart} />
        )}

        {phase === 'question' && (
          <div key={animationKey}>
            <QuestionScreen
              questionIndex={currentQuestion}
              answers={answers}
              selectedAnswer={selectedAnswer}
              showRationale={showRationale}
              onSelectAnswer={handleSelectAnswer}
              onNext={handleNext}
            />
          </div>
        )}

        {phase === 'results' && (
          <ResultsScreen answers={answers} onRetake={handleRetake} />
        )}
      </div>

      {/* Inline CSS for animation */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.28s ease-out both;
        }
      `}</style>
    </div>
  );
}
