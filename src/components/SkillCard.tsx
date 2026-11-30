import {
  Bookmark,
  Check,
  CheckCircle2,
  Circle,
  Minimize2,
  Play,
  PlayCircle,
} from 'lucide-react';
import { SkillModule, VideoResource } from '../types/roadmap';
import { VideoPlayer } from './VideoPlayer';

interface SkillCardProps {
  skill: SkillModule;
  isActive: boolean;
  isVideoOpen: boolean;
  activeVideo: VideoResource;
  isLearned: boolean;
  isBookmarked: boolean;
  watchedVideoIds: string[];
  onSelectModule: (skillId: string) => void;
  onPlayVideo: (skillId: string, videoId: string) => void;
  onMinimizeVideo: () => void;
  onToggleVideoWatched: (videoId: string) => void;
  onToggleLearned: (skillId: string) => void;
  onToggleBookmark: (skillId: string) => void;
}

export function SkillCard({
  skill,
  isActive,
  isVideoOpen,
  activeVideo,
  isLearned,
  isBookmarked,
  watchedVideoIds,
  onSelectModule,
  onPlayVideo,
  onMinimizeVideo,
  onToggleVideoWatched,
  onToggleLearned,
  onToggleBookmark,
}: SkillCardProps) {
  const watchedCount = skill.videos.filter((v) =>
    watchedVideoIds.includes(v.id)
  ).length;

  return (
    <article
      className={`rounded-xl border p-4 sm:p-5 transition-colors duration-150 ${
        isActive
          ? 'border-sky-600 bg-sky-50/40 dark:border-sky-400 dark:bg-sky-950/20'
          : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelectModule(skill.id)}
          aria-current={isActive ? 'true' : undefined}
          className="flex-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:focus-visible:outline-sky-400 rounded-md"
        >
          {/* Unboxed clean metadata line (no pill badges) */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-sky-700 dark:text-sky-400">
              {skill.category}
            </span>
            <span aria-hidden="true">·</span>
            <span>{skill.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{skill.estimatedMinutes} min</span>
          </div>

          <h3 className="mt-1.5 text-base font-semibold leading-snug text-slate-900 sm:text-lg dark:text-slate-100">
            {String(skill.order).padStart(2, '0')}. {skill.title}
          </h3>

          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {skill.description}
          </p>
        </button>

        {/* Action controls: Learned & Bookmark */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onToggleLearned(skill.id)}
            aria-label={
              isLearned
                ? `Mark ${skill.title} as not learned`
                : `Mark ${skill.title} as learned`
            }
            aria-pressed={isLearned}
            title={isLearned ? 'Learned' : 'Mark as learned'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 dark:focus-visible:outline-sky-400 ${
              isLearned
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-400 dark:hover:bg-emerald-900/50'
                : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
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
            onClick={() => onToggleBookmark(skill.id)}
            aria-label={
              isBookmarked
                ? `Remove ${skill.title} from My Roadmap`
                : `Save ${skill.title} to My Roadmap`
            }
            aria-pressed={isBookmarked}
            title={isBookmarked ? 'Saved in My Roadmap' : 'Save to My Roadmap'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 dark:focus-visible:outline-sky-400 ${
              isBookmarked
                ? 'border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 dark:border-sky-800/60 dark:bg-sky-950/60 dark:text-sky-400 dark:hover:bg-sky-900/50'
                : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Video Lessons List inside each Skill Module */}
      <div className="mt-3.5 space-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800/80">
        {skill.videos.map((video) => {
          const isVideoSelected = isActive && activeVideo.id === video.id;
          const isThisPlaying = isVideoSelected && isVideoOpen;
          const isVideoWatched = watchedVideoIds.includes(video.id);

          return (
            <button
              key={video.id}
              type="button"
              onClick={() => onPlayVideo(skill.id, video.id)}
              aria-expanded={isThisPlaying}
              className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 dark:focus-visible:outline-sky-400 ${
                isThisPlaying
                  ? 'bg-sky-600 text-white font-medium dark:bg-sky-500 dark:text-slate-950'
                  : isVideoSelected
                  ? 'bg-sky-100/80 text-sky-900 font-medium dark:bg-sky-900/40 dark:text-sky-200'
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100 dark:bg-slate-950/70 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2">
                {isVideoWatched && !isThisPlaying ? (
                  <Check
                    className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                ) : (
                  <Play
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isThisPlaying
                        ? 'fill-current'
                        : 'text-sky-600 dark:text-sky-400'
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span className="truncate">{video.title}</span>
                <span
                  className={`hidden sm:inline shrink-0 ${
                    isThisPlaying
                      ? 'text-white/80 dark:text-slate-900/80'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  · {video.instructor}
                </span>
              </span>
              <span
                className={`font-mono text-[11px] tabular-nums shrink-0 ${
                  isThisPlaying
                    ? 'text-white/90 dark:text-slate-900'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {video.duration}
              </span>
            </button>
          );
        })}
      </div>

      {/* Inline Video Player right inside this same module when opened */}
      {isActive && isVideoOpen && (
        <div className="mt-3.5">
          <VideoPlayer
            skill={skill}
            activeVideo={activeVideo}
            watchedVideoIds={watchedVideoIds}
            isLearned={isLearned}
            onSelectVideo={(videoId) => onPlayVideo(skill.id, videoId)}
            onToggleVideoWatched={onToggleVideoWatched}
            onToggleLearned={onToggleLearned}
            onMinimize={onMinimizeVideo}
          />
        </div>
      )}

      {/* Footer status row */}
      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800/80">
        <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-400">
          <PlayCircle className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          <span className="font-mono tabular-nums">
            {watchedCount}/{skill.videos.length}{' '}
            {skill.videos.length === 1 ? 'video' : 'videos'} watched
          </span>
        </span>

        <div className="flex items-center gap-3">
          {isActive && isVideoOpen ? (
            <button
              type="button"
              onClick={onMinimizeVideo}
              className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            >
              <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hide video</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onPlayVideo(skill.id, activeVideo.id)}
              className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Video</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
