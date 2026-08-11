export interface DailyReview {
  id: string; // usually YYYY-MM-DD
  date: string; // YYYY-MM-DD
  completedTasks: string[]; // text summaries or titles
  missedTasks: string[]; // text summaries or titles
  distractionsRating: number; // 1-5 (1 = highly distracted, 5 = fully focused)
  distractionsNotes: string; // what distracted the user
  tomorrowChanges: string; // what will change tomorrow
  score: number; // calculated score (0-100) based on tasks and habits
  createdAt: string;
}

export interface Suggestion {
  id: string;
  type: 'action' | 'schedule' | 'warning' | 'info';
  text: string;
  subtext?: string;
}

export interface DailyAnalysis {
  date: string; // YYYY-MM-DD
  tasksPlannedCount: number;
  tasksCompletedCount: number;
  habitsDoneCount: number;
  habitsTotalCount: number;
  focusMinutes: number;
  peakProductiveTime?: string; // e.g. "6 PM - 9 PM"
  insightsList: string[]; // bullet points of what actually happened
  suggestionsList: Suggestion[]; // actionable suggestions for what to do next
}

export interface DistractionLimit {
  id: string;
  appName: string;
  packageName?: string; // for potential native android hook
  limitMinutes: number;
  usedMinutesToday: number;
  lastUpdated: string;
}
