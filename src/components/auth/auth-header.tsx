import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';

type AuthHeaderProps = {
  title: string;
  description: string;
};

export function AuthHeader({
  title,
  description,
}: AuthHeaderProps) {
  return (
    <div className="space-y-3 text-center">
      <div className="inline-flex rounded-full border border-border bg-background px-4 py-2 text-xs text-muted-foreground">
        Rozcast
      </div>

      <Heading className="text-4xl">
        {title}
      </Heading>

      <Text className="mx-auto max-w-sm">
        {description}
      </Text>
    </div>
  );
}