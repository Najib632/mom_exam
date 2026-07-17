import React from "react";
import { useExam } from "../context/ExamContext";
import { getDefaultQuestionLimit } from "../utils/examLimits";
import type { Question } from "../types";
import { ArrowLeft, LogOut, CheckCircle2, XCircle } from "lucide-react";
import QuestionGrid from "./QuestionGrid";

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
};

const QuestionView: React.FC = () => {
  const {
    currentMode,
    setUserAnswer,
    userAnswers,
    timeLeft,
    finishExam,
    questions,
    currentIndex,
    setCurrentIndex,
    questionLimit,
    selectedSetId,
    resetExam,
    returnToDashboard,
  } = useExam();

  const limit = questionLimit > 0 ? questionLimit : getDefaultQuestionLimit(currentMode, questions.length);
  const sessionQuestions: Question[] = questions.slice(0, Math.min(limit, questions.length));
  const question = sessionQuestions[currentIndex];

  const handleOptionClick = (optionId: string) => {
    if (!question) return;
    if (currentMode === "practice" && userAnswers[question.id] === question.correctOptionId) return;
    setUserAnswer(question.id, optionId);
  };

  const goNext = () => {
    if (currentIndex < sessionQuestions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const handleSubmit = () => finishExam();

  const handleQuit = () => {
    const confirmed = window.confirm(
      "Quit this exam? Your answers, timer, and progress will be cleared and cannot be recovered."
    );
    if (confirmed) resetExam();
  };

  const getOptionClasses = (optionId: string) => {
    if (!question) return "";
    const selected = userAnswers[question.id] === optionId;
    if (currentMode === "practice" && userAnswers[question.id]) {
      const isCorrect = optionId === question.correctOptionId;
      return `w-full text-left p-4 rounded-lg border transition-all ${isCorrect ? "border-green-600 bg-green-50" : selected ? "border-red-600 bg-red-50" : "border-gray-300 hover:border-gray-400 bg-white"}`;
    }
    return `w-full text-left p-4 rounded-lg border transition-all ${selected ? "border-blue-600 bg-blue-50 ring-2 ring-blue-200" : "border-gray-300 hover:border-gray-400 bg-white"}`;
  };

  if (!question) {
    return (
      <div className="min-h-screen w-full bg-solarized-base01 p-6 text-center">
        <p>No questions loaded. Please return to the dashboard and select a subject.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-solarized-base01">
      <div className="max-w-3xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <button
            onClick={returnToDashboard}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
            title="Go back to the dashboard, keeping your progress so you can resume later"
          >
            <ArrowLeft className="w-4 h-4" />
            Dashboard
          </button>
          <button
            onClick={handleQuit}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-red-300 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
            title="Quit and clear all progress for this exam"
          >
            <LogOut className="w-4 h-4" />
            Quit Exam
          </button>
        </div>
        <span className="px-3 py-1 bg-gray-200 rounded-full text-sm font-medium uppercase">{currentMode} Mode</span>
        {currentMode === "exam" && <div className="text-red-600 font-mono text-xl font-bold">{formatTime(timeLeft)}</div>}
      </div>

        <p className="text-sm font-medium mb-3">
          Question {currentIndex + 1} of {sessionQuestions.length}
        </p>
      <h2 className="text-2xl font-semibold mb-6">{question.questionText}</h2>

      <div className="space-y-3">
        {question.options.map((option) => {
          const answered = currentMode === "practice" && !!userAnswers[question.id];
          const isCorrectOption = option.id === question.correctOptionId;
          const isSelected = userAnswers[question.id] === option.id;
          return (
            <button
              key={option.id}
              onClick={() => handleOptionClick(option.id)}
              className={`${getOptionClasses(option.id)} disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-between`}
              disabled={currentMode === "practice" && userAnswers[question.id] === question.correctOptionId}
            >
              <span>
                <span className="font-bold mr-3">{option.id}.</span> {option.text}
              </span>
              {answered && isCorrectOption && (
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 ml-2" aria-label="Correct answer" />
              )}
              {answered && isSelected && !isCorrectOption && (
                <XCircle className="w-5 h-5 text-red-600 shrink-0 ml-2" aria-label="Your incorrect choice" />
              )}
            </button>
          );
        })}
      </div>

      {currentMode === "practice" && userAnswers[question.id] && (
        <div className="mt-6 p-4 rounded-lg border">
          <div className={userAnswers[question.id] === question.correctOptionId ? "border-green-600 bg-green-50 border" : "border-red-600 bg-red-50 border"}>
            <p className="font-medium">{userAnswers[question.id] === question.correctOptionId ? "✓ Correct!" : `✗ Wrong! Correct answer is: ${question.correctOptionId}`}</p>
          </div>
        </div>
      )}

      <div className="mt-8 flex justify-between items-center">
        <button onClick={goPrev} className="px-6 py-2 bg-green-600 rounded-lg hover:bg-greed-700 disabled:opacity-50" disabled={currentIndex === 0}>Previous</button>

        {currentMode === "exam" && (
          <button onClick={handleSubmit} className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Final Submit</button>
        )}

        <button onClick={goNext} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50" disabled={currentIndex >= sessionQuestions.length - 1}>Next</button>
      </div>

        <QuestionGrid
          selectedSetId={selectedSetId}
          sessionQuestions={sessionQuestions}
          userAnswers={userAnswers}
          currentIndex={currentIndex}
          setCurrentIndex={setCurrentIndex}
        />
      </div>
    </div>
  );
};

export default QuestionView;
