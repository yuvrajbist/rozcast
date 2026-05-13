type TopicCardProps = {
  title: string;
};

export function TopicCard({
  title,
}: TopicCardProps) {
  return (
    <div className="group rounded-3xl border border-white/5 bg-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/20">
      <div className="space-y-4">
        <div className="h-12 w-12 rounded-2xl bg-primary/10" />

        <div>
          <h3 className="text-sm font-medium text-foreground">
            {title}
          </h3>

          <p className="mt-1 text-xs text-muted-foreground">
            Daily AI-generated briefing
          </p>
        </div>
      </div>
    </div>
  );
}