import { useCallback, useEffect, useState } from 'react';
import { AI_SKILLS } from '../data/skills';
import { DAY_WISE_MILESTONES, WEEKLY_SPRINTS } from '../data/studyPlans';
import { RoadmapPersistedState, StudyPace, ThemeMode } from '../types/roadmap';

const STORAGE_KEY = 'ai-roadmap-progress-v1';
const THEME_KEY = 'ai-roadmap-theme';

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function paceToMinutes(pace: StudyPace): number {
  if (pace === 'part-time') return 60;
  if (pace === 'intensive') return 240;
  return 120;
}

function minutesToPace(minutes: number): StudyPace {
  if (minutes <= 75) return 'part-time';
  if (minutes >= 210) return 'intensive';
  return 'standard';
}

const DEFAULT_STATE: RoadmapPersistedState = {
  learnedSkillIds: [],
  watchedVideoIds: [],
  personalQueueIds: ['python-ai-engineering', 'transformer-self-attention', 'rag-retrieval-systems'],
  completedDayIds: [],
  completedSprintItemIds: [],
  skillNotes: {},
  studyPace: 'standard',
  dailyGoalMinutes: 120,
  studyLogByDate: {},
  activeSkillId: AI_SKILLS[0].id,
  activeVideoId: AI_SKILLS[0].videos[0].id,
};

function loadInitialState(): RoadmapPersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<RoadmapPersistedState>;

    const validSkillIds = new Set(AI_SKILLS.map((s) => s.id));
    const validVideoIds = new Set(AI_SKILLS.flatMap((s) => s.videos.map((v) => v.id)));
    const validDayIds = new Set(DAY_WISE_MILESTONES.map((d) => d.id));
    const validSprintItemIds = new Set(
      WEEKLY_SPRINTS.flatMap((w) => [
        ...w.learnItems.map((i) => i.id),
        ...w.buildItems.map((i) => i.id),
      ])
    );

    const activeSkill =
      AI_SKILLS.find((s) => s.id === parsed.activeSkillId) ?? AI_SKILLS[0];
    const activeVideo =
      activeSkill.videos.find((v) => v.id === parsed.activeVideoId) ??
      activeSkill.videos[0];

    const pace: StudyPace =
      parsed.studyPace === 'part-time' ||
      parsed.studyPace === 'standard' ||
      parsed.studyPace === 'intensive'
        ? parsed.studyPace
        : 'standard';

    const cleanNotes: Record<string, string> = {};
    if (parsed.skillNotes && typeof parsed.skillNotes === 'object') {
      for (const [k, v] of Object.entries(parsed.skillNotes)) {
        if (validSkillIds.has(k) && typeof v === 'string') {
          cleanNotes[k] = v;
        }
      }
    }

    const cleanGoalMinutes =
      typeof parsed.dailyGoalMinutes === 'number' &&
      Number.isFinite(parsed.dailyGoalMinutes)
        ? Math.min(720, Math.max(15, Math.round(parsed.dailyGoalMinutes)))
        : paceToMinutes(pace);

    const cleanStudyLog: Record<string, number> = {};
    if (parsed.studyLogByDate && typeof parsed.studyLogByDate === 'object') {
      for (const [dateKey, mins] of Object.entries(parsed.studyLogByDate)) {
        if (
          /^\d{4}-\d{2}-\d{2}$/.test(dateKey) &&
          typeof mins === 'number' &&
          Number.isFinite(mins) &&
          mins > 0
        ) {
          cleanStudyLog[dateKey] = Math.round(mins);
        }
      }
    }

    return {
      learnedSkillIds: (parsed.learnedSkillIds ?? []).filter((id) => validSkillIds.has(id)),
      watchedVideoIds: (parsed.watchedVideoIds ?? []).filter((id) => validVideoIds.has(id)),
      personalQueueIds: (parsed.personalQueueIds ?? DEFAULT_STATE.personalQueueIds).filter((id) =>
        validSkillIds.has(id)
      ),
      completedDayIds: (parsed.completedDayIds ?? []).filter((id) => validDayIds.has(id)),
      completedSprintItemIds: (parsed.completedSprintItemIds ?? []).filter((id) =>
        validSprintItemIds.has(id)
      ),
      skillNotes: cleanNotes,
      studyPace: pace,
      dailyGoalMinutes: cleanGoalMinutes,
      studyLogByDate: cleanStudyLog,
      activeSkillId: activeSkill.id,
      activeVideoId: activeVideo.id,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function getSharedRoadmapFromUrl(): string[] | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get('roadmap');
    if (!shared) return null;
    const validIds = new Set(AI_SKILLS.map((s) => s.id));
    const ids = shared
      .split(',')
      .map((s) => s.trim())
      .filter((id, idx, arr) => validIds.has(id) && arr.indexOf(id) === idx);
    return ids.length > 0 ? ids : null;
  } catch {
    return null;
  }
}

function getInitialTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // Fallback to light
  }
  return 'light';
}

export function useRoadmapState() {
  const [state, setState] = useState<RoadmapPersistedState>(loadInitialState);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [announcement, setAnnouncement] = useState<string>('');
  const [sharedRoadmapIds, setSharedRoadmapIds] = useState<string[] | null>(
    getSharedRoadmapFromUrl
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      setAnnouncement(`Switched to ${next} mode`);
      return next;
    });
  }, []);

  const selectSkill = useCallback((skillId: string, videoId?: string) => {
    const skill = AI_SKILLS.find((s) => s.id === skillId);
    if (!skill) return;
    const targetVideo =
      (videoId && skill.videos.find((v) => v.id === videoId)) || skill.videos[0];
    setState((prev) => ({
      ...prev,
      activeSkillId: skill.id,
      activeVideoId: targetVideo.id,
    }));
    setAnnouncement(`Selected module: ${skill.title}`);
  }, []);

  const selectVideo = useCallback((videoId: string) => {
    setState((prev) => ({
      ...prev,
      activeVideoId: videoId,
    }));
  }, []);

  const toggleLearned = useCallback((skillId: string) => {
    const skill = AI_SKILLS.find((s) => s.id === skillId);
    setState((prev) => {
      const exists = prev.learnedSkillIds.includes(skillId);
      const learnedSkillIds = exists
        ? prev.learnedSkillIds.filter((id) => id !== skillId)
        : [...prev.learnedSkillIds, skillId];
      if (skill) {
        setAnnouncement(
          exists
            ? `Marked ${skill.title} as not learned`
            : `Marked ${skill.title} as learned`
        );
      }
      return { ...prev, learnedSkillIds };
    });
  }, []);

  const toggleVideoWatched = useCallback((videoId: string) => {
    setState((prev) => {
      const exists = prev.watchedVideoIds.includes(videoId);
      const watchedVideoIds = exists
        ? prev.watchedVideoIds.filter((id) => id !== videoId)
        : [...prev.watchedVideoIds, videoId];
      setAnnouncement(exists ? 'Marked lesson unwatched' : 'Marked lesson watched');
      return { ...prev, watchedVideoIds };
    });
  }, []);

  const toggleBookmark = useCallback((skillId: string) => {
    const skill = AI_SKILLS.find((s) => s.id === skillId);
    setState((prev) => {
      const exists = prev.personalQueueIds.includes(skillId);
      const personalQueueIds = exists
        ? prev.personalQueueIds.filter((id) => id !== skillId)
        : [...prev.personalQueueIds, skillId];
      if (skill) {
        setAnnouncement(
          exists
            ? `Removed ${skill.title} from My Roadmap`
            : `Added ${skill.title} to My Roadmap`
        );
      }
      return { ...prev, personalQueueIds };
    });
  }, []);

  const updateSkillNote = useCallback((skillId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      skillNotes: {
        ...prev.skillNotes,
        [skillId]: note,
      },
    }));
  }, []);

  const toggleDayMilestone = useCallback((dayId: string) => {
    const milestone = DAY_WISE_MILESTONES.find((m) => m.id === dayId);
    setState((prev) => {
      const exists = prev.completedDayIds.includes(dayId);
      const completedDayIds = exists
        ? prev.completedDayIds.filter((id) => id !== dayId)
        : [...prev.completedDayIds, dayId];
      if (milestone) {
        setAnnouncement(
          exists
            ? `Unchecked ${milestone.dayRange}: ${milestone.title}`
            : `Completed ${milestone.dayRange}: ${milestone.title}`
        );
      }
      return { ...prev, completedDayIds };
    });
  }, []);

  const toggleSprintItem = useCallback((itemId: string) => {
    setState((prev) => {
      const exists = prev.completedSprintItemIds.includes(itemId);
      const completedSprintItemIds = exists
        ? prev.completedSprintItemIds.filter((id) => id !== itemId)
        : [...prev.completedSprintItemIds, itemId];
      setAnnouncement(exists ? 'Unchecked study plan item' : 'Completed study plan item');
      return { ...prev, completedSprintItemIds };
    });
  }, []);

  const setStudyPace = useCallback((studyPace: StudyPace) => {
    setState((prev) => ({
      ...prev,
      studyPace,
      dailyGoalMinutes: paceToMinutes(studyPace),
    }));
    setAnnouncement(`Updated study pace to ${studyPace}`);
  }, []);

  const setDailyGoalMinutes = useCallback((minutes: number) => {
    const clamped = Math.min(720, Math.max(15, Math.round(minutes)));
    setState((prev) => ({
      ...prev,
      dailyGoalMinutes: clamped,
      studyPace: minutesToPace(clamped),
    }));
    setAnnouncement(`Updated daily study goal to ${clamped} minutes`);
  }, []);

  const logStudyMinutes = useCallback((minutes: number) => {
    const delta = Math.round(minutes);
    if (!Number.isFinite(delta) || delta === 0) return;
    const todayKey = getTodayDateKey();
    setState((prev) => {
      const current = prev.studyLogByDate[todayKey] ?? 0;
      const next = Math.max(0, current + delta);
      const updatedLog = { ...prev.studyLogByDate };
      if (next === 0) {
        delete updatedLog[todayKey];
      } else {
        updatedLog[todayKey] = next;
      }
      return {
        ...prev,
        studyLogByDate: updatedLog,
      };
    });
    setAnnouncement(
      delta > 0
        ? `Logged ${delta} minutes of study time for today`
        : `Removed ${Math.abs(delta)} minutes from today's study log`
    );
  }, []);

  const clearTodayStudyLog = useCallback(() => {
    const todayKey = getTodayDateKey();
    setState((prev) => {
      if (!(todayKey in prev.studyLogByDate)) return prev;
      const updatedLog = { ...prev.studyLogByDate };
      delete updatedLog[todayKey];
      return {
        ...prev,
        studyLogByDate: updatedLog,
      };
    });
    setAnnouncement("Cleared today's study log");
  }, []);

  const moveQueueItem = useCallback((skillId: string, direction: 'up' | 'down') => {
    setState((prev) => {
      const index = prev.personalQueueIds.indexOf(skillId);
      if (index === -1) return prev;
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.personalQueueIds.length) return prev;
      const updated = [...prev.personalQueueIds];
      const [moved] = updated.splice(index, 1);
      updated.splice(targetIndex, 0, moved);
      setAnnouncement(`Moved item ${direction} in My Roadmap`);
      return { ...prev, personalQueueIds: updated };
    });
  }, []);

  const applySharedRoadmap = useCallback(
    (mode: 'replace' | 'merge', customIds?: string[]) => {
      const validIds = new Set(AI_SKILLS.map((s) => s.id));
      const incoming = (customIds ?? sharedRoadmapIds ?? []).filter((id) =>
        validIds.has(id)
      );
      if (incoming.length === 0) return;

      setState((prev) => {
        const personalQueueIds =
          mode === 'replace'
            ? incoming
            : Array.from(new Set([...prev.personalQueueIds, ...incoming]));
        return { ...prev, personalQueueIds };
      });
      setSharedRoadmapIds(null);
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete('roadmap');
        window.history.replaceState({}, '', url.toString());
      } catch {
        // Ignore history errors
      }
      setAnnouncement(
        mode === 'replace'
          ? 'Loaded shared roadmap into My Roadmap'
          : 'Merged shared skills into My Roadmap'
      );
    },
    [sharedRoadmapIds]
  );

  const dismissSharedRoadmap = useCallback(() => {
    setSharedRoadmapIds(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('roadmap');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore
    }
  }, []);

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...prev,
      learnedSkillIds: [],
      watchedVideoIds: [],
      completedDayIds: [],
      completedSprintItemIds: [],
      studyLogByDate: {},
    }));
    setAnnouncement('Reset all learning progress');
  }, []);

  return {
    state,
    theme,
    announcement,
    sharedRoadmapIds,
    toggleTheme,
    selectSkill,
    selectVideo,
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
  };
}
