import { cn } from '@/lib/utils';

type AuthCardProps = {
  children: React.ReactNode;
  className?: string;
};

export function AuthCard({
  children,
  className,
}: AuthCardProps) {
  return (
    <div
      className={cn(
        'rounded-[2rem] border border-white/5 bg-surface p-6 shadow-2xl sm:p-8',
        className
      )}
    >
      {children}
    </div>
  );
}
