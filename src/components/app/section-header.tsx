type SectionHeaderProps = {
  title: string;
  action?: string;
};

export function SectionHeader({
  title,
  action,
}: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="font-heading text-2xl text-foreground">
        {title}
      </h2>

      {action && (
        <button className="text-sm text-primary">
          {action}
        </button>
      )}
    </div>
  );
}