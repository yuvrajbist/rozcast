import { cn } from '@/lib/utils';

type AppContainerProps = {
  children: React.ReactNode;
  className?: string;
};

export function AppContainer({
  children,
  className,
}: AppContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full max-w-md px-4',
        className
      )}
    >
      {children}
    </div>
  );
}