export type SkillCategory =
  | 'Foundations'
  | 'Machine Learning'
  | 'Deep Learning'
  | 'LLMs & GenAI'
  | 'MLOps';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type CompletionFilter = 'All' | 'To Learn' | 'Learned' | 'Bookmarked';

export type AppView = 'roadmap' | 'plans' | 'queue' | 'progress' | 'guide';

export type ThemeMode = 'light' | 'dark';

export type StudyPace = 'part-time' | 'standard' | 'intensive';

export type PlanTrackPhase =
  | 'LLM Core'
  | 'App Engineering'
  | 'RAG & Retrieval'
  | 'Agents & Protocols'
  | 'Evals & Security'
  | 'Production & Portfolio';

export interface DayMilestone {
  id: string;
  order: number;
  dayRange: string;
  dayCount: number;
  title: string;
  phase: PlanTrackPhase;
  dailyBreakdown: string[];
  deliverable: string;
  linkedSkillId: string;
}

export interface SprintChecklistItem {
  id: string;
  label: string;
  kind: 'learn' | 'build';
}

export interface WeeklySprint {
  id: string;
  weekRange: string;
  title: string;
  goal: string;
  baseHoursPerWeek: number;
  learnItems: SprintChecklistItem[];
  buildItems: SprintChecklistItem[];
  linkedSkillIds: string[];
}

export interface VideoResource {
  id: string;
  title: string;
  instructor: string;
  duration: string;
  sourceType: 'youtube' | 'direct';
  youtubeId?: string;
  url: string;
  summary: string;
}

export interface SkillModule {
  id: string;
  order: number;
  title: string;
  description: string;
  category: SkillCategory;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  prerequisites: string[];
  keyTakeaways: string[];
  videos: VideoResource[];
}

export interface RoadmapPersistedState {
  learnedSkillIds: string[];
  watchedVideoIds: string[];
  personalQueueIds: string[];
  completedDayIds: string[];
  completedSprintItemIds: string[];
  skillNotes: Record<string, string>;
  studyPace: StudyPace;
  dailyGoalMinutes: number;
  studyLogByDate: Record<string, number>;
  activeSkillId: string;
  activeVideoId: string;
}
