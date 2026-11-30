import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  Cloud,
  Code2,
  Cpu,
  Database,
  Download,
  FileSearch,
  Gauge,
  Hammer,
  Hash,
  History,
  Layers,
  MessageSquare,
  PlayCircle,
  Plug,
  Server,
  ShieldCheck,
  Sliders,
  Target,
  UserCheck,
  Wrench,
  Briefcase,
  Activity,
  ClipboardCheck,
  Braces,
} from 'lucide-react';
import { AI_SKILLS } from '../data/skills';
import {
  DAY_WISE_MILESTONES,
  PACE_OPTIONS,
  WEEKLY_SPRINTS,
} from '../data/studyPlans';
import {
  DayMilestone,
  PlanTrackPhase,
  StudyPace,
} from '../types/roadmap';

interface StudyPlansProps {
  completedDayIds: string[];
  completedSprintItemIds: string[];
  studyPace: StudyPace;
  onToggleDayMilestone: (dayId: string) => void;
  onToggleSprintItem: (itemId: string) => void;
  onChangePace: (pace: StudyPace) => void;
  onWatchSkill: (skillId: string) => void;
}

type PlanMode = 'weekly' | 'daily';

const PHASE_STYLES: Record<
  PlanTrackPhase,
  {
    headerBg: string;
    border: string;
    iconText: string;
    labelText: string;
  }
> = {
  'LLM Core': {
    headerBg: 'bg-sky-600 dark:bg-sky-500',
    border: 'border-sky-200 dark:border-sky-800/70',
    iconText: 'text-sky-700 dark:text-sky-400',
    labelText: 'text-sky-700 dark:text-sky-400',
  },
  'App Engineering': {
    headerBg: 'bg-indigo-600 dark:bg-indigo-500',
    border: 'border-indigo-200 dark:border-indigo-800/70',
    iconText: 'text-indigo-700 dark:text-indigo-400',
    labelText: 'text-indigo-700 dark:text-indigo-400',
  },
  'RAG & Retrieval': {
    headerBg: 'bg-emerald-600 dark:bg-emerald-500',
    border: 'border-emerald-200 dark:border-emerald-800/70',
    iconText: 'text-emerald-700 dark:text-emerald-400',
    labelText: 'text-emerald-700 dark:text-emerald-400',
  },
  'Agents & Protocols': {
    headerBg: 'bg-orange-600 dark:bg-orange-500',
    border: 'border-orange-200 dark:border-orange-800/70',
    iconText: 'text-orange-700 dark:text-orange-400',
    labelText: 'text-orange-700 dark:text-orange-400',
  },
  'Evals & Security': {
    headerBg: 'bg-rose-600 dark:bg-rose-500',
    border: 'border-rose-200 dark:border-rose-800/70',
    iconText: 'text-rose-700 dark:text-rose-400',
    labelText: 'text-rose-700 dark:text-rose-400',
  },
  'Production & Portfolio': {
    headerBg: 'bg-amber-700 dark:bg-amber-600',
    border: 'border-amber-200 dark:border-amber-800/70',
    iconText: 'text-amber-700 dark:text-amber-400',
    labelText: 'text-amber-700 dark:text-amber-400',
  },
};

function getMilestoneIcon(id: string) {
  const map: Record<string, typeof Code2> = {
    'day-1-5': Code2,
    'day-6-9': Cpu,
    'day-10-12': Hash,
    'day-13-15': MessageSquare,
    'day-16-18': Braces,
    'day-19-21': Wrench,
    'day-22-24': Gauge,
    'day-25-28': Layers,
    'day-29-31': History,
    'day-32-37': Server,
    'day-38-41': FileSearch,
    'day-42-44': Database,
    'day-45-48': Sliders,
    'day-49-52': BookOpen,
    'day-53-55': Target,
    'day-56-60': Bot,
    'day-61-64': UserCheck,
    'day-65-68': Plug,
    'day-69-73': ClipboardCheck,
    'day-74-76': Activity,
    'day-77-81': ShieldCheck,
    'day-82-86': Cloud,
    'day-87-92': Sliders,
    'day-93-100': Briefcase,
  };
  return map[id] ?? Calendar;
}

