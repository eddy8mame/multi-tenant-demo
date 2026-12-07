import { useEffect, useState } from 'react';
import { useIdleTimer } from 'react-idle-timer';

import { Button } from '@portals/ui/components/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@portals/ui/components/dialog';

import { formatMinSec, useSecondsLeft } from '../-hooks/useSecondsLeft';
import { keepAliveFn, logoutFn } from '../-operations';

const MINUTE = 60_000;
const PROMPT_BEFORE_IDLE = 2 * MINUTE;
const TIMEOUT = 3 * MINUTE;

function goToLogin() {
  window.location.assign('/login');
}

async function keepAlive() {
  const isAlive = await keepAliveFn().catch(() => true);
  if (!isAlive) goToLogin();
}

async function logout() {
  await logoutFn().catch(() => null);
  goToLogin();
}

export function IdleTimer() {
  const [isWarningOpen, setIsWarningOpen] = useState(false);

  const { activate, getRemainingTime } = useIdleTimer({
    timeout: TIMEOUT,
    promptBeforeIdle: 2 * MINUTE,
    throttle: MINUTE,
    crossTab: true,
    syncTimers: 1000,
    onAction: () => void keepAlive(),
    onPrompt: () => setIsWarningOpen(true),
    onActive: () => setIsWarningOpen(false),
    onIdle: () => void logout(),
  });

  useEffect(() => void keepAlive(), []);

  const stayLoggedIn = () => {
    activate();
    void keepAlive();
  };

  return (
    <>
      <Dialog
        open={isWarningOpen}
        onOpenChange={(open) => {
          if (!open) stayLoggedIn();
        }}
      >
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Still there?</DialogTitle>
            <DialogDescription>
              You'll be logged out in{' '}
              <DialogCountdown getRemainingTime={getRemainingTime} />. Unsaved
              changes will be lost.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='outline' onClick={() => void logout()}>
              Log out
            </Button>
            <Button onClick={stayLoggedIn}>Stay logged in</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function DialogCountdown({
  getRemainingTime,
}: {
  getRemainingTime: () => number;
}) {
  const secondsLeft = useSecondsLeft(
    getRemainingTime,
    PROMPT_BEFORE_IDLE / 1000,
  );
  return (
    <span className='tabular-nums text-red-700'>
      {formatMinSec(secondsLeft)}
    </span>
  );
}
