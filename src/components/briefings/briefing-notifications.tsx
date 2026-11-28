'use client';

import { Bell } from 'lucide-react';
import Link from 'next/link';
import { Popover } from 'radix-ui';
import { useState } from 'react';
import useSWR from 'swr';

import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';

async function getNotifications([, userId]: readonly [string, string]) {
  const { data, error } = await createClient().from('briefing_notifications')
    .select('briefing_id, title, created_at, read_at')
    .eq('user_id', userId)
    .order('read_at', { ascending: false, nullsFirst: true })
    .order('created_at', { ascending: false })
    .order('briefing_id')
    .limit(20);

  if (error) throw error;
  return data;
}

export function BriefingNotifications({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false);
  const [readError, setReadError] = useState(false);
  const { data, error, isLoading, mutate } = useSWR(
    ['briefing-notifications', userId] as const,
    getNotifications,
    { refreshInterval: 30_000 },
  );
  const unread = data?.some((notification) => !notification.read_at);

  async function markRead(briefingId: string) {
    try {
      const { error } = await createClient().from('briefing_notifications')
        .update({ read_at: new Date().toISOString() })
        .eq('briefing_id', briefingId)
        .eq('user_id', userId)
        .is('read_at', null);
      if (error) throw error;
      await mutate();
    } catch {
      setReadError(true);
    }
  }

  return (
    <Popover.Root open={open} onOpenChange={(nextOpen) => {
      setOpen(nextOpen);
      if (nextOpen) void mutate();
    }}>
      <Popover.Trigger asChild>
        <Button variant="ghost" size="icon" className="relative text-premium"
          aria-label={unread ? 'Notifications, unread briefings' : 'Notifications'}>
          <Bell aria-hidden="true" />
          {unread && <span aria-hidden="true" className="absolute top-1.5 right-1.5 size-2 rounded-full bg-premium" />}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          collisionPadding={12}
          aria-label="Briefing notifications"
          className="z-50 grid max-h-[var(--radix-popover-content-available-height)] w-80 max-w-[calc(100vw-1.5rem)] gap-3 overflow-y-auto rounded-xl bg-popover p-4 text-sm text-popover-foreground shadow-lg ring-1 ring-foreground/10"
        >
          <h2 className="font-heading text-base font-medium">Notifications</h2>
          {readError && <p role="alert">Could not mark a notification as read. Open it again to retry.</p>}
          {isLoading && <p role="status">Loading notifications…</p>}
          {error && !data && <p role="alert">Could not load notifications.</p>}
          {data?.length === 0 && <p>No briefing notifications yet.</p>}
          {!!data?.length && (
            <ul className="space-y-2">
              {data.map((notification) => (
                <li key={notification.briefing_id}>
                  <Link href={`/player?id=${notification.briefing_id}`}
                    className="block rounded-lg border border-border p-3 hover:bg-muted"
                    onClick={() => {
                      setReadError(false);
                      setOpen(false);
                      if (!notification.read_at) void markRead(notification.briefing_id);
                    }}>
                    <span className="block font-medium">{notification.title} is ready</span>
                    <span className="text-xs text-muted-foreground">
                      {!notification.read_at && 'New · '}
                      <time dateTime={notification.created_at}>
                        {new Date(notification.created_at).toLocaleDateString(undefined, {
                          month: 'short', day: 'numeric',
                        })}
                      </time>
                      {' · Open player'}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
