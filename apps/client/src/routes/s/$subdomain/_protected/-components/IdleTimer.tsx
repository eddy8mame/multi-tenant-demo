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

import { keepAliveFn, logoutFn } from '../-operations';
import { CursorCountdown } from './CursorCountdown';

const MINUTE = 60_000;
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
      <CursorCountdown timeout={TIMEOUT} getRemainingTime={getRemainingTime} />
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
              You'll be logged out in 2 minutes. Unsaved changes will be lost.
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
