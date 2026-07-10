export type ExamMode = "practice" | "exam";

export interface Option {
  id: string;
  text: string;
}

export interface Question {
  id: string; // Converted from qId (number)
  questionText: string; // From "text" field
  options: Option[]; // Converted from options object {A, B, C, D}
  correctOptionId: string; // From "answer" field
  topic: string; // From Moms_Exam JSON
  subject: string; // From Moms_Exam JSON
}

export interface UserAnswer {
  [questionId: string]: string; // Maps questionId to selected optionId
}

// For loading raw Moms_Exam JSON format
export interface RawQuestion {
  qId: number;
  text: string;
  options: Record<string, string>; // {A: "...", B: "...", C: "...", D: "..."}
  answer: string; // "A", "B", "C", or "D"
  topic: string;
  subject: string;
}

export interface QuestionsFile {
  questions: RawQuestion[];
}
