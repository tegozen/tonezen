import { showToast } from '@/shared/toast';
import { errorMessage } from '@/shared/lib';
import { useEffect, useState } from 'react';
import type { PropsWithChildren } from 'react';
import { startRuntime } from '../model/runtime';
import { SessionContext } from '@/shared/auth';
import type { SessionState } from '@/shared/auth';
export function SessionProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<SessionState>({ session: null, ready: false });
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let gone = false;
    startRuntime(
      (session) => {
        if (!gone) setState((previous) => ({ ...previous, session, ready: true }));
      },
      (error) => {
        if (!gone) {
          setState((previous) => ({ ...previous, error }));
          showToast({ message: errorMessage(error), tone: 'error' });
        }
      },
    )
      .then((dispose) => {
        if (gone) dispose();
        else cleanup = dispose;
      })
      .catch((error) => {
        if (!gone) {
          showToast({ message: errorMessage(error), tone: 'error' });
          setState({
            session: null,
            ready: true,
            error: error instanceof Error ? error.message : 'Ошибка запуска',
          });
        }
      });
    return () => {
      gone = true;
      cleanup?.();
    };
  }, []);
  return <SessionContext.Provider value={state}>{children}</SessionContext.Provider>;
}
