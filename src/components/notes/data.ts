import type { Task } from "../../types/types";

export const initialItems: Task[] = [
  {
    id: "today",
    title: "Today Work",
    date: "Sun, 29 Jan 23",
    variant: "checkbox",
    tasks: [
      { id: "dev-phase", title: "Dev Phase", completed: true },
      { id: "design-lp", title: "Design LP", completed: false },
      { id: "exploration", title: "Exploration", completed: false },
    ],
  },
  {
    id: "locked-1",
    title: "Purpose of life",
    description:
      "Hidden private thoughts and personal reflections kept behind biometric lock.",
    date: "Sun, 29 Jan 23",
    variant: "locked",
  },
  {
    id: "purpose",
    title: "Purpose of life",
    description:
      "The most important aspect in the meaning of life or aspect.\n\nThat builds the mean and regard of life.",
    date: "Sun, 29 Jan 23",
    variant: "default",
  },
  {
    id: "todo",
    title: "To-Do List",
    date: "Sun, 29 Jan 23",
    variant: "default",
    tasks: [
      { id: "buy-phones", title: "Buy phones", completed: true },
      { id: "make-dessert", title: "Make dessert", completed: true },
      { id: "morning-run", title: "Morning run", completed: false },
    ],
  },
  {
    id: "inspiration",
    title: "Inspiration",
    description:
      "Feelings that can encourage someone to become even better and better.",
    date: "Sun, 29 Jan 23",
    variant: "default",
  },
];
