import { useEffect, useRef } from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import { AI_SKILLS, DIFFICULTY_LEVELS, SKILL_CATEGORIES } from '../data/skills';
import {
  CompletionFilter,
  DifficultyLevel,
  SkillCategory,
} from '../types/roadmap';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: SkillCategory | 'All';
  onCategoryChange: (category: SkillCategory | 'All') => void;
  selectedDifficulty: DifficultyLevel | 'All';
  onDifficultyChange: (difficulty: DifficultyLevel | 'All') => void;
  completionFilter: CompletionFilter;
  onCompletionFilterChange: (filter: CompletionFilter) => void;
  totalMatching: number;
  totalSkills: number;
  onResetFilters: () => void;
}

const COMPLETION_OPTIONS: CompletionFilter[] = [
  'All',
  'To Learn',
  'Learned',
  'Bookmarked',
];

export function FilterBar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedDifficulty,
  onDifficultyChange,
  completionFilter,
  onCompletionFilterChange,
  totalMatching,
  totalSkills,
  onResetFilters,
}: FilterBarProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if (!isInput && e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'All' ||
    selectedDifficulty !== 'All' ||
    completionFilter !== 'All';

  return (
    <section
      aria-label="Filter and search curriculum"
      className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col gap-4">
        {/* Top row: Search input + Difficulty + Status selects */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-center">
          <div className="relative lg:col-span-6">
            <label htmlFor="roadmap-search" className="sr-only">
              Search AI skills, topics, or instructors
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              id="roadmap-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search skills, concepts, or instructors (press / to focus)"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-sky-600 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:bg-slate-900"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-sky-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:col-span-6 lg:justify-end">
            <div className="flex items-center gap-2">
              <label
                htmlFor="difficulty-select"
                className="text-xs font-medium text-slate-600 whitespace-nowrap dark:text-slate-400"
              >
                Difficulty
              </label>
              <select
                id="difficulty-select"
                value={selectedDifficulty}
                onChange={(e) =>
                  onDifficultyChange(e.target.value as DifficultyLevel | 'All')
                }
                className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors focus:border-sky-600 focus:outline-none dark:focus:border-sky-400 ${
                  selectedDifficulty !== 'All'
                    ? 'border-sky-600 bg-sky-50 text-sky-900 dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-200'
                    : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200'
                }`}
              >
                <option value="All">All Levels ({AI_SKILLS.length})</option>
                {DIFFICULTY_LEVELS.map((level) => {
                  const count = AI_SKILLS.filter(
                    (s) => s.difficulty === level
                  ).length;
                  return (
                    <option key={level} value={level}>
                      {level} ({count})
                    </option>
                  );
                })}
              </select>
            </div>

            <div
              role="group"
              aria-label="Filter by completion status"
              className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-950"
            >
              {COMPLETION_OPTIONS.map((option) => {
                const active = completionFilter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => onCompletionFilterChange(option)}
                    aria-pressed={active}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 dark:focus-visible:outline-sky-400 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom row: Track category tabs & matching result count */}
        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800/80">
          <div
            role="tablist"
            aria-label="Skill tracks"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'All'}
              onClick={() => onCategoryChange('All')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 dark:focus-visible:outline-sky-400 ${
                selectedCategory === 'All'
                  ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              All Tracks
            </button>
            {SKILL_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(category)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 dark:focus-visible:outline-sky-400 ${
                    active
                      ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 shrink-0">
            <span className="font-mono tabular-nums">
              Showing {totalMatching} of {totalSkills} skills
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1 font-medium text-sky-700 hover:text-sky-800 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-600 dark:text-sky-400 dark:hover:text-sky-300"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
