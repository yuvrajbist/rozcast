import { cn } from '@/lib/utils';

type TextProps = {
  children: React.ReactNode;
  className?: string;
};

export function Text({ children, className }: TextProps) {
  return (
    <p
      className={cn(
        'text-sm leading-relaxed text-muted-foreground',
        className
      )}
    >
      {children}
    </p>
  );
}