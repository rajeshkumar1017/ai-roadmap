import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  CATEGORY_DESCRIPTIONS,
  DIFFICULTY_LEVELS,
  SKILL_CATEGORIES,
} from '../data/skills';
import {
  DAY_WISE_MILESTONES,
  PACE_OPTIONS,
  WEEKLY_SPRINTS,
} from '../data/studyPlans';
import { SkillCategory, SkillModule, StudyPace } from '../types/roadmap';

interface ProgressTrackerProps {
  skills: SkillModule[];
  learnedSkillIds: string[];
  watchedVideoIds: string[];
  personalQueueCount: number;
  completedDayIds?: string[];
  completedSprintItemIds?: string[];
  studyPace?: StudyPace;
  variant?: 'compact' | 'detailed';
  onSelectCategory?: (category: SkillCategory) => void;
  onOpenPlans?: () => void;
  onResetProgress?: () => void;
}

export function ProgressTracker({
  skills,
  learnedSkillIds,
  watchedVideoIds,
  personalQueueCount,
  completedDayIds = [],
  completedSprintItemIds = [],
  studyPace = 'standard',
  variant = 'compact',
  onSelectCategory,
  onOpenPlans,
  onResetProgress,
}: ProgressTrackerProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const totalSkills = skills.length;
  const learnedCount = learnedSkillIds.length;
  const percentComplete =
    totalSkills > 0 ? Math.round((learnedCount / totalSkills) * 100) : 0;

  const totalVideos = skills.reduce((sum, s) => sum + s.videos.length, 0);
  const completedMinutes = skills
    .filter((s) => learnedSkillIds.includes(s.id))
    .reduce((sum, s) => sum + s.estimatedMinutes, 0);
  const totalMinutes = skills.reduce((sum, s) => sum + s.estimatedMinutes, 0);
  const remainingMinutes = Math.max(0, totalMinutes - completedMinutes);

  const activePace =
    PACE_OPTIONS.find((p) => p.id === studyPace) ?? PACE_OPTIONS[1];
  const remainingDaysAtPace = Math.ceil(
    remainingMinutes / (activePace.hoursPerDay * 60)
  );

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

  if (variant === 'compact') {
    return (
      <section
        aria-label="Learning progress summary"
        className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 sm:px-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Curriculum Progress
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {learnedCount}/{totalSkills}
              </span>{' '}
              skills learned
              <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums">
                {watchedVideoIds.length}/{totalVideos}
              </span>{' '}
              videos watched
              <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums">
                {completedMinutes}/{totalMinutes}
              </span>{' '}
              min completed
              <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums">{personalQueueCount}</span> saved in My Roadmap
            </p>
          </div>

          <div className="flex items-center gap-3 sm:w-56 shrink-0">
            <div
              role="progressbar"
              aria-valuenow={percentComplete}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Overall curriculum completion: ${percentComplete}%`}
              className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            >
              <div
                className="h-full rounded-full bg-sky-600 transition-all duration-200 dark:bg-sky-400"
                style={{ width: `${percentComplete}%` }}
              />
            </div>
            <span className="w-10 text-right font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {percentComplete}%
            </span>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Learning Progress &amp; Analytics
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Progress across video modules, the 12-Week Study Plan, and the 100-Day Path persists in browser localStorage.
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

        {/* 4-column metric grid */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Curriculum Mastery
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {percentComplete}%
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Skills Learned
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {learnedCount} / {totalSkills}
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              12-Week Plan Tasks
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {completedSprintItemIds.length} / {totalWeeklyTasks}
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              100-Day Milestones
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {completedDayIds.length} / {DAY_WISE_MILESTONES.length}
            </p>
          </div>
        </div>
      </section>

      {/* Learning Analytics: Difficulty Distribution & Pace Forecast */}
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
                      {tierDone}/{tierSkills.length} learned · {tierMinutesLeft} min left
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
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Study Time &amp; Pace Forecast
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Video Hours Completed
              </p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {(completedMinutes / 60).toFixed(1)} hrs
              </p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Remaining Video Time
              </p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {(remainingMinutes / 60).toFixed(1)} hrs
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
            At your selected pace of{' '}
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              {activePace.label}
            </strong>
            , remaining core video modules take approximately{' '}
            <strong className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
              {remainingDaysAtPace} {remainingDaysAtPace === 1 ? 'day' : 'days'}
            </strong>{' '}
            to watch (plus hands-on project build time in Study Plans).
          </p>
        </div>
      </section>

      {/* Study Plans Progress Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Study Plan Completion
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

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                12-Week Practical Plan (Learn + Build)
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
                100-Day AI Engineering Path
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
