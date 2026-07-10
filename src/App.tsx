// src/App.tsx
import { ExamProvider, useExam } from "./context/ExamContext";
import Dashboard from "./views/Dashboard";
import QuestionView from "./views/QuestionView";
import ResultsPage from "./views/ResultsPage";

function AppContent() {
  const { currentMode, examFinished } = useExam();

  if (examFinished) {
    return <ResultsPage />;
  }

  if (currentMode) {
    return <QuestionView />;
  }

  return <Dashboard />;
}

function App() {
  return (
    <ExamProvider>
      <div className="min-h-screen bg-white text-gray-900 font-sans">
        <AppContent />
      </div>
    </ExamProvider>
  );
}

export default App;
