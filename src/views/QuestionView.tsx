// src/views/QuestionView.tsx
import React, { useEffect, useState } from "react";
import { useExam } from "../context/ExamContext";
import { PRACTICE_QUESTION_LIMIT, EXAM_QUESTION_LIMIT } from "../constants";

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

  const [showStatus, setShowStatus] = useState(false);

  const [sessionQuestions, setSessionQuestions] = useState([]);

  const [currentIndex, setCurrentIndex] = useState(() => {
    const raw = localStorage.getItem("exam_current_index");
    return raw ? parseInt(raw, 10) : 0;
  });

  useEffect(() => {
    const limit = currentMode === "exam" ? EXAM_QUESTION_LIMIT : PRACTICE_QUESTION_LIMIT;
    const capped = Math.min(limit, questions.length);
    const sliced = questions.slice(0, capped);
    setSessionQuestions(sliced);
    setCurrentIndex((i) => Math.min(i, Math.max(0, sliced.length - 1)));
    localStorage.setItem("exam_question_limit", String(capped));
  }, [questions, currentMode]);

  useEffect(() => {
    localStorage.setItem("exam_current_index", String(currentIndex));
  }, [currentIndex]);

  const question = sessionQuestions[currentIndex];

  // Auto‑submit when timer reaches zero (exam mode only)
  useEffect(() => {
    if (currentMode === "exam" && timeLeft <= 0) {
      finishExam();
    }
  }, [timeLeft, currentMode, finishExam]);

  // Start timer when entering exam mode
  useEffect(() => {
    // Use a timeout that references the latest timeLeft value and
    // updates via a numeric setter to satisfy the setTimeLeft signature.
    if (currentMode === "exam" && timeLeft > 0) {
      const t = setTimeout(() => {
        setTimeLeft(Math.max(timeLeft - 1, 0));
      }, 1000);
      return () => clearTimeout(t);
    }
    return;
  }, [currentMode, timeLeft, setTimeLeft]);

  const handleOptionClick = (optionId: string) => {
    if (
      currentMode === "practice" &&
      userAnswers[question.id] === question.correctOptionId
    )
      return;
    setUserAnswer(question.id, optionId);
    setShowStatus(true);
  };

  const goNext = () => {
    if (currentIndex < sessionQuestions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setShowStatus(false);
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setShowStatus(false);
    }
  };

  const handleSubmit = () => {
    finishExam();
  };

  // Determine styling for each option based on mode and answer state
  const getOptionClasses = (optionId: string) => {
    const selected = userAnswers[question.id] === optionId;
    if (currentMode === "practice" && showStatus) {
      const isCorrect = optionId === question.correctOptionId;
      return `w-full text-left p-4 rounded-lg border transition-all ${isCorrect
        ? "border-green-600 bg-green-50"
        : selected
          ? "border-red-600 bg-red-50"
          : "border-gray-300 hover:border-gray-400 bg-white"
        }`;
    }
    // Exam mode – blind attempt
    return `w-full text-left p-4 rounded-lg border transition-all ${selected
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
            className={`${getOptionClasses(option.id)} disabled:opacity-60 disabled:cursor-not-allowed`}
            disabled={
              currentMode === "practice" &&
              userAnswers[question.id] === question.correctOptionId
            }
          >
            <span className="font-bold mr-3">{option.id}.</span> {option.text}
            <button
              onClick={goNext}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              disabled={currentIndex >= sessionQuestions.length - 1}
            >
              Next
            </button>
            ? "border-green-600 bg-green-50 border"
            : "border-red-600 bg-red-50 border"
          }>
            <p className="font-medium">
              {userAnswers[question.id] === question.correctOptionId
                ? "✓ Correct!"
                : `✗ Wrong! Correct answer is: ${question.correctOptionId}`}
            </p>
          </div>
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
