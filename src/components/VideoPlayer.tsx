import {
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Minimize2,
  Play,
} from 'lucide-react';
import { SkillModule, VideoResource } from '../types/roadmap';

interface VideoPlayerProps {
  skill: SkillModule;
  activeVideo: VideoResource;
  watchedVideoIds: string[];
  isLearned: boolean;
  onSelectVideo: (videoId: string) => void;
  onToggleVideoWatched: (videoId: string) => void;
  onToggleLearned: (skillId: string) => void;
  onMinimize: () => void;
}

export function VideoPlayer({
  skill,
  activeVideo,
  watchedVideoIds,
  isLearned,
  onSelectVideo,
  onToggleVideoWatched,
  onToggleLearned,
  onMinimize,
}: VideoPlayerProps) {
  const currentIndex = Math.max(
    0,
    skill.videos.findIndex((v) => v.id === activeVideo.id)
  );
  const prevVideo = currentIndex > 0 ? skill.videos[currentIndex - 1] : null;
  const nextVideo =
    currentIndex < skill.videos.length - 1
      ? skill.videos[currentIndex + 1]
      : null;

  const isWatched = watchedVideoIds.includes(activeVideo.id);
  const embedUrl =
    activeVideo.sourceType === 'youtube' && activeVideo.youtubeId
      ? `https://www.youtube.com/embed/${activeVideo.youtubeId}?rel=0`
      : activeVideo.url;

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-950">
      {/* Compact Inline Player Top Bar with Minimize */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-3.5 py-2 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400 shrink-0">
            Lesson {currentIndex + 1}/{skill.videos.length}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate font-medium text-slate-900 dark:text-slate-100">
            {activeVideo.title}
          </span>
        </div>

        <button
          type="button"
          onClick={onMinimize}
          aria-label={`Minimize video player for ${skill.title}`}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Minimize</span>
        </button>
      </div>

      {/* Embedded 16:9 Player Frame */}
      <div className="relative aspect-video w-full bg-slate-950">
        {activeVideo.sourceType === 'youtube' && activeVideo.youtubeId ? (
          <iframe
            key={activeVideo.id}
            src={embedUrl}
            title={`${activeVideo.title} — ${activeVideo.instructor}`}
            className="h-full w-full border-0"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <video
            key={activeVideo.id}
            src={activeVideo.url}
            controls
            preload="metadata"
            className="h-full w-full"
          >
            <track kind="captions" />
            Your browser does not support HTML5 video playback.
          </video>
        )}
      </div>

      {/* Inline Player Controls & Summary */}
      <div className="border-t border-slate-200 bg-white p-3.5 sm:p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{activeVideo.instructor}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{activeVideo.duration}</span>
              <span aria-hidden="true">·</span>
              <span>
                {activeVideo.sourceType === 'youtube'
                  ? 'YouTube Embed'
                  : 'Direct Stream'}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {activeVideo.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleVideoWatched(activeVideo.id)}
              aria-pressed={isWatched}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 dark:focus-visible:outline-sky-400 ${
                isWatched
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isWatched ? 'Watched' : 'Mark Watched'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleLearned(skill.id)}
              aria-pressed={isLearned}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-600 dark:focus-visible:outline-sky-400 ${
                isLearned
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950'
                  : 'bg-sky-600 text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950'
              }`}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isLearned ? 'Skill Learned' : 'Mark Learned'}</span>
            </button>
          </div>
        </div>

        {/* Prev / Next Lesson & Source Link */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
          <div className="flex items-center gap-2">
            {skill.videos.length > 1 && (
              <>
                <button
                  type="button"
                  disabled={!prevVideo}
                  onClick={() => prevVideo && onSelectVideo(prevVideo.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-sky-600 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  disabled={!nextVideo}
                  onClick={() => nextVideo && onSelectVideo(nextVideo.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-sky-600 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </>
            )}

            {skill.videos.length === 1 && (
              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                <Play className="h-3 w-3 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                <span>Playing inline</span>
              </span>
            )}
          </div>

          <a
            href={activeVideo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-sky-700 dark:text-slate-400 dark:hover:text-sky-400"
          >
            <span>Open on YouTube</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
