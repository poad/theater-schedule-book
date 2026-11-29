import { neon } from './client';

import type { JSX } from '@solidjs/web';
import { type Accessor, createContext, createSignal, onSettled } from 'solid-js';

type AuthSession = NonNullable<Awaited<ReturnType<typeof neon.auth.getSession>>['data']['session']>;

export const NeonSessionContext = createContext<Accessor<AuthSession | undefined>>(() => undefined);
export const NeonSessionClearContext = createContext<() => void>();
export const NeonSessionLoadingContext = createContext<Accessor<boolean>>(() => false);

export function NeonSessionProvider(props: { children: JSX.Element }) {
  const [session, setSession] = createSignal<AuthSession>();
  const [isLoading, setIsLoading] = createSignal(true);

  onSettled(() => {
    const {
      data: { subscription },
    } = neon.auth.onAuthStateChange((_event, session) => {
      setSession(session ?? undefined);
    });

    let active = true;
    void neon.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          console.error('Failed to restore Neon Auth session:', error.message);
        }
        if (active) setSession(data.session ?? undefined);
      })
      .catch((error: unknown) => {
        if (active) console.error('Failed to restore Neon Auth session:', error);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  });

  return (
    <NeonSessionContext value={session}>
      <NeonSessionClearContext value={() => setSession(undefined)}>
        <NeonSessionLoadingContext value={isLoading}>
          {props?.children ?? <></>}
        </NeonSessionLoadingContext>
      </NeonSessionClearContext>
    </NeonSessionContext>
  );
}

export default NeonSessionProvider;
