// src/views/QuestionView.tsx
import React, { useEffect, useState } from "react";
import { useExam } from "../context/ExamContext";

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
    setTimeLeft,
    finishExam,
    questions,
  } = useExam();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);

  const question = questions[currentIndex];

  // Auto‑submit when timer reaches zero (exam mode only)
  useEffect(() => {
    if (currentMode === "exam" && timeLeft <= 0) {
      finishExam();
    }
  }, [timeLeft, currentMode, finishExam]);

  // Start timer when entering exam mode
  useEffect(() => {
    if (currentMode === "exam") {
      const interval = setInterval(() => {
        setTimeLeft((prev) => Math.max(prev - 1, 0));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [currentMode, setTimeLeft]);

  const handleOptionClick = (optionId: string) => {
    setUserAnswer(question.id, optionId);
    setShowExplanation(true);
  };

  const goNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setShowExplanation(false);
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setShowExplanation(false);
    }
  };

  const handleSubmit = () => {
    finishExam();
  };

  // Determine styling for each option based on mode and answer state
  const getOptionClasses = (optionId: string) => {
    const selected = userAnswers[question.id] === optionId;
    if (currentMode === "practice" && showExplanation) {
      const isCorrect = optionId === question.correctOptionId;
      return `w-full text-left p-4 rounded-lg border transition-all ${
        isCorrect
          ? "border-green-600 bg-green-50"
          : selected
          ? "border-red-600 bg-red-50"
          : "border-gray-300 hover:border-gray-400 bg-white"
      }`;
    }
    // Exam mode – blind attempt
    return `w-full text-left p-4 rounded-lg border transition-all ${
      selected
        ? "border-blue-600 bg-blue-50 ring-2 ring-blue-200"
        : "border-gray-300 hover:border-gray-400 bg-white"
    }`;
  };

  if (!question) {
    return (
      <div className="p-6 text-center">
        <p>No questions loaded. Please return to the dashboard and select a
        subject.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <span className="px-3 py-1 bg-gray-200 rounded-full text-sm font-medium uppercase">
          {currentMode} Mode
        </span>
        {currentMode === "exam" && (
          <div className="text-red-600 font-mono text-xl font-bold">
            {formatTime(timeLeft)}
          </div>
        )}
      </div>

      <h2 className="text-2xl font-semibold mb-6">{question.questionText}</h2>

      <div className="space-y-3">
        {question.options.map((option) => (
          <button
            key={option.id}
            onClick={() => handleOptionClick(option.id)}
            className={getOptionClasses(option.id)}
          >
            <span className="font-bold mr-3">{option.id}.</span> {option.text}
          </button>
        ))}
      </div>

      {/* Explanation panel – only for practice mode after an answer is chosen */}
      {currentMode === "practice" && showExplanation && (
        <div className="mt-4 p-4 bg-gray-100 rounded-md border-l-4 border-green-600">
          <p className="font-medium">Explanation:</p>
          <p className="mt-2 text-gray-700">{question.explanation}</p>
        </div>
      )}

      <div className="mt-8 flex justify-between items-center">
        <button
          onClick={goPrev}
          className="px-6 py-2 text-gray-600 hover:underline disabled:opacity-50"
          disabled={currentIndex === 0}
        >
          Previous
        </button>

        {currentMode === "exam" && (
          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Final Submit
          </button>
        )}

        <button
          onClick={goNext}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          disabled={currentIndex >= questions.length - 1}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default QuestionView;