const PHASES: (PlanTrackPhase | 'All')[] = [
  'All',
  'LLM Core',
  'App Engineering',
  'RAG & Retrieval',
  'Agents & Protocols',
  'Evals & Security',
  'Production & Portfolio',
];

export function StudyPlans({
  completedDayIds,
  completedSprintItemIds,
  studyPace,
  onToggleDayMilestone,
  onToggleSprintItem,
  onChangePace,
  onWatchSkill,
}: StudyPlansProps) {
  const [planMode, setPlanMode] = useState<PlanMode>('weekly');
  const [selectedPhase, setSelectedPhase] = useState<PlanTrackPhase | 'All'>('All');
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>(
    DAY_WISE_MILESTONES[0].id
  );

  const activePace =
    PACE_OPTIONS.find((p) => p.id === studyPace) ?? PACE_OPTIONS[1];

  const paceMultiplier = 2 / activePace.hoursPerDay;
  const totalEstimatedDays = Math.round(100 * paceMultiplier);
  const totalEstimatedWeeks = Math.max(6, Math.round(12 * paceMultiplier));

  const totalWeeklyCheckpoints = WEEKLY_SPRINTS.reduce(
    (sum, s) => sum + s.learnItems.length + s.buildItems.length,
    0
  );
  const completedWeeklyCount = completedSprintItemIds.length;
  const weeklyPct = Math.round(
    (completedWeeklyCount / totalWeeklyCheckpoints) * 100
  );

  const dayPct = Math.round(
    (completedDayIds.length / DAY_WISE_MILESTONES.length) * 100
  );

  const filteredMilestones = useMemo(() => {
    if (selectedPhase === 'All') return DAY_WISE_MILESTONES;
    return DAY_WISE_MILESTONES.filter((m) => m.phase === selectedPhase);
  }, [selectedPhase]);

  // Chunk into rows of 4 for clean serpentine layout when showing All phases
  const milestoneRows = useMemo(() => {
    const rows: DayMilestone[][] = [];
    for (let i = 0; i < filteredMilestones.length; i += 4) {
      rows.push(filteredMilestones.slice(i, i + 4));
    }
    return rows;
  }, [filteredMilestones]);

  const activeMilestone =
    DAY_WISE_MILESTONES.find((m) => m.id === selectedMilestoneId) ??
    DAY_WISE_MILESTONES[0];

  const linkedSkillForMilestone = AI_SKILLS.find(
    (s) => s.id === activeMilestone.linkedSkillId
  );

  function handleDownloadMarkdown() {
    const lines: string[] = [
      `# AI Engineering Study Plan (${planMode === 'weekly' ? '12-Week Learn & Build' : '100-Day Path'})`,
      `Pace: ${activePace.label} · ${activePace.description}`,
      '',
    ];

    if (planMode === 'weekly') {
      WEEKLY_SPRINTS.forEach((sprint, idx) => {
        const wStart = Math.round(idx * 2 * paceMultiplier) + 1;
        const wEnd = Math.max(wStart + 1, Math.round((idx * 2 + 2) * paceMultiplier));
        lines.push(`## ${studyPace === 'standard' ? sprint.weekRange : `Weeks ${wStart}–${wEnd}`}: ${sprint.title}`);
        lines.push(`Goal: ${sprint.goal}`);
        lines.push('', '### Learn');
        sprint.learnItems.forEach((item) => {
          const done = completedSprintItemIds.includes(item.id) ? 'x' : ' ';
          lines.push(`- [${done}] ${item.label}`);
        });
        lines.push('', '### Build');
        sprint.buildItems.forEach((item) => {
          const done = completedSprintItemIds.includes(item.id) ? 'x' : ' ';
          lines.push(`- [${done}] ${item.label}`);
        });
        lines.push('');
      });
    } else {
      DAY_WISE_MILESTONES.forEach((m) => {
        const done = completedDayIds.includes(m.id) ? 'x' : ' ';
        lines.push(`## [${done}] ${m.dayRange}: ${m.title} (${m.phase})`);
        lines.push(`Deliverable: ${m.deliverable}`);
        m.dailyBreakdown.forEach((step) => lines.push(`- ${step}`));
        lines.push('');
      });
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      planMode === 'weekly'
        ? 'ai-roadmap-12-week-plan.md'
        : 'ai-roadmap-100-day-plan.md';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Header & Study Pace Scaler */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
              AI Engineering Study Plans
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Follow either the structured 12-week Learn &amp; Build sprint plan or the 100-day calendar roadmap. Adjust your daily commitment to scale timelines automatically.
            </p>
          </div>

          {/* Segmented Plan Switcher */}
          <div
            role="tablist"
            aria-label="Study plan format"
            className="inline-flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1 dark:bg-slate-950"
          >
            <button
              type="button"
              role="tab"
              aria-selected={planMode === 'weekly'}
              onClick={() => setPlanMode('weekly')}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 ${
                planMode === 'weekly'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              12-Week Plan (Learn + Build)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={planMode === 'daily'}
              onClick={() => setPlanMode('daily')}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 ${
                planMode === 'daily'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              100-Day Path (Day-by-Day)
            </button>
          </div>
        </div>

        {/* Pace Scaler & Summary Bar */}
        <div className="mt-5 flex flex-col gap-4 border-t border-slate-100 pt-5 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
              Daily Study Pace:
            </span>
            <div
              role="group"
              aria-label="Select daily study commitment"
              className="flex flex-wrap items-center gap-1.5"
            >
              {PACE_OPTIONS.map((option) => {
                const active = studyPace === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangePace(option.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 ${
                      active
                        ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-500 dark:bg-sky-500 dark:text-slate-950'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {activePace.description}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400 shrink-0">
            <span>
              Scaled horizon:{' '}
              <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {planMode === 'weekly'
                  ? `~${totalEstimatedWeeks} weeks`
                  : `~${totalEstimatedDays} days`}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span>
              Completed:{' '}
              <strong className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                {planMode === 'weekly'
                  ? `${completedWeeklyCount}/${totalWeeklyCheckpoints} tasks (${weeklyPct}%)`
                  : `${completedDayIds.length}/${DAY_WISE_MILESTONES.length} blocks (${dayPct}%)`}
              </strong>
            </span>
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export (.md)</span>
            </button>
          </div>
        </div>
      </section>

      {/* MODE 1: 12-Week Practical Study & Build Plan (from the 6 weekly slides) */}
      {planMode === 'weekly' && (
        <section
          aria-label="12-Week Study Plan"
          className="grid grid-cols-1 gap-5 lg:grid-cols-2"
        >
          {WEEKLY_SPRINTS.map((sprint, sprintIndex) => {
            const sprintItems = [...sprint.learnItems, ...sprint.buildItems];
            const sprintDone = sprintItems.filter((item) =>
              completedSprintItemIds.includes(item.id)
            ).length;
            const sprintPct = Math.round((sprintDone / sprintItems.length) * 100);
            const scaledWeekStart = Math.round(sprintIndex * 2 * paceMultiplier) + 1;
            const scaledWeekEnd = Math.max(
              scaledWeekStart + 1,
              Math.round((sprintIndex * 2 + 2) * paceMultiplier)
            );
            const primarySkill = AI_SKILLS.find(
              (s) => s.id === sprint.linkedSkillIds[0]
            );

            return (
              <article
                key={sprint.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  {/* Sprint Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-sky-700 dark:text-sky-400">
                          {studyPace === 'standard'
                            ? sprint.weekRange
                            : `Weeks ${scaledWeekStart}–${scaledWeekEnd}`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          ~{sprint.baseHoursPerWeek * 2} total hrs
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {sprintDone}/{sprintItems.length} done
                        </span>
                      </div>
                      <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                        {sprint.title}
                      </h2>
                    </div>

                    <span className="font-mono text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                      {sprintPct}%
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    {sprint.goal}
                  </p>

                  {/* Progress Track */}
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        sprintPct === 100
                          ? 'bg-emerald-600 dark:bg-emerald-400'
                          : 'bg-sky-600 dark:bg-sky-400'
                      }`}
                      style={{ width: `${sprintPct}%` }}
                    />
                  </div>

                  {/* Learn & Build Split Columns */}
                  <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                        <BookOpen
                          className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400"
                          aria-hidden="true"
                        />
                        <span>Learn</span>
                      </div>
                      <ul className="space-y-2">
                        {sprint.learnItems.map((item) => {
                          const checked = completedSprintItemIds.includes(item.id);
                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() => onToggleSprintItem(item.id)}
                                aria-pressed={checked}
                                className="flex w-full items-start gap-2.5 rounded-md py-0.5 text-left text-sm transition-colors hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-sky-600 dark:hover:text-sky-400"
                              >
                                {checked ? (
                                  <CheckCircle2
                                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Circle
                                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600"
                                    aria-hidden="true"
                                  />
                                )}
                                <span
                                  className={
                                    checked
                                      ? 'text-slate-400 line-through dark:text-slate-500'
                                      : 'text-slate-700 dark:text-slate-300'
                                  }
                                >
                                  {item.label}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <div>
                      <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                        <Hammer
                          className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>Build</span>
                      </div>
                      <ul className="space-y-2">
                        {sprint.buildItems.map((item) => {
                          const checked = completedSprintItemIds.includes(item.id);
                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() => onToggleSprintItem(item.id)}
                                aria-pressed={checked}
                                className="flex w-full items-start gap-2.5 rounded-md py-0.5 text-left text-sm transition-colors hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-sky-600 dark:hover:text-sky-400"
                              >
                                {checked ? (
                                  <CheckCircle2
                                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Circle
                                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600"
                                    aria-hidden="true"
                                  />
                                )}
                                <span
                                  className={
                                    checked
                                      ? 'text-slate-400 line-through dark:text-slate-500'
                                      : 'text-slate-700 dark:text-slate-300'
                                  }
                                >
                                  {item.label}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Footer Action to Watch Linked Video */}
                {primarySkill && (
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                    <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                      Video guide: {primarySkill.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => onWatchSkill(primarySkill.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition-colors hover:border-sky-300 hover:bg-sky-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-400 dark:hover:bg-slate-700"
                    >
                      <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Watch Lesson</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* MODE 2: 100-Day Serpentine Day-Wise AI Roadmap */}
      {planMode === 'daily' && (
        <div className="space-y-6">
          {/* Phase Filter Strip */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
            {PHASES.map((phase) => {
              const active = selectedPhase === phase;
              return (
                <button
                  key={phase}
                  type="button"
                  onClick={() => setSelectedPhase(phase)}
                  aria-pressed={active}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 ${
                    active
                      ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {phase === 'All' ? 'All 24 Milestones (Days 1–100)' : phase}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
            {/* Serpentine Calendar Path Grid */}
            <div className="space-y-4 xl:col-span-8">
              {milestoneRows.map((row, rowIndex) => {
                const isReversedDesktop =
                  selectedPhase === 'All' && rowIndex % 2 === 1;
                return (
                  <div
                    key={`row-${rowIndex}`}
                    className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:flex lg:items-stretch lg:gap-3 ${
                      isReversedDesktop ? 'lg:flex-row-reverse' : 'lg:flex-row'
                    }`}
                  >
                    {row.map((milestone, colIndex) => {
                      const Icon = getMilestoneIcon(milestone.id);
                      const styles = PHASE_STYLES[milestone.phase];
                      const isDone = completedDayIds.includes(milestone.id);
                      const isSelected = activeMilestone.id === milestone.id;
                      const showConnector = colIndex < row.length - 1;

                      return (
                        <div
                          key={milestone.id}
                          className="flex flex-1 items-center gap-2"
                        >
                          <div
                            className={`flex w-full flex-col overflow-hidden rounded-xl border bg-white transition-colors dark:bg-slate-900 ${
                              isSelected
                                ? 'border-sky-600 ring-2 ring-sky-600/20 dark:border-sky-400 dark:ring-sky-400/20'
                                : styles.border
                            }`}
                          >
                            {/* Calendar Top Bar */}
                            <div
                              className={`flex items-center justify-between px-3 py-1.5 text-white ${styles.headerBg}`}
                            >
                              <span className="font-mono text-[11px] font-semibold tracking-wide tabular-nums whitespace-nowrap">
                                {milestone.dayRange}
                              </span>
                              <button
                                type="button"
                                onClick={() => onToggleDayMilestone(milestone.id)}
                                aria-pressed={isDone}
                                aria-label={
                                  isDone
                                    ? `Mark ${milestone.dayRange} ${milestone.title} incomplete`
                                    : `Mark ${milestone.dayRange} ${milestone.title} complete`
                                }
                                className="inline-flex h-5 w-5 items-center justify-center rounded bg-white/20 text-white transition-colors hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-white"
                              >
                                {isDone && (
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                              </button>
                            </div>

                            {/* Milestone Body */}
                            <button
                              type="button"
                              onClick={() => setSelectedMilestoneId(milestone.id)}
                              aria-current={isSelected ? 'step' : undefined}
                              className="flex flex-1 flex-col items-center justify-center px-3 py-4 text-center hover:bg-slate-50/80 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-sky-600 dark:hover:bg-slate-800/50"
                            >
                              <div
                                className={`flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-950 ${styles.iconText}`}
                              >
                                <Icon className="h-5 w-5" aria-hidden="true" />
                              </div>
                              <h3 className="mt-2.5 text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
                                {milestone.title}
                              </h3>
                              <span
                                className={`mt-1 text-[11px] font-medium ${
                                  isDone
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {isDone ? 'Completed' : milestone.phase}
                              </span>
                            </button>
                          </div>

                          {/* Desktop Serpentine Connector Arrow */}
                          {showConnector && (
                            <span
                              aria-hidden="true"
                              className="hidden lg:inline-flex shrink-0 text-slate-300 dark:text-slate-700"
                            >
                              {isReversedDesktop ? (
                                <ArrowLeft className="h-4 w-4" />
                              ) : (
                                <ArrowRight className="h-4 w-4" />
                              )}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Sticky Day-by-Day Study Guide Panel */}
            <aside
              aria-label="Selected day milestone breakdown"
              className="rounded-xl border border-slate-200 bg-white p-5 xl:sticky xl:top-20 xl:col-span-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
                      {activeMilestone.dayRange}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeMilestone.phase}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {Math.round(
                        activeMilestone.dayCount *
                          activePace.hoursPerDay *
                          paceMultiplier
                      )}{' '}
                      hrs scaled
                    </span>
                  </div>
                  <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                    {activeMilestone.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleDayMilestone(activeMilestone.id)}
                  aria-pressed={completedDayIds.includes(activeMilestone.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 ${
                    completedDayIds.includes(activeMilestone.id)
                      ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950'
                      : 'bg-sky-600 text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {completedDayIds.includes(activeMilestone.id)
                      ? 'Completed'
                      : 'Mark Done'}
                  </span>
                </button>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Day-by-Day Study Schedule
                </h3>
                <ul className="mt-2.5 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                  {activeMilestone.dailyBreakdown.map((step) => (
                    <li key={step} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 rounded-full bg-sky-600 shrink-0 dark:bg-sky-400"
                      />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Milestone Deliverable
                </p>
                <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                  {activeMilestone.deliverable}
                </p>
              </div>

              {linkedSkillForMilestone && (
                <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onWatchSkill(linkedSkillForMilestone.id)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-sky-700 transition-colors hover:border-sky-300 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-400 dark:hover:bg-slate-700"
                  >
                    <PlayCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Watch: {linkedSkillForMilestone.title}</span>
                  </button>
                </div>
              )}
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}
