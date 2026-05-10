import { cn } from '@/lib/utils';

type HeadingProps = {
  children: React.ReactNode;
  className?: string;
};

export function Heading({ children, className }: HeadingProps) {
  return (
    <h1
      className={cn(
        'font-heading text-4xl leading-tight tracking-tight text-foreground',
        className
      )}
    >
      {children}
    </h1>
  );
}