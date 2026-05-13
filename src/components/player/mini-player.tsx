import { Play } from 'lucide-react';

export function MiniPlayer() {
  return (
    <div className="fixed bottom-20 left-0 right-0 z-40">
      <div className="mx-auto max-w-md px-4">
        <div className="overflow-hidden rounded-3xl border border-white/5 bg-surface shadow-2xl">
          {/* Progress */}
          <div className="h-1 bg-white/5">
            <div className="h-full w-1/3 bg-primary" />
          </div>

          <div className="flex items-center gap-4 p-4">
            {/* Thumbnail */}
            <div className="h-14 w-14 rounded-2xl bg-card" />

            {/* Content */}
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-medium text-foreground">
                Morning Technology Briefing
              </h3>

              <p className="text-xs text-muted-foreground">
                2:14 / 10:00
              </p>
            </div>

            {/* Play */}
            <button className="flex h-11 w-11 items-center justify-center rounded-full bg-primary">
              <Play
                className="ml-0.5 h-5 w-5 text-black"
                fill="currentColor"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}