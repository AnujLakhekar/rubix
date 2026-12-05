

export type DateInput = Date | string | number;

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export type TaskVariant = "checkbox" | "default" | "locked";

export interface Task {
  id: string;
  title: string;
  date: string;
  variant: TaskVariant;
  description?: string;
  tasks?: SubTask[];
}

export interface TaskCardProps {
  task: Task;
  onToggleTask?: (groupId: string, subTaskId: string) => void;
  onUnlock?: (groupId: string) => void;
  onMenuClick?: (groupId: string) => void;
}

export interface LockedTaskCardProps {
  task: Task;
  onUnlock?: () => void;
}

export interface TaskWindowTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskWindowProps {
  title: string;
  date: string;
  tasks: TaskWindowTask[];
  variant?: "primary" | "default";
}

export interface SearchNotesProps {
  value: string;
  onChange: (value: string) => void;
}

export interface OnboardingCardProps {
  onContinue?: () => void;
}

export type DockAction = "note" | "draw" | "voice" | "camera";

export interface NotesDockProps {
  onAction?: (action: DockAction) => void;
}
