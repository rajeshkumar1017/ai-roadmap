import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeSnippet {
  id: string;
  title: string;
  fileHint: string;
  code: string;
}

const SNIPPETS: CodeSnippet[] = [
  {
    id: 'data-model',
    title: '01. Core Data Model',
    fileHint: 'src/types/roadmap.ts',
    code: `export interface VideoResource {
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
  category: 'Foundations' | 'Machine Learning' | 'Deep Learning' | 'LLMs & GenAI' | 'MLOps';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedMinutes: number;
  prerequisites: string[];
  keyTakeaways: string[];
  videos: VideoResource[];
}`,
  },
  {
    id: 'filtering',
    title: '02. Multi-Facet Search & Filter Logic',
    fileHint: 'src/components/Roadmap.tsx',
    code: `const filteredSkills = useMemo(() => {
  const query = searchQuery.trim().toLowerCase();
  return skills.filter((skill) => {
    if (selectedCategory !== 'All' && skill.category !== selectedCategory) return false;
    if (selectedDifficulty !== 'All' && skill.difficulty !== selectedDifficulty) return false;
    if (!query) return true;
    return [skill.title, skill.description, ...skill.keyTakeaways]
      .join(' ')
      .toLowerCase()
      .includes(query);
  });
}, [skills, searchQuery, selectedCategory, selectedDifficulty]);`,
  },
  {
    id: 'video-embed',
    title: '03. Dual Video Embedding (YouTube + Direct)',
    fileHint: 'src/components/VideoPlayer.tsx',
    code: `{activeVideo.sourceType === 'youtube' && activeVideo.youtubeId ? (
  <iframe
    src={\`https://www.youtube-nocookie.com/embed/\${activeVideo.youtubeId}?rel=0&modestbranding=1\`}
    title={\`\${activeVideo.title} — \${activeVideo.instructor}\`}
    className="h-full w-full border-0"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    allowFullScreen
    loading="lazy"
  />
) : (
  <video src={activeVideo.url} controls preload="metadata" className="h-full w-full" />
)}`,
  },
  {
    id: 'local-storage',
    title: '04. localStorage Progress Persistence',
    fileHint: 'src/hooks/useRoadmapState.ts',
    code: `useEffect(() => {
  try {
    localStorage.setItem('ai-roadmap-progress-v1', JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}, [state]);`,
  },
];

export function ArchitectureGuide() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function handleCopy(snippet: CodeSnippet) {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopiedId(snippet.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Project Architecture &amp; Deployment Guide
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Complete technical blueprint for AI Roadmap covering the React + TypeScript stack, structured curriculum and study-plan schemas, YouTube &amp; direct video embedding, collaborative sharing, analytics, and local/production deployment.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Stack, Styling &amp; Routing
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="font-medium text-slate-900 dark:text-slate-100">
                Framework &amp; Styling
              </dt>
              <dd className="mt-0.5 text-slate-600 dark:text-slate-400">
                React 19 + TypeScript + Vite with Tailwind CSS v4 and class-based dark mode (<code className="text-xs text-sky-700 dark:text-sky-400">@custom-variant dark</code>).
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-900 dark:text-slate-100">
                State &amp; Collaborative Sharing
              </dt>
              <dd className="mt-0.5 text-slate-600 dark:text-slate-400">
                Centralized <code className="text-xs text-sky-700 dark:text-sky-400">useRoadmapState</code> hook syncing skills, video watches, notes, 12-week &amp; 100-day checklists, plus URL query sharing (<code className="text-xs text-sky-700 dark:text-sky-400">?roadmap=</code>) and JSON export/import.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-900 dark:text-slate-100">
                Single-Page Sections
              </dt>
              <dd className="mt-0.5 text-slate-600 dark:text-slate-400">
                Five top-level views: Curriculum (with inline player &amp; breadcrumbs), Study Plans (12-Week + 100-Day), My Roadmap (reorderable/shareable queue), Progress &amp; Analytics, and Guide.
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            MVP &amp; Implemented Enhancements
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Core MVP Features
              </p>
              <ul className="mt-2 space-y-1.5 text-slate-600 dark:text-slate-400">
                <li>12 curated AI skill modules (exceeds 6-skill MVP)</li>
                <li>Breadcrumb &amp; track section navigation</li>
                <li>Keyword, track, difficulty &amp; status filters</li>
                <li>Inline YouTube &amp; direct HTML5 video player</li>
                <li>localStorage progress &amp; study notes</li>
                <li>WCAG AA contrast, ARIA labels &amp; keyboard stepping</li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Delivered Enhancements
              </p>
              <ul className="mt-2 space-y-1.5 text-slate-600 dark:text-slate-400">
                <li>Light &amp; Dark theme toggle with system sync</li>
                <li>12-Week Learn+Build &amp; 100-Day Study Plans</li>
                <li>Daily pace scaler &amp; Markdown export (.md)</li>
                <li>Shareable URL links &amp; JSON roadmap import/export</li>
                <li>Difficulty analytics &amp; pace completion forecast</li>
              </ul>
            </div>
          </div>
        </section>
      </div>

      {/* Copyable Starter Snippets */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {SNIPPETS.map((snippet) => {
          const isCopied = copiedId === snippet.id;
          return (
            <div
              key={snippet.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {snippet.title}
                  </h2>
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {snippet.fileHint}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(snippet)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-3 flex-1 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                {snippet.code}
              </pre>
            </div>
          );
        })}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Local Run &amp; Deployment Notes
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Run Locally
            </p>
            <pre className="mt-1.5 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
{`npm install
npm run dev
# Opens Vite dev server at http://localhost:3000`}
            </pre>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Production Build &amp; GitHub Pages
            </p>
            <pre className="mt-1.5 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
{`npm run build
# Outputs static bundle to dist/
# Repo: https://github.com/rajeshkumar1017/ai-roadmap
# Live: https://rajeshkumar1017.github.io/ai-roadmap/`}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
