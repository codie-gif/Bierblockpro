import React from 'react'
import { AppProvider, useApp } from './context/AppContext'
import Header from './components/Header'
import BottomNav from './components/BottomNav'
import FloatingSOS from './components/FloatingSOS'
import HomePage from './components/HomePage'
import DoseCalculator from './components/DoseCalculator'
import PreChecklist from './components/PreChecklist'
import ProcedureSimulator from './components/ProcedureSimulator'
import LASTProtocol from './components/LASTProtocol'
import QuickReference from './components/QuickReference'
import CompetencyQuiz from './components/CompetencyQuiz'

function AppContent() {
  const { state } = useApp()
  const { activeModule } = state.nav
  const isLastActive = state.last.active

  const renderModule = () => {
    switch (activeModule) {
      case 'home': return <HomePage />
      case 'calculator': return <DoseCalculator />
      case 'checklist': return <PreChecklist />
      case 'procedure': return <ProcedureSimulator />
      case 'last': return <LASTProtocol />
      case 'reference': return <QuickReference />
      case 'quiz': return <CompetencyQuiz />
      default: return <HomePage />
    }
  }

  if (isLastActive) {
    return (
      <div className="min-h-screen min-h-dvh bg-red-600 flex flex-col">
        <LASTProtocol />
      </div>
    )
  }

  return (
    <div className="min-h-screen min-h-dvh bg-[#F8FAFC] flex flex-col">
      <Header />
      <main className="flex-1 overflow-y-auto scrollbar-hide pb-safe">
        {renderModule()}
      </main>
      <BottomNav />
      <FloatingSOS />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}
