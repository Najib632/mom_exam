import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ExamMode, UserAnswer } from '../types';

interface ExamContextType {
  currentMode: ExamMode | null;
  setMode: (mode: ExamMode) => void;
  userAnswers: UserAnswer;
  setUserAnswer: (questionId: string, optionId: string) => void;
  timeLeft: number;
  setTimeLeft: (time: number) => void;
  resetExam: () => void;
}

const ExamContext = createContext<ExamContextType | undefined>(undefined);

export const ExamProvider = ({ children }: { children: ReactNode }) => {
  const [currentMode, setMode] = useState<ExamMode | null>(null);
  const [userAnswers, setUserAnswers] = useState<UserAnswer>({});
  const [timeLeft, setTimeLeft] = useState(40 * 60); // 40 minutes in seconds

  const setUserAnswer = (questionId: string, optionId: string) => {
    setUserAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const resetExam = () => {
    setUserAnswers({});
    setTimeLeft(40 * 60);
    setMode(null);
  };

  return (
    <ExamContext.Provider 
      value={{ 
        currentMode, 
        setMode, 
        userAnswers, 
        setUserAnswer, 
        timeLeft, 
        setTimeLeft, 
        resetExam 
      }}
    >
      {children}
    </ExamContext.Provider>
  );
};

export const useExam = () => {
  const context = useContext(ExamContext);
  if (!context) {
    throw new Error('useExam must be used within an ExamProvider');
  }
  return context;
};
