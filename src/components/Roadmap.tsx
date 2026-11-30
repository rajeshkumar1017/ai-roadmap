import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CalendarDays,
  ChevronRight,
  Clock,
  GraduationCap,
  Play,
} from 'lucide-react';
import { AI_SKILLS, CATEGORY_DESCRIPTIONS } from '../data/skills';
import {
  CompletionFilter,
  DifficultyLevel,
  SkillCategory,
  SkillModule,
} from '../types/roadmap';
import { FilterBar } from './FilterBar';
import { ProgressTracker } from './ProgressTracker';
import { SkillCard } from './SkillCard';

interface RoadmapProps {
  skills: SkillModule[];
  activeSkillId: string;
  activeVideoId: string;
  learnedSkillIds: string[];
  watchedVideoIds: string[];
  personalQueueIds: string[];
  skillNotes: Record<string, string>;
  selectedCategory: SkillCategory | 'All';
  onCategoryChange: (category: SkillCategory | 'All') => void;
  onSelectSkill: (skillId: string, videoId?: string) => void;
  onToggleLearned: (skillId: string) => void;
  onToggleVideoWatched: (videoId: string) => void;
  onToggleBookmark: (skillId: string) => void;
  onUpdateSkillNote: (skillId: string, note: string) => void;
  onOpenPlans: () => void;
  onOpenDashboard?: () => void;
  dailyGoalMinutes?: number;
  studyLogByDate?: Record<string, number>;
  openVideoRequest?: { skillId: string; nonce: number } | null;
}

export function Roadmap({
  skills,
  activeSkillId,
  activeVideoId,
  learnedSkillIds,
  watchedVideoIds,
  personalQueueIds,
  skillNotes,
  selectedCategory,
  onCategoryChange,
  onSelectSkill,
  onToggleLearned,
  onToggleVideoWatched,
  onToggleBookmark,
  onUpdateSkillNote,
  onOpenPlans,
  onOpenDashboard,
  dailyGoalMinutes = 120,
  studyLogByDate = {},
  openVideoRequest,
}: RoadmapProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<
    DifficultyLevel | 'All'
  >('All');
  const [completionFilter, setCompletionFilter] =
    useState<CompletionFilter>('All');
  const [expandedVideoSkillId, setExpandedVideoSkillId] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (!openVideoRequest) return;
    setExpandedVideoSkillId(openVideoRequest.skillId);
    const el = document.getElementById(`skill-module-${openVideoRequest.skillId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [openVideoRequest]);

  const filteredSkills = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return skills.filter((skill) => {
      if (selectedCategory !== 'All' && skill.category !== selectedCategory) {
        return false;
      }
      if (
        selectedDifficulty !== 'All' &&
        skill.difficulty !== selectedDifficulty
      ) {
        return false;
      }
      const isLearned = learnedSkillIds.includes(skill.id);
      const isBookmarked = personalQueueIds.includes(skill.id);

      if (completionFilter === 'Learned' && !isLearned) return false;
      if (completionFilter === 'To Learn' && isLearned) return false;
      if (completionFilter === 'Bookmarked' && !isBookmarked) return false;

      if (!query) return true;

      const haystack = [
        skill.title,
        skill.description,
        skill.category,
        skill.difficulty,
        ...skill.keyTakeaways,
        ...skill.videos.map((v) => `${v.title} ${v.instructor}`),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [
    skills,
    searchQuery,
    selectedCategory,
    selectedDifficulty,
    completionFilter,
    learnedSkillIds,
    personalQueueIds,
  ]);

  const activeSkill =
    filteredSkills.find((s) => s.id === activeSkillId) ??
    filteredSkills[0] ??
    skills.find((s) => s.id === activeSkillId) ??
    skills[0];

  const activeVideo =
    activeSkill.videos.find((v) => v.id === activeVideoId) ??
    activeSkill.videos[0];

  const activeIndex = filteredSkills.findIndex((s) => s.id === activeSkill.id);
  const nextSkill =
    activeIndex >= 0 && activeIndex < filteredSkills.length - 1
      ? filteredSkills[activeIndex + 1]
      : null;

  const isActiveBookmarked = personalQueueIds.includes(activeSkill.id);

  function handleSelectModuleOnly(skillId: string) {
    onSelectSkill(skillId);
  }

  function handleOpenVideoInPlace(skillId: string, videoId: string) {
    onSelectSkill(skillId, videoId);
    setExpandedVideoSkillId(skillId);
  }

  function handleMinimizeVideo() {
    setExpandedVideoSkillId(null);
  }

  function handleResetFilters() {
    setSearchQuery('');
    onCategoryChange('All');
    setSelectedDifficulty('All');
    setCompletionFilter('All');
  }

  return (
    <div className="space-y-5">
      {/* Breadcrumb Navigation & Section Context */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <nav
            aria-label="Breadcrumb"
            className="mb-1.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
          >
            <button
              type="button"
              onClick={() => onCategoryChange('All')}
              className="hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-sky-600 dark:hover:text-sky-400"
            >
              AI Roadmap
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <button
              type="button"
              onClick={() => onCategoryChange(activeSkill.category)}
              className="hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-sky-600 dark:hover:text-sky-400"
            >
              {selectedCategory === 'All' ? activeSkill.category : selectedCategory}
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span className="truncate font-medium text-slate-900 dark:text-slate-200 max-w-[260px] sm:max-w-md">
              {String(activeSkill.order).padStart(2, '0')}. {activeSkill.title}
            </span>
          </nav>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
            AI Engineering Learning Roadmap
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            {selectedCategory === 'All'
              ? 'Follow a structured path from mathematical foundations and classical ML to Transformers, RAG, and production MLOps.'
              : CATEGORY_DESCRIPTIONS[selectedCategory]}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenPlans}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-sky-700 transition-colors hover:border-sky-300 hover:bg-sky-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 sm:self-end dark:border-slate-800 dark:bg-slate-900 dark:text-sky-400 dark:hover:border-sky-700 dark:hover:bg-sky-950/40"
        >
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          <span>12-Week &amp; 100-Day Study Plans</span>
        </button>
      </div>

      {/* Compact Study Dashboard Summary */}
      <ProgressTracker
        skills={AI_SKILLS}
        learnedSkillIds={learnedSkillIds}
        watchedVideoIds={watchedVideoIds}
        personalQueueCount={personalQueueIds.length}
        dailyGoalMinutes={dailyGoalMinutes}
        studyLogByDate={studyLogByDate}
        onOpenDashboard={onOpenDashboard}
        variant="compact"
      />

      {/* Search & Multi-Facet Filter Bar */}
      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={onCategoryChange}
        selectedDifficulty={selectedDifficulty}
        onDifficultyChange={setSelectedDifficulty}
        completionFilter={completionFilter}
        onCompletionFilterChange={setCompletionFilter}
        totalMatching={filteredSkills.length}
        totalSkills={skills.length}
        onResetFilters={handleResetFilters}
      />

      {/* Two-Zone Curriculum Stage: Left Primary Modules (with in-place VideoPlayer) + Right Module Companion */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Primary Column: Skill Modules with In-Place Collapsible Video Player */}
        <section
          aria-label="Curriculum modules"
          className="space-y-3 lg:col-span-7 xl:col-span-8"
          onKeyDown={(e) => {
            if (filteredSkills.length === 0) return;
            const target = e.target as HTMLElement | null;
            if (
              target?.tagName === 'TEXTAREA' ||
              target?.tagName === 'INPUT' ||
              target?.tagName === 'SELECT'
            )
              return;
            const currentIdx = filteredSkills.findIndex(
              (s) => s.id === activeSkill.id
            );
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              const nextIdx = (currentIdx + 1) % filteredSkills.length;
              onSelectSkill(filteredSkills[nextIdx].id);
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              const prevIdx =
                (currentIdx - 1 + filteredSkills.length) % filteredSkills.length;
              onSelectSkill(filteredSkills[prevIdx].id);
            }
          }}
        >
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Skill Modules
            </h2>
            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {filteredSkills.length} listed · click any video to open in place
            </span>
          </div>

          {filteredSkills.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                No modules match these filters
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
                Adjust your track, difficulty level, or search query to view matching lessons.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-sky-600 dark:bg-sky-500 dark:text-slate-950"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSkills.map((skill) => {
                const isSkillActive = skill.id === activeSkill.id;
                const cardActiveVideo = isSkillActive
                  ? activeVideo
                  : skill.videos[0];
                const isVideoOpen =
                  isSkillActive && expandedVideoSkillId === skill.id;

                return (
                  <div key={skill.id} id={`skill-module-${skill.id}`}>
                    <SkillCard
                      skill={skill}
                      isActive={isSkillActive}
                      isVideoOpen={isVideoOpen}
                      activeVideo={cardActiveVideo}
                      isLearned={learnedSkillIds.includes(skill.id)}
                      isBookmarked={personalQueueIds.includes(skill.id)}
                      watchedVideoIds={watchedVideoIds}
                      onSelectModule={handleSelectModuleOnly}
                      onPlayVideo={handleOpenVideoInPlace}
                      onMinimizeVideo={handleMinimizeVideo}
                    onToggleVideoWatched={onToggleVideoWatched}
                      onToggleLearned={onToggleLearned}
                      onToggleBookmark={onToggleBookmark}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Sticky Companion: Selected Module Details, Takeaways, Prerequisites & Study Notes */}
        <aside
          aria-label="Selected module study companion"
          className="space-y-4 lg:sticky lg:top-20 lg:col-span-5 xl:col-span-4"
        >
          {filteredSkills.length > 0 && (
            <>
              <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-sky-700 dark:text-sky-400">
                    {activeSkill.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeSkill.difficulty}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {activeSkill.estimatedMinutes} min
                  </span>
                </div>

                <h2 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-slate-100">
                  {String(activeSkill.order).padStart(2, '0')}. {activeSkill.title}
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {activeSkill.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      expandedVideoSkillId === activeSkill.id
                        ? handleMinimizeVideo()
                        : handleOpenVideoInPlace(activeSkill.id, activeVideo.id)
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap dark:bg-sky-500 dark:text-slate-950"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {expandedVideoSkillId === activeSkill.id
                        ? 'Minimize Video'
                        : 'Open Video Inline'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleBookmark(activeSkill.id)}
                    aria-pressed={isActiveBookmarked}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      isActiveBookmarked
                        ? 'border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 dark:border-sky-800/60 dark:bg-sky-950/60 dark:text-sky-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${isActiveBookmarked ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                    <span>
                      {isActiveBookmarked ? 'Saved' : 'Save to Queue'}
                    </span>
                  </button>
                </div>
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-2">
                  <GraduationCap
                    className="h-4 w-4 text-sky-600 dark:text-sky-400"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Key Takeaways
                  </h3>
                </div>
                <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {activeSkill.keyTakeaways.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 rounded-full bg-sky-600 shrink-0 dark:bg-sky-400"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Prerequisites
                  </h4>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {activeSkill.prerequisites.join(', ')}
                  </p>
                </div>

                {nextSkill && (
                  <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => onSelectSkill(nextSkill.id)}
                      className="inline-flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-medium text-slate-800 transition-colors hover:border-sky-300 hover:bg-sky-50/70 focus-visible:outline-2 focus-visible:outline-sky-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-sky-700 dark:hover:bg-sky-950/40"
                    >
                      <span className="truncate">
                        Next: {String(nextSkill.order).padStart(2, '0')}. {nextSkill.title}
                      </span>
                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                )}
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="skill-study-notes"
                    className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                  >
                    Personal Study Notes
                  </label>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Auto-saved
                  </span>
                </div>
                <textarea
                  id="skill-study-notes"
                  rows={4}
                  value={skillNotes[activeSkill.id] ?? ''}
                  onChange={(e) => onUpdateSkillNote(activeSkill.id, e.target.value)}
                  placeholder={`Notes for ${activeSkill.title}...`}
                  className="mt-2.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-sky-600 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:bg-slate-900"
                />
              </section>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
