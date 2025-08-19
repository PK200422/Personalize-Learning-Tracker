export interface LearningPathWeek {
  id: string;
  title: string;
  tasks: string[];
}

export interface LearningPath {
  id: string;
  title: string;
  description: string;
  weeks: LearningPathWeek[];
}
