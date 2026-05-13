import { AppContainer } from '@/components/layout/app-container';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <AppContainer>{children}</AppContainer>
    </main>
  );
}