export type ExamMode = 'practice' | 'exam';

export interface Option {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  questionText: string;
  options: Option[];
  correctOptionId: string;
  explanation: string;
}

export interface UserAnswer {
  [questionId: string]: string; // Maps questionId to selected optionId
}
