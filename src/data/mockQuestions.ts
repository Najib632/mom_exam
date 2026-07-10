import type { Question } from "../types";

export const mockQuestions: Question[] = [
  {
    id: "q1",
    questionText: "What is the primary function of a router?",
    options: [
      { id: "A", text: "Switching" },
      { id: "B", text: "Routing" },
      { id: "C", text: "Firewalling" },
      { id: "D", text: "None of the above" },
    ],
    correctOptionId: "B",
    topic: "Networking",
    subject: "Mock Questions",
  },
  {
    id: "q2",
    questionText: "Which protocol is used for secure web browsing?",
    options: [
      { id: "A", text: "HTTP" },
      { id: "B", text: "FTP" },
      { id: "C", text: "HTTPS" },
      { id: "D", text: "SMTP" },
    ],
    correctOptionId: "C",
    topic: "Web Protocols",
    subject: "Mock Questions",
  },
  {
    id: "q3",
    questionText: "What does DNS stand for?",
    options: [
      { id: "A", text: "Domain Name System" },
      { id: "B", text: "Digital Network Service" },
      { id: "C", text: "Data Node System" },
      { id: "D", text: "Dynamic Name Server" },
    ],
    correctOptionId: "A",
    topic: "Networking",
    subject: "Mock Questions",
  },
];
