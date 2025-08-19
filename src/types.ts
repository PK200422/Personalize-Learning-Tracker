export interface Task {
  id: string;
  text: string;
  completed: boolean;
  weekId: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Week {
  id: string;
  title: string;
  startDate: string; // ISO date string
  completed?: boolean;
  completedAt?: string; // ISO date string
}

export interface LearningPathWeek {
  id: string;
  title: string;
  tasks: string[];
}

export interface LearningPath {
  id: string;
  name: string;
  description: string;
  weeks: LearningPathWeek[];
}
