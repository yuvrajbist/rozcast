import { signOut } from '@/features/auth/actions';

import { Button } from '@/components/ui/button';

export function LogoutButton() {
  return (
    <form action={signOut}>
      <Button
        type="submit"
        variant="outline"
      >
        Logout
      </Button>
    </form>
  );
}