// Task Types
export interface Task {
  id: string;
  title: string;
  estimatedPomodoros: number;
  completedPomodoros: number;
  tag: TaskTag;
  completed: boolean;
  createdAt: Date;
}

export interface TaskTag {
  name: string;
  color: string;
  icon?: string;
}
