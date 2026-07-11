// src/context/ExamContext.tsx
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type {
  ExamMode,
  Question,
  UserAnswer,
} from "../types";
import { loadQuestionsBySet, type QuestionSetId } from "../data/questionLoader";
import { EXAM_DURATION_SECONDS, PRACTICE_QUESTION_LIMIT, EXAM_QUESTION_LIMIT } from "../constants";

interface ExamContextType {
  currentMode: ExamMode | null;
  setMode: (mode: ExamMode) => void;
  selectedSetId: QuestionSetId | null;
  setQuestionSetId: (setId: QuestionSetId) => void;
  questions: Question[];
  userAnswers: UserAnswer;
  setUserAnswer: (questionId: string, optionId: string) => void;
  timeLeft: number;
  setTimeLeft: (time: number) => void;
  examFinished: boolean;
  finishExam: () => void;
  resetExam: () => void;
  currentIndex: number;
  setCurrentIndex: (i: number) => void;
  questionLimit: number;
  setQuestionLimit: (n: number) => void;
}

const ExamContext = createContext<ExamContextType | undefined>(undefined);

const LOCAL_STORAGE_KEYS = {
  mode: "exam_mode",
  setId: "exam_set_id",
  answers: "exam_user_answers",
  timeLeft: "exam_time_left",
  finished: "exam_finished",
  currentIndex: "exam_current_index",
  questionLimit: "exam_question_limit",
};

export const ExamProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  // ----- Mode -------------------------------------------------
  const [currentMode, setMode] = useState<ExamMode | null>(null);

  // ----- Question Set -----------------------------------------
  const [selectedSetId, setSelectedSetId] = useState<QuestionSetId | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);

  // ----- Answers ---------------------------------------------
  const [userAnswers, setUserAnswers] = useState<UserAnswer>({});

  // ----- Timer ------------------------------------------------
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION_SECONDS);

  // ----- Exam finished flag ----------------------------------
  const [examFinished, setExamFinished] = useState(false);

  // ----- Current question index & per-mode limit -------------
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [questionLimit, setQuestionLimit] = useState<number>(0);

  // ----- Load persisted state on mount -----------------------
  useEffect(() => {
    const storedMode = localStorage.getItem(LOCAL_STORAGE_KEYS.mode);
    const storedSetId = localStorage.getItem(LOCAL_STORAGE_KEYS.setId) as
      | QuestionSetId
      | null;
    const storedAnswers = localStorage.getItem(LOCAL_STORAGE_KEYS.answers);
    const storedTime = localStorage.getItem(LOCAL_STORAGE_KEYS.timeLeft);
    const storedFinished = localStorage.getItem(LOCAL_STORAGE_KEYS.finished);
    const storedIndex = localStorage.getItem(LOCAL_STORAGE_KEYS.currentIndex);
    const storedLimit = localStorage.getItem(LOCAL_STORAGE_KEYS.questionLimit);

    if (storedMode === "practice" || storedMode === "exam") {
      setMode(storedMode);
    }

    if (storedSetId) {
      setSelectedSetId(storedSetId);
      try {
        const loaded = loadQuestionsBySet(storedSetId);
        setQuestions(loaded);
      } catch (e) {
        console.error(e);
      }
    }

    if (storedIndex) {
      const parsed = parseInt(storedIndex, 10);
      if (!isNaN(parsed)) setCurrentIndex(parsed);
    }

    if (storedLimit) {
      const parsed = parseInt(storedLimit, 10);
      if (!isNaN(parsed)) setQuestionLimit(parsed);
    }

    if (storedAnswers) {
      try {
        setUserAnswers(JSON.parse(storedAnswers));
      } catch {
        // ignore malformed data
      }
    }

    if (storedTime) {
      const parsed = parseInt(storedTime, 10);
      if (!isNaN(parsed)) setTimeLeft(parsed);
    }

    if (storedFinished === "true") {
      setExamFinished(true);
    }
  }, []);

  // persist current index & limit
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.currentIndex, String(currentIndex));
  }, [currentIndex]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.questionLimit, String(questionLimit));
  }, [questionLimit]);

  // ----- Persist changes --------------------------------------
  useEffect(() => {
    if (currentMode) {
      localStorage.setItem(LOCAL_STORAGE_KEYS.mode, currentMode);
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEYS.mode);
    }
  }, [currentMode]);

  useEffect(() => {
    if (selectedSetId) {
      localStorage.setItem(LOCAL_STORAGE_KEYS.setId, selectedSetId);
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEYS.setId);
    }
  }, [selectedSetId]);

  useEffect(() => {
    localStorage.setItem(
      LOCAL_STORAGE_KEYS.answers,
      JSON.stringify(userAnswers)
    );
  }, [userAnswers]);

  useEffect(() => {
    localStorage.setItem(
      LOCAL_STORAGE_KEYS.timeLeft,
      timeLeft.toString()
    );
  }, [timeLeft]);

  useEffect(() => {
    localStorage.setItem(
      LOCAL_STORAGE_KEYS.finished,
      examFinished.toString()
    );
  }, [examFinished]);

  // ----- Helper functions --------------------------------------
  const setUserAnswer = (questionId: string, optionId: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const setQuestionSetId = (setId: QuestionSetId) => {
    setSelectedSetId(setId);
    const loaded = loadQuestionsBySet(setId);
    setQuestions(loaded);
    // Reset any previous answers when changing set
    setUserAnswers({});
    setTimeLeft(EXAM_DURATION_SECONDS);
    setExamFinished(false);
    // reset current question index and set default per-mode limit
    setCurrentIndex(0);
    const defaultLimit = currentMode === "exam" ? EXAM_QUESTION_LIMIT : PRACTICE_QUESTION_LIMIT;
    setQuestionLimit(Math.min(defaultLimit, loaded.length));
  };

  const finishExam = () => {
    setExamFinished(true);
  };

  const resetExam = () => {
    setUserAnswers({});
    setTimeLeft(EXAM_DURATION_SECONDS);
    setMode(null);
    setSelectedSetId(null);
    setQuestions([]);
    setCurrentIndex(0);
    setQuestionLimit(0);
    setExamFinished(false);
    // Clear persisted data
    Object.values(LOCAL_STORAGE_KEYS).forEach((key) =>
      localStorage.removeItem(key)
    );
  };

  return (
    <ExamContext.Provider
      value={{
        currentMode,
        setMode,
        selectedSetId,
        setQuestionSetId,
        questions,
        userAnswers,
        setUserAnswer,
        timeLeft,
        setTimeLeft,
        examFinished,
        finishExam,
        resetExam,
        currentIndex,
        setCurrentIndex,
        questionLimit,
        setQuestionLimit,
      }}
    >
      {children}
    </ExamContext.Provider>
  );
};

export const useExam = () => {
  const context = useContext(ExamContext);
  if (!context) {
    throw new Error("useExam must be used within an ExamProvider");
  }
  return context;
};
