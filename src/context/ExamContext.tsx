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
  startMode: (mode: ExamMode) => void;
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
  returnToDashboard: () => void;
  currentIndex: number;
  setCurrentIndex: (i: number) => void;
  questionLimit: number;
  setQuestionLimit: (n: number) => void;
}

const ExamContext = createContext<ExamContextType | undefined>(undefined);

const LOCAL_STORAGE_KEYS = {
  setId: "exam_set_id",
  answers: "exam_user_answers",
  examEndTimestamp: "exam_end_timestamp",
  currentIndex: "exam_current_index",
  questionLimit: "exam_question_limit",
};

// Legacy key from the old tick-based timer, kept only so we can migrate
// anyone who has it persisted from before the timestamp-based rewrite.
const LEGACY_TIME_LEFT_KEY = "exam_time_left";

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

  // ----- Timer --------------------------------------------------
  // The countdown is driven off a fixed end timestamp rather than a raw
  // seconds counter that gets decremented in a component's setTimeout.
  // That means the remaining time is always `examEndTimestamp - Date.now()`
  // no matter how long the tab was closed, backgrounded, or the phone was
  // locked — a plain counter would otherwise silently "pause" whenever
  // nothing was around to decrement it.
  const [examEndTimestamp, setExamEndTimestamp] = useState<number | null>(null);
  const [timeLeft, setTimeLeftDisplay] = useState<number>(EXAM_DURATION_SECONDS);

  // ----- Exam finished flag ----------------------------------
  const [examFinished, setExamFinished] = useState(false);

  // ----- Current question index & per-mode limit -------------
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [questionLimit, setQuestionLimit] = useState<number>(0);

  // ----- Load persisted state on mount -----------------------
  useEffect(() => {
    const storedSetId = localStorage.getItem(LOCAL_STORAGE_KEYS.setId) as
      | QuestionSetId
      | null;
    const storedAnswers = localStorage.getItem(LOCAL_STORAGE_KEYS.answers);
    const storedEndTimestamp = localStorage.getItem(LOCAL_STORAGE_KEYS.examEndTimestamp);
    const legacyTimeLeft = localStorage.getItem(LEGACY_TIME_LEFT_KEY);
    const storedIndex = localStorage.getItem(LOCAL_STORAGE_KEYS.currentIndex);
    const storedLimit = localStorage.getItem(LOCAL_STORAGE_KEYS.questionLimit);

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

    if (storedEndTimestamp) {
      const parsed = parseInt(storedEndTimestamp, 10);
      if (!isNaN(parsed)) setExamEndTimestamp(parsed);
    } else if (legacyTimeLeft) {
      const parsedSeconds = parseInt(legacyTimeLeft, 10);
      if (!isNaN(parsedSeconds)) {
        setExamEndTimestamp(Date.now() + parsedSeconds * 1000);
      }
    }
    localStorage.removeItem(LEGACY_TIME_LEFT_KEY);

    localStorage.removeItem("exam_mode");
    localStorage.removeItem("exam_finished");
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
    if (examEndTimestamp !== null) {
      localStorage.setItem(LOCAL_STORAGE_KEYS.examEndTimestamp, String(examEndTimestamp));
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEYS.examEndTimestamp);
    }
  }, [examEndTimestamp]);

  // Recompute the displayed timeLeft once a second from the fixed end
  // timestamp, and auto-finish the exam the moment it elapses — this runs
  // regardless of which view is mounted, so time keeps moving (and the exam
  // still ends on schedule) even if the person navigates to the Dashboard
  // mid-exam rather than staying on the question view.
  useEffect(() => {
    if (examEndTimestamp === null || examFinished || currentMode !== "exam") return;

    const tick = () => {
      const remaining = Math.max(0, Math.round((examEndTimestamp - Date.now()) / 1000));
      setTimeLeftDisplay(remaining);
      if (remaining <= 0) {
        setExamFinished(true);
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [examEndTimestamp, examFinished, currentMode]);

  // ----- Helper functions --------------------------------------
  // Public setter kept for API compatibility: callers still just say how
  // many seconds should be left, and this pins that to a real end
  // timestamp under the hood so it survives refreshes/backgrounding.
  const setTimeLeft = (seconds: number) => {
    setExamEndTimestamp(Date.now() + seconds * 1000);
  };

  const setUserAnswer = (questionId: string, optionId: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const startMode = (mode: ExamMode) => {
    setMode(mode);

    const questionCount = questions.length;
    if (questionCount > 0) {
      const defaultLimit = mode === "exam" ? EXAM_QUESTION_LIMIT : PRACTICE_QUESTION_LIMIT;
      setQuestionLimit(Math.min(defaultLimit, questionCount));
    }

    // Start the clock only the first time exam mode is entered for this
    // set — if it's already running (e.g. the person went to the Dashboard
    // and came back), leave the existing end timestamp alone so they don't
    // get a free extra 40 minutes.
    if (mode === "exam" && examEndTimestamp === null) {
      setTimeLeft(EXAM_DURATION_SECONDS);
    }

    setCurrentIndex(0);
    setExamFinished(false);
  };

  const setQuestionSetId = (setId: QuestionSetId) => {
    setSelectedSetId(setId);
    const loaded = loadQuestionsBySet(setId);
    setQuestions(loaded);
    // Reset any previous answers when changing set
    setUserAnswers({});
    // No exam clock should be running yet — it starts when Exam Mode is
    // actually entered via startMode().
    setExamEndTimestamp(null);
    setTimeLeftDisplay(EXAM_DURATION_SECONDS);
    setExamFinished(false);
    // reset current question index and set default per-mode limit
    setCurrentIndex(0);
    setQuestionLimit(0);
  };

  const finishExam = () => {
    setExamFinished(true);
  };

  // Leaves the exam view and shows the Dashboard, but keeps the current
  // question set, answers, timer, and position intact so the exam can be
  // resumed later (e.g. by picking the same set + mode again).
  const returnToDashboard = () => {
    setMode(null);
  };

  const resetExam = () => {
    setUserAnswers({});
    setExamEndTimestamp(null);
    setTimeLeftDisplay(EXAM_DURATION_SECONDS);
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
        startMode,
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
        returnToDashboard,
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
