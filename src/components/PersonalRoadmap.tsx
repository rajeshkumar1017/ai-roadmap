import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Circle,
  Download,
  Play,
  Plus,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';
import { SkillModule } from '../types/roadmap';

interface PersonalRoadmapProps {
  skills: SkillModule[];
  personalQueueIds: string[];
  learnedSkillIds: string[];
  sharedRoadmapIds: string[] | null;
  onOpenSkill: (skillId: string) => void;
  onMoveItem: (skillId: string, direction: 'up' | 'down') => void;
  onToggleBookmark: (skillId: string) => void;
  onToggleLearned: (skillId: string) => void;
  onApplySharedRoadmap: (mode: 'replace' | 'merge', customIds?: string[]) => void;
  onDismissSharedRoadmap: () => void;
  onBrowseCurriculum: () => void;
}

export function PersonalRoadmap({
  skills,
  personalQueueIds,
  learnedSkillIds,
  sharedRoadmapIds,
  onOpenSkill,
  onMoveItem,
  onToggleBookmark,
  onToggleLearned,
  onApplySharedRoadmap,
  onDismissSharedRoadmap,
  onBrowseCurriculum,
}: PersonalRoadmapProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [importError, setImportError] = useState('');
  const [selectedAddId, setSelectedAddId] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const queueSkills = personalQueueIds
    .map((id) => skills.find((s) => s.id === id))
    .filter((s): s is SkillModule => Boolean(s));

  const availableToAdd = skills.filter(
    (s) => !personalQueueIds.includes(s.id)
  );
  const effectiveSelectedAddId = availableToAdd.some(
    (s) => s.id === selectedAddId
  )
    ? selectedAddId
    : availableToAdd[0]?.id ?? '';

  const totalMinutes = queueSkills.reduce(
    (sum, s) => sum + s.estimatedMinutes,
    0
  );
  const completedCount = queueSkills.filter((s) =>
    learnedSkillIds.includes(s.id)
  ).length;

  async function handleCopyShareLink() {
    if (personalQueueIds.length === 0) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}?roadmap=${encodeURIComponent(
      personalQueueIds.join(',')
    )}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setCopiedLink(false);
    }
  }

  function handleExportJson() {
    const payload = {
      name: 'AI Roadmap Personal Queue',
      exportedAt: new Date().toISOString(),
      skillIds: personalQueueIds,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ai-roadmap-queue.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as {
          skillIds?: unknown;
        };
        if (!Array.isArray(parsed.skillIds)) {
          setImportError('Invalid roadmap JSON format (expected skillIds array).');
          return;
        }
        const validIds = parsed.skillIds.filter(
          (id): id is string => typeof id === 'string'
        );
        onApplySharedRoadmap('merge', validIds);
      } catch {
        setImportError('Could not parse JSON file.');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  }

  function handleAddSelected() {
    if (!effectiveSelectedAddId) return;
    onToggleBookmark(effectiveSelectedAddId);
    setSelectedAddId('');
  }

  return (
    <div className="space-y-6">
      {/* Collaborative Shared Roadmap Banner */}
      {sharedRoadmapIds && sharedRoadmapIds.length > 0 && (
        <section
          aria-label="Incoming shared roadmap"
          className="rounded-xl border border-sky-300 bg-sky-50/80 p-5 dark:border-sky-800 dark:bg-sky-950/40"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Shared Roadmap Detected ({sharedRoadmapIds.length} modules)
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                Someone shared a curated AI learning sequence with you. Merge it with your queue or replace your current list.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onApplySharedRoadmap('merge')}
                className="rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950"
              >
                Merge into Queue
              </button>
              <button
                type="button"
                onClick={() => onApplySharedRoadmap('replace')}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                Replace Queue
              </button>
              <button
                type="button"
                onClick={onDismissSharedRoadmap}
                className="px-2 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              >
                Dismiss
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Header & Collaborative Share/Import/Export Toolbar */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              My Personal Roadmap
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Build, reorder, and share a custom AI study sequence with peers or mentors.
            </p>
            <div className="mt-2 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
              <span className="font-mono tabular-nums">
                {completedCount}/{queueSkills.length} learned
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{totalMinutes} min total</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={personalQueueIds.length === 0}
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-600 dark:bg-sky-500 dark:text-slate-950"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Share Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Share Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={personalQueueIds.length === 0}
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export JSON</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="sr-only"
              aria-label="Import roadmap JSON file"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Import JSON</span>
            </button>
          </div>
        </div>

        {importError && (
          <p role="alert" className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
            {importError}
          </p>
        )}

        {/* Quick-Add Skill Picker */}
        {availableToAdd.length > 0 && (
          <div className="mt-5 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:items-center dark:border-slate-800">
            <label
              htmlFor="quick-add-skill"
              className="text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap"
            >
              Add module to queue:
            </label>
            <div className="flex flex-1 items-center gap-2">
              <select
                id="quick-add-skill"
                value={effectiveSelectedAddId}
                onChange={(e) => setSelectedAddId(e.target.value)}
                className="w-full max-w-md rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-sky-600 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
              >
                {availableToAdd.map((s, idx) => (
                  <option key={s.id} value={s.id}>
                    {idx + 1}. {s.title} ({s.category} · {s.estimatedMinutes} min)
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddSelected}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-400 dark:hover:bg-slate-700"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {queueSkills.length === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Your personal roadmap is empty
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Bookmark any skill in the Curriculum view or use the quick-add picker above to build your custom study queue.
          </p>
          <button
            type="button"
            onClick={onBrowseCurriculum}
            className="mt-5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-sky-600 dark:bg-sky-500 dark:text-slate-950"
          >
            Browse Curriculum
          </button>
        </section>
      ) : (
        <ol className="space-y-3" aria-label="Personal study queue">
          {queueSkills.map((skill, index) => {
            const isLearned = learnedSkillIds.includes(skill.id);
            return (
              <li
                key={skill.id}
                className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 font-mono text-xs font-semibold tabular-nums text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                    {index + 1}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-sky-700 dark:text-sky-400">
                        {skill.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{skill.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {skill.estimatedMinutes} min
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          isLearned
                            ? 'font-medium text-emerald-700 dark:text-emerald-400'
                            : ''
                        }
                      >
                        {isLearned ? 'Completed' : 'Queued'}
                      </span>
                    </div>

                    <h2 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                      {skill.title}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {skill.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenSkill(skill.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-600 dark:bg-sky-500 dark:text-slate-950"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Watch</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleLearned(skill.id)}
                    aria-pressed={isLearned}
                    aria-label={
                      isLearned
                        ? `Mark ${skill.title} not learned`
                        : `Mark ${skill.title} learned`
                    }
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 ${
                      isLearned
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-400'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:bg-slate-800'
                    }`}
                  >
                    {isLearned ? (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Circle className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onMoveItem(skill.id, 'up')}
                    aria-label={`Move ${skill.title} up`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-sky-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    disabled={index === queueSkills.length - 1}
                    onClick={() => onMoveItem(skill.id, 'down')}
                    aria-label={`Move ${skill.title} down`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-sky-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleBookmark(skill.id)}
                    aria-label={`Remove ${skill.title} from My Roadmap`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-red-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:border-red-900/60 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
