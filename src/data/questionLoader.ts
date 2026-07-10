import type { Question, QuestionsFile, RawQuestion } from "../types";

const questionFiles = import.meta.glob("../../Moms_Exam/*_questions.json", {
  eager: true,
  import: "default",
}) as Record<string, QuestionsFile>;

export const questionSets = [
  {
    id: "GENPAPERS",
    name: "General Papers",
    fileName: "GENPAPERS_questions.json",
  },
  { id: "PSR", name: "Public Service Rules", fileName: "PSR_questions.json" },
  { id: "FRR", name: "Financial Regulations", fileName: "FRR_questions.json" },
  { id: "EDUCATION", name: "Education", fileName: "EDUCATION_questions.json" },
] as const;

export type QuestionSetId = (typeof questionSets)[number]["id"];

const questionSetById: Record<QuestionSetId, (typeof questionSets)[number]> = {
  EDUCATION: questionSets[3],
  FRR: questionSets[2],
  GENPAPERS: questionSets[0],
  PSR: questionSets[1],
};

const isValidRawQuestion = (value: unknown): value is RawQuestion => {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const q = value as Partial<RawQuestion>;
  return (
    typeof q.qId === "number" &&
    typeof q.text === "string" &&
    typeof q.answer === "string" &&
    typeof q.topic === "string" &&
    typeof q.subject === "string" &&
    typeof q.options === "object" &&
    q.options !== null &&
    typeof q.options.A === "string" &&
    typeof q.options.B === "string" &&
    typeof q.options.C === "string" &&
    typeof q.options.D === "string"
  );
};

export const transformQuestion = (rawQuestion: RawQuestion): Question => ({
  id: String(rawQuestion.qId),
  questionText: rawQuestion.text,
  options: [
    { id: "A", text: rawQuestion.options.A },
    { id: "B", text: rawQuestion.options.B },
    { id: "C", text: rawQuestion.options.C },
    { id: "D", text: rawQuestion.options.D },
  ],
  correctOptionId: rawQuestion.answer,
  topic: rawQuestion.topic,
  subject: rawQuestion.subject,
});

export const loadQuestionsFile = (questionsFile: QuestionsFile): Question[] => {
  if (!Array.isArray(questionsFile.questions)) {
    throw new Error('Invalid questions payload: "questions" must be an array.');
  }

  return questionsFile.questions.map((question, index) => {
    if (!isValidRawQuestion(question)) {
      throw new Error(`Invalid question format at index ${index}.`);
    }
    return transformQuestion(question);
  });
};

export const loadQuestionsBySet = (setId: QuestionSetId): Question[] => {
  const selectedSet = questionSetById[setId];
  const matchedEntry = Object.entries(questionFiles).find(([filePath]) =>
    filePath.endsWith(selectedSet.fileName),
  );

  if (!matchedEntry) {
    throw new Error(`Question file not found for set "${setId}".`);
  }

  return loadQuestionsFile(matchedEntry[1]);
};
