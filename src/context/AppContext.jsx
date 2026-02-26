import React, { createContext, useContext, useReducer, useCallback } from 'react'

const initialState = {
  patient: {
    weight: null,
    systolicBP: null,
  },
  calculator: {
    agent: 'prilocaine',
    doseMg: null,
    volumeMl: null,
    isCapped: false,
    weightUsed: null,
  },
  procedure: {
    phase: 'idle', // 'idle' | 'pre-check' | 'active' | 'deflation' | 'monitoring' | 'complete'
    timerStartedAt: null,
    elapsedSeconds: 0,
    proximalInflated: false,
    distalInflated: false,
    deflationStep: 0,
    postDeflationSeconds: 0,
    targetPressureMin: null,
    targetPressureMax: null,
  },
  checklist: {
    contraindications: {},
    equipment: {},
    allClear: false,
  },
  last: {
    active: false,
    actionsCompleted: {},
    lipidBolusCount: 0,
    infusionStarted: false,
    cumulativeLipidMl: 0,
    activatedAt: null,
  },
  quiz: {
    currentQuestion: 0,
    answers: {},
    score: null,
    passed: false,
    completedAt: null,
    showingResult: false,
    reviewing: false,
  },
  nav: {
    activeModule: 'home', // 'home' | 'calculator' | 'checklist' | 'procedure' | 'last' | 'reference' | 'quiz'
  }
}

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_PATIENT_WEIGHT':
      return {
        ...state,
        patient: { ...state.patient, weight: action.payload },
      }
    case 'SET_PATIENT_BP':
      return {
        ...state,
        patient: { ...state.patient, systolicBP: action.payload },
        procedure: {
          ...state.procedure,
          targetPressureMin: action.payload ? action.payload + 50 : null,
          targetPressureMax: action.payload ? action.payload + 100 : null,
        }
      }
    case 'SET_CALCULATOR':
      return {
        ...state,
        calculator: { ...state.calculator, ...action.payload },
      }
    case 'SET_PROCEDURE_PHASE':
      return {
        ...state,
        procedure: { ...state.procedure, phase: action.payload },
      }
    case 'START_PROCEDURE_TIMER':
      return {
        ...state,
        procedure: {
          ...state.procedure,
          phase: 'active',
          timerStartedAt: Date.now(),
          elapsedSeconds: 0,
          proximalInflated: true,
          distalInflated: false,
        },
      }
    case 'UPDATE_ELAPSED':
      return {
        ...state,
        procedure: { ...state.procedure, elapsedSeconds: action.payload },
      }
    case 'UPDATE_POST_DEFLATION':
      return {
        ...state,
        procedure: { ...state.procedure, postDeflationSeconds: action.payload },
      }
    case 'SWITCH_CUFF':
      return {
        ...state,
        procedure: {
          ...state.procedure,
          proximalInflated: !state.procedure.proximalInflated,
          distalInflated: !state.procedure.distalInflated,
        },
      }
    case 'START_DEFLATION':
      return {
        ...state,
        procedure: { ...state.procedure, phase: 'deflation', deflationStep: 1 },
      }
    case 'ADVANCE_DEFLATION_STEP':
      return {
        ...state,
        procedure: { ...state.procedure, deflationStep: state.procedure.deflationStep + 1 },
      }
    case 'START_MONITORING':
      return {
        ...state,
        procedure: {
          ...state.procedure,
          phase: 'monitoring',
          deflationStep: 0,
          postDeflationSeconds: 0,
          proximalInflated: false,
          distalInflated: false,
        },
      }
    case 'COMPLETE_PROCEDURE':
      return {
        ...state,
        procedure: { ...state.procedure, phase: 'complete' },
      }
    case 'RESET_PROCEDURE':
      return {
        ...state,
        procedure: {
          ...initialState.procedure,
        },
      }
    case 'TOGGLE_CONTRAINDICATION':
      return {
        ...state,
        checklist: {
          ...state.checklist,
          contraindications: {
            ...state.checklist.contraindications,
            [action.payload]: !state.checklist.contraindications[action.payload],
          },
        },
      }
    case 'TOGGLE_EQUIPMENT':
      return {
        ...state,
        checklist: {
          ...state.checklist,
          equipment: {
            ...state.checklist.equipment,
            [action.payload]: !state.checklist.equipment[action.payload],
          },
        },
      }
    case 'SET_CHECKLIST_CLEAR':
      return {
        ...state,
        checklist: { ...state.checklist, allClear: action.payload },
      }
    case 'RESET_CHECKLIST':
      return {
        ...state,
        checklist: initialState.checklist,
      }
    case 'ACTIVATE_LAST':
      return {
        ...state,
        last: {
          ...state.last,
          active: true,
          activatedAt: Date.now(),
        },
        nav: { activeModule: 'last' },
      }
    case 'DEACTIVATE_LAST':
      return {
        ...state,
        last: initialState.last,
      }
    case 'TOGGLE_LAST_ACTION':
      return {
        ...state,
        last: {
          ...state.last,
          actionsCompleted: {
            ...state.last.actionsCompleted,
            [action.payload]: !state.last.actionsCompleted[action.payload],
          },
        },
      }
    case 'ADD_LIPID_BOLUS':
      return {
        ...state,
        last: {
          ...state.last,
          lipidBolusCount: state.last.lipidBolusCount + 1,
          cumulativeLipidMl: state.last.cumulativeLipidMl + action.payload,
        },
      }
    case 'START_LIPID_INFUSION':
      return {
        ...state,
        last: { ...state.last, infusionStarted: true },
      }
    case 'ANSWER_QUIZ':
      return {
        ...state,
        quiz: {
          ...state.quiz,
          answers: { ...state.quiz.answers, [action.payload.question]: action.payload.answer },
          currentQuestion: state.quiz.currentQuestion + 1,
        },
      }
    case 'COMPLETE_QUIZ':
      return {
        ...state,
        quiz: {
          ...state.quiz,
          score: action.payload.score,
          passed: action.payload.passed,
          completedAt: Date.now(),
          showingResult: true,
        },
      }
    case 'RESET_QUIZ':
      return {
        ...state,
        quiz: initialState.quiz,
      }
    case 'SET_QUIZ_REVIEWING':
      return {
        ...state,
        quiz: { ...state.quiz, reviewing: action.payload },
      }
    case 'NAVIGATE':
      return {
        ...state,
        nav: { activeModule: action.payload },
      }
    default:
      return state
  }
}

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  const navigate = useCallback((module) => {
    dispatch({ type: 'NAVIGATE', payload: module })
  }, [])

  const activateLAST = useCallback(() => {
    dispatch({ type: 'ACTIVATE_LAST' })
  }, [])

  return (
    <AppContext.Provider value={{ state, dispatch, navigate, activateLAST }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
