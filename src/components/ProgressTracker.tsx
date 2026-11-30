import { useState } from 'react';
import {
  BookCheck,
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  RotateCcw,
  Target,
} from 'lucide-react';
import {
  CATEGORY_DESCRIPTIONS,
  DIFFICULTY_LEVELS,
  SKILL_CATEGORIES,
} from '../data/skills';
import {
  DAY_WISE_MILESTONES,
  WEEKLY_SPRINTS,
} from '../data/studyPlans';
import { SkillCategory, SkillModule } from '../types/roadmap';

interface ProgressTrackerProps {
  skills: SkillModule[];
  learnedSkillIds: string[];
  watchedVideoIds: string[];
  personalQueueCount: number;
  completedDayIds?: string[];
  completedSprintItemIds?: string[];
  dailyGoalMinutes?: number;
  studyLogByDate?: Record<string, number>;
  variant?: 'compact' | 'detailed';
  onChangeDailyGoal?: (minutes: number) => void;
  onLogStudyMinutes?: (minutes: number) => void;
  onClearTodayStudyLog?: () => void;
  onToggleLearned?: (skillId: string) => void;
  onOpenSkill?: (skillId: string) => void;
  onSelectCategory?: (category: SkillCategory) => void;
  onOpenPlans?: () => void;
  onOpenDashboard?: () => void;
  onResetProgress?: () => void;
}

const DAILY_GOAL_PRESETS = [
  { label: '30m', minutes: 30 },
  { label: '1h', minutes: 60 },
  { label: '1.5h', minutes: 90 },
  { label: '2h', minutes: 120 },
  { label: '3h', minutes: 180 },
  { label: '4h', minutes: 240 },
];

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDurationMinutes(duration: string): number {
  const parts = duration.split(':').map((n) => Number(n));
  if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
    return Math.max(1, Math.round(parts[0] + parts[1] / 60));
  }
  return 10;
}

function formatDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function ProgressTracker({
  skills,
  learnedSkillIds,
  watchedVideoIds,
  personalQueueCount,
  completedDayIds = [],
  completedSprintItemIds = [],
  dailyGoalMinutes = 120,
  studyLogByDate = {},
  variant = 'compact',
  onChangeDailyGoal,
  onLogStudyMinutes,
  onClearTodayStudyLog,
  onToggleLearned,
  onOpenSkill,
  onSelectCategory,
  onOpenPlans,
  onOpenDashboard,
  onResetProgress,
}: ProgressTrackerProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [customMinutesInput, setCustomMinutesInput] = useState('25');

  const totalSkills = skills.length;
  const learnedCount = learnedSkillIds.length;
  const remainingCourses = Math.max(0, totalSkills - learnedCount);
  const percentComplete =
    totalSkills > 0 ? Math.round((learnedCount / totalSkills) * 100) : 0;

  const totalVideos = skills.reduce((sum, s) => sum + s.videos.length, 0);

  // Sum completed course time (full course minutes if learned, else watched lesson durations capped at course duration)
  const courseMinutesCompleted = skills.reduce((sum, skill) => {
    if (learnedSkillIds.includes(skill.id)) {
      return sum + skill.estimatedMinutes;
    }
    const watchedSkillMins = skill.videos
      .filter((v) => watchedVideoIds.includes(v.id))
      .reduce((vSum, v) => vSum + parseDurationMinutes(v.duration), 0);
    return sum + Math.min(skill.estimatedMinutes, watchedSkillMins);
  }, 0);

  const loggedPracticeMinutes = Object.values(studyLogByDate).reduce(
    (sum, m) => sum + m,
    0
  );
  const totalMinutesSpent = courseMinutesCompleted + loggedPracticeMinutes;

  const todayKey = getTodayDateKey();
  const todayLoggedMinutes = studyLogByDate[todayKey] ?? 0;
  const todayGoalPct = Math.min(
    100,
    Math.round((todayLoggedMinutes / Math.max(15, dailyGoalMinutes)) * 100)
  );

  const totalCourseMinutes = skills.reduce(
    (sum, s) => sum + s.estimatedMinutes,
    0
  );
  const remainingCourseMinutes = Math.max(
    0,
    totalCourseMinutes - courseMinutesCompleted
  );
  const remainingDaysAtGoal =
    remainingCourseMinutes === 0
      ? 0
      : Math.ceil(remainingCourseMinutes / Math.max(15, dailyGoalMinutes));

  const totalWeeklyTasks = WEEKLY_SPRINTS.reduce(
    (sum, s) => sum + s.learnItems.length + s.buildItems.length,
    0
  );
  const dayPlanPct = Math.round(
    (completedDayIds.length / DAY_WISE_MILESTONES.length) * 100
  );
  const weeklyPlanPct = Math.round(
    (completedSprintItemIds.length / totalWeeklyTasks) * 100
  );

  function handleCustomLogSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!onLogStudyMinutes) return;
    const val = Number(customMinutesInput);
    if (Number.isFinite(val) && val > 0) {
      onLogStudyMinutes(Math.min(720, Math.round(val)));
    }
  }

  if (variant === 'compact') {
    return (
      <section
        aria-label="Study dashboard summary"
        className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 sm:px-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Study Dashboard
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Daily goal:{' '}
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {formatDuration(dailyGoalMinutes)}/day
              </span>
              <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              Time spent:{' '}
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {formatDuration(totalMinutesSpent)}
              </span>
              <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              Courses completed:{' '}
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {learnedCount}/{totalSkills}
              </span>
              <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums">{watchedVideoIds.length}/{totalVideos}</span> videos
              <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums">{personalQueueCount}</span> queued
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2.5 sm:w-44">
              <div
                role="progressbar"
                aria-valuenow={percentComplete}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Overall course completion: ${percentComplete}%`}
                className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
              >
                <div
                  className="h-full rounded-full bg-sky-600 transition-all duration-200 dark:bg-sky-400"
                  style={{ width: `${percentComplete}%` }}
                />
              </div>
              <span className="w-9 text-right font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {percentComplete}%
              </span>
            </div>

            {onOpenDashboard && (
              <button
                type="button"
                onClick={onOpenDashboard}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition-colors hover:border-sky-300 hover:bg-sky-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-sky-400 dark:hover:border-sky-700 dark:hover:bg-sky-950/50"
              >
                Open Dashboard
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              My Study Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Set your daily study goal, log study time spent, and track how many courses you have completed.
            </p>
          </div>

          {onResetProgress && (
            <div className="flex items-center gap-2 shrink-0">
              {confirmReset ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-red-600"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Progress</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* 3 Core Dashboard Pillars: Daily Goal, Time Spent Already, Courses Completed */}
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Card 1: Daily Study Goal */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <Target className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  Daily Study Goal
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {Math.round((dailyGoalMinutes * 7) / 60 * 10) / 10} hrs/week
                </span>
              </div>

              <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {formatDuration(dailyGoalMinutes)}
                <span className="ml-1.5 text-sm font-normal text-slate-500 dark:text-slate-400">
                  / day
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Choose how much time you want to spend learning each day.
              </p>
            </div>

            {onChangeDailyGoal && (
              <div className="mt-4 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Daily study goal presets">
                  {DAILY_GOAL_PRESETS.map((preset) => {
                    const active = dailyGoalMinutes === preset.minutes;
                    return (
                      <button
                        key={preset.minutes}
                        type="button"
                        onClick={() => onChangeDailyGoal(preset.minutes)}
                        aria-pressed={active}
                        className={`rounded-lg px-2.5 py-1.5 font-mono text-xs font-medium transition-colors ${
                          active
                            ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                            : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <label htmlFor="daily-goal-slider">Custom daily target</label>
                    <span className="font-mono tabular-nums">{dailyGoalMinutes} min</span>
                  </div>
                  <input
                    id="daily-goal-slider"
                    type="range"
                    min={15}
                    max={360}
                    step={15}
                    value={Math.min(360, dailyGoalMinutes)}
                    onChange={(e) => onChangeDailyGoal(Number(e.target.value))}
                    className="mt-1.5 w-full accent-sky-600 dark:accent-sky-400"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Card 2: Time Spent Already */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <Clock className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  Time Spent Already
                </span>
                {todayLoggedMinutes > 0 && onClearTodayStudyLog && (
                  <button
                    type="button"
                    onClick={onClearTodayStudyLog}
                    className="text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                  >
                    Clear today
                  </button>
                )}
              </div>

              <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {formatDuration(totalMinutesSpent)}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {formatDuration(courseMinutesCompleted)} from courses &amp; videos ·{' '}
                {formatDuration(loggedPracticeMinutes)} logged practice
              </p>

              {/* Today's progress against daily goal */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Logged today
                  </span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {formatDuration(todayLoggedMinutes)} / {formatDuration(dailyGoalMinutes)} ({todayGoalPct}%)
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={todayGoalPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Today's study goal progress"
                  className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${
                      todayGoalPct >= 100
                        ? 'bg-emerald-600 dark:bg-emerald-400'
                        : 'bg-sky-600 dark:bg-sky-400'
                    }`}
                    style={{ width: `${todayGoalPct}%` }}
                  />
                </div>
              </div>
            </div>

            {onLogStudyMinutes && (
              <div className="mt-4 space-y-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-xs text-slate-500 dark:text-slate-400">
                    Log time:
                  </span>
                  {[15, 30, 60].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => onLogStudyMinutes(mins)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Plus className="h-3 w-3 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                      {mins === 60 ? '1h' : `${mins}m`}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleCustomLogSubmit} className="flex items-center gap-2">
                  <label htmlFor="custom-study-minutes" className="sr-only">
                    Custom study minutes to log
                  </label>
                  <input
                    id="custom-study-minutes"
                    type="number"
                    min={1}
                    max={720}
                    value={customMinutesInput}
                    onChange={(e) => setCustomMinutesInput(e.target.value)}
                    className="w-20 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-sky-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <span className="text-xs text-slate-500 dark:text-slate-400">min</span>
                  <button
                    type="submit"
                    className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950"
                  >
                    Add
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Card 3: Courses Completed */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <BookCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  Courses Completed
                </span>
                <span className="font-mono text-xs font-semibold tabular-nums text-sky-700 dark:text-sky-400">
                  {percentComplete}%
                </span>
              </div>

              <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {learnedCount}
                <span className="ml-1.5 text-base font-normal text-slate-500 dark:text-slate-400">
                  / {totalSkills} courses
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {remainingCourses} remaining · {watchedVideoIds.length}/{totalVideos} video lessons watched
              </p>

              <div
                role="progressbar"
                aria-valuenow={percentComplete}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Course completion percentage"
                className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
              >
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-200 dark:bg-emerald-400"
                  style={{ width: `${percentComplete}%` }}
                />
              </div>
            </div>

            <div className="mt-4 border-t border-slate-200 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
              {remainingDaysAtGoal === 0 ? (
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  All {totalSkills} core courses completed!
                </span>
              ) : (
                <>
                  At{' '}
                  <strong className="font-semibold text-slate-900 dark:text-slate-100">
                    {formatDuration(dailyGoalMinutes)}/day
                  </strong>
                  , the remaining{' '}
                  <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatDuration(remainingCourseMinutes)}
                  </strong>{' '}
                  of courses take about{' '}
                  <strong className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                    {remainingDaysAtGoal} {remainingDaysAtGoal === 1 ? 'day' : 'days'}
                  </strong>
                  .
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Course Completion Checklist */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Course Completion Status
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Mark courses complete or open any module to continue watching.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
            {learnedCount} of {totalSkills} completed
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {skills.map((skill) => {
            const isCompleted = learnedSkillIds.includes(skill.id);
            const watchedInCourse = skill.videos.filter((v) =>
              watchedVideoIds.includes(v.id)
            ).length;

            return (
              <div
                key={skill.id}
                className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 transition-colors ${
                  isCompleted
                    ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                    : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  {onToggleLearned ? (
                    <button
                      type="button"
                      onClick={() => onToggleLearned(skill.id)}
                      aria-pressed={isCompleted}
                      aria-label={
                        isCompleted
                          ? `Mark ${skill.title} incomplete`
                          : `Mark ${skill.title} complete`
                      }
                      className={`shrink-0 rounded-md p-0.5 transition-colors ${
                        isCompleted
                          ? 'text-emerald-600 hover:text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-300'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Circle className="h-5 w-5" aria-hidden="true" />
                      )}
                    </button>
                  ) : null}

                  <div className="min-w-0">
                    <p
                      className={`truncate text-sm font-medium ${
                        isCompleted
                          ? 'text-slate-900 dark:text-slate-100'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {String(skill.order).padStart(2, '0')}. {skill.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {skill.category} · {skill.estimatedMinutes}m · {watchedInCourse}/{skill.videos.length} videos
                    </p>
                  </div>
                </div>

                {onOpenSkill && (
                  <button
                    type="button"
                    onClick={() => onOpenSkill(skill.id)}
                    className="shrink-0 text-xs font-medium text-sky-700 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300"
                  >
                    Open
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Difficulty Tier Breakdown & Study Plan Completion */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Completion by Difficulty Tier
          </h2>
          <div className="mt-4 space-y-4">
            {DIFFICULTY_LEVELS.map((level) => {
              const tierSkills = skills.filter((s) => s.difficulty === level);
              const tierDone = tierSkills.filter((s) =>
                learnedSkillIds.includes(s.id)
              ).length;
              const tierPct =
                tierSkills.length > 0
                  ? Math.round((tierDone / tierSkills.length) * 100)
                  : 0;
              const tierMinutesLeft = tierSkills
                .filter((s) => !learnedSkillIds.includes(s.id))
                .reduce((sum, s) => sum + s.estimatedMinutes, 0);

              return (
                <div key={level}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {level}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {tierDone}/{tierSkills.length} completed · {tierMinutesLeft}m left
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        tierPct === 100
                          ? 'bg-emerald-600 dark:bg-emerald-400'
                          : 'bg-sky-600 dark:bg-sky-400'
                      }`}
                      style={{ width: `${tierPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Study Plan Progress
            </h2>
            {onOpenPlans && (
              <button
                type="button"
                onClick={onOpenPlans}
                className="text-xs font-medium text-sky-700 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300"
              >
                Open Study Plans
              </button>
            )}
          </div>

          <div className="mt-4 space-y-4">
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  12-Week Practical Plan ({completedSprintItemIds.length}/{totalWeeklyTasks} tasks)
                </span>
                <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  {weeklyPlanPct}%
                </span>
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-sky-600 transition-all duration-200 dark:bg-sky-400"
                  style={{ width: `${weeklyPlanPct}%` }}
                />
              </div>
            </div>

            <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  100-Day AI Engineering Path ({completedDayIds.length}/{DAY_WISE_MILESTONES.length} blocks)
                </span>
                <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  {dayPlanPct}%
                </span>
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-200 dark:bg-emerald-400"
                  style={{ width: `${dayPlanPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Per-Track Breakdown */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Track Breakdown
        </h2>
        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {SKILL_CATEGORIES.map((category) => {
            const trackSkills = skills.filter((s) => s.category === category);
            const trackLearned = trackSkills.filter((s) =>
              learnedSkillIds.includes(s.id)
            ).length;
            const trackPct =
              trackSkills.length > 0
                ? Math.round((trackLearned / trackSkills.length) * 100)
                : 0;

            return (
              <div
                key={category}
                className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="max-w-xl">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {category}
                    </h3>
                    <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      ({trackLearned}/{trackSkills.length} completed)
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    {CATEGORY_DESCRIPTIONS[category]}
                  </p>
                </div>

                <div className="flex items-center gap-4 sm:w-72 shrink-0">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        trackPct === 100
                          ? 'bg-emerald-600 dark:bg-emerald-400'
                          : 'bg-sky-600 dark:bg-sky-400'
                      }`}
                      style={{ width: `${trackPct}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-xs font-medium tabular-nums text-slate-700 dark:text-slate-300">
                    {trackPct}%
                  </span>
                  {onSelectCategory && (
                    <button
                      type="button"
                      onClick={() => onSelectCategory(category)}
                      className="text-xs font-medium text-sky-700 hover:text-sky-800 whitespace-nowrap dark:text-sky-400 dark:hover:text-sky-300"
                    >
                      Open track
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
