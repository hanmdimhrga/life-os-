export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  setupComplete: boolean;
  createdAt: string;
}

export interface UserSettings {
  wakeTime: string; // e.g. "07:00"
  sleepTime: string; // e.g. "22:30"
  mainGoal: string;
  lifeAreas: string[]; // Study, Health, Fitness, Work, Faith, Personal development, Other
  habitsToBuild: string[];
  habitsToStop: string[];
}
