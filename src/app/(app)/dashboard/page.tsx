import { AppContainer } from '@/components/layout/app-container';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { LogoutButton } from '@/components/auth/logout-button';

export default function DashboardPage() {
  return (
    <AppContainer className="py-10">
      <div className="space-y-4">
        <Heading>
          Good morning.
        </Heading>

        <Text className="text-base">
          Your AI-generated morning briefing
          will appear here.
        </Text>

        <LogoutButton />
      </div>
    </AppContainer>
  );
}