import { useEffect, useState } from 'react';
import { ArchitectureGuide } from './components/ArchitectureGuide';
import { Header } from './components/Header';
import { PersonalRoadmap } from './components/PersonalRoadmap';
import { ProgressTracker } from './components/ProgressTracker';
import { Roadmap } from './components/Roadmap';
import { StudyPlans } from './components/StudyPlans';
import { AI_SKILLS } from './data/skills';
import { useRoadmapState } from './hooks/useRoadmapState';
import { AppView, SkillCategory } from './types/roadmap';

export default function App() {
  const {
    state,
    theme,
    announcement,
    sharedRoadmapIds,
    toggleTheme,
    selectSkill,
    toggleLearned,
    toggleVideoWatched,
    toggleBookmark,
    updateSkillNote,
    toggleDayMilestone,
    toggleSprintItem,
    setStudyPace,
    setDailyGoalMinutes,
    logStudyMinutes,
    clearTodayStudyLog,
    moveQueueItem,
    applySharedRoadmap,
    dismissSharedRoadmap,
    resetProgress,
  } = useRoadmapState();

  const [activeView, setActiveView] = useState<AppView>(() =>
    sharedRoadmapIds ? 'queue' : 'roadmap'
  );
  const [selectedCategory, setSelectedCategory] = useState<
    SkillCategory | 'All'
  >('All');
  const [openVideoRequest, setOpenVideoRequest] = useState<{
    skillId: string;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    if (sharedRoadmapIds && sharedRoadmapIds.length > 0) {
      setActiveView('queue');
    }
  }, [sharedRoadmapIds]);

  function handleOpenSkillFromPlanOrQueue(skillId: string) {
    selectSkill(skillId);
    setSelectedCategory('All');
    setOpenVideoRequest((prev) => ({
      skillId,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
    setActiveView('roadmap');
  }

  function handleSelectCategoryFromProgress(category: SkillCategory) {
    setSelectedCategory(category);
    const firstInCategory = AI_SKILLS.find((s) => s.category === category);
    if (firstInCategory) {
      selectSkill(firstInCategory.id);
    }
    setActiveView('roadmap');
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Skip link for keyboard navigation */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-sky-600 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Screen reader status announcements */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main
        id="main-content"
        className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 lg:px-8"
      >
        {activeView === 'roadmap' && (
          <Roadmap
            skills={AI_SKILLS}
            activeSkillId={state.activeSkillId}
            activeVideoId={state.activeVideoId}
            learnedSkillIds={state.learnedSkillIds}
            watchedVideoIds={state.watchedVideoIds}
            personalQueueIds={state.personalQueueIds}
            skillNotes={state.skillNotes}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            onSelectSkill={selectSkill}
            onToggleLearned={toggleLearned}
            onToggleVideoWatched={toggleVideoWatched}
            onToggleBookmark={toggleBookmark}
            onUpdateSkillNote={updateSkillNote}
            onOpenPlans={() => setActiveView('plans')}
            onOpenDashboard={() => setActiveView('progress')}
            dailyGoalMinutes={state.dailyGoalMinutes}
            studyLogByDate={state.studyLogByDate}
            openVideoRequest={openVideoRequest}
          />
        )}

        {activeView === 'plans' && (
          <StudyPlans
            completedDayIds={state.completedDayIds}
            completedSprintItemIds={state.completedSprintItemIds}
            studyPace={state.studyPace}
            onToggleDayMilestone={toggleDayMilestone}
            onToggleSprintItem={toggleSprintItem}
            onChangePace={setStudyPace}
            onWatchSkill={handleOpenSkillFromPlanOrQueue}
          />
        )}

        {activeView === 'queue' && (
          <PersonalRoadmap
            skills={AI_SKILLS}
            personalQueueIds={state.personalQueueIds}
            learnedSkillIds={state.learnedSkillIds}
            sharedRoadmapIds={sharedRoadmapIds}
            onOpenSkill={handleOpenSkillFromPlanOrQueue}
            onMoveItem={moveQueueItem}
            onToggleBookmark={toggleBookmark}
            onToggleLearned={toggleLearned}
            onApplySharedRoadmap={applySharedRoadmap}
            onDismissSharedRoadmap={dismissSharedRoadmap}
            onBrowseCurriculum={() => setActiveView('roadmap')}
          />
        )}

        {activeView === 'progress' && (
          <ProgressTracker
            skills={AI_SKILLS}
            learnedSkillIds={state.learnedSkillIds}
            watchedVideoIds={state.watchedVideoIds}
            personalQueueCount={state.personalQueueIds.length}
            completedDayIds={state.completedDayIds}
            completedSprintItemIds={state.completedSprintItemIds}
            dailyGoalMinutes={state.dailyGoalMinutes}
            studyLogByDate={state.studyLogByDate}
            variant="detailed"
            onChangeDailyGoal={setDailyGoalMinutes}
            onLogStudyMinutes={logStudyMinutes}
            onClearTodayStudyLog={clearTodayStudyLog}
            onToggleLearned={toggleLearned}
            onOpenSkill={handleOpenSkillFromPlanOrQueue}
            onSelectCategory={handleSelectCategoryFromProgress}
            onOpenPlans={() => setActiveView('plans')}
            onResetProgress={resetProgress}
          />
        )}

        {activeView === 'guide' && <ArchitectureGuide />}
      </main>

      <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-[1360px] flex-col gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8 dark:text-slate-400">
          <span>AI Roadmap — Curated AI Engineering Curriculum</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveView('roadmap')}
              className="hover:text-slate-900 dark:hover:text-slate-200"
            >
              Curriculum
            </button>
            <button
              type="button"
              onClick={() => setActiveView('plans')}
              className="hover:text-slate-900 dark:hover:text-slate-200"
            >
              Study Plans
            </button>
            <button
              type="button"
              onClick={() => setActiveView('queue')}
              className="hover:text-slate-900 dark:hover:text-slate-200"
            >
              My Roadmap
            </button>
            <button
              type="button"
              onClick={() => setActiveView('guide')}
              className="hover:text-slate-900 dark:hover:text-slate-200"
            >
              Guide
            </button>
            <a
              href="https://github.com/rajeshkumar1017/ai-roadmap"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 dark:hover:text-slate-200"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
