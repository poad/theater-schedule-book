import { neon, NeonSessionClearContext } from '../neon';
import { ErrorAlert } from '../ui';

import { useNavigate } from '@solidjs/router';
import { Show, createSignal, useContext } from 'solid-js';
import { Button } from 'terracotta/button';

export function SignOutButton() {
  const [errors, setErrors] = createSignal<Error>();
  const clearSession = useContext(NeonSessionClearContext);
  const navigate = useNavigate();

  async function handleClick() {
    setErrors(undefined);
    try {
      const response = await neon.auth.signOut();
      if (response?.error) {
        setErrors(response.error);
        return;
      }
      if (!clearSession) throw new Error('Neon session provider is unavailable.');
      clearSession();
      void navigate('/', { replace: true });
    } catch (error) {
      setErrors(error instanceof Error ? error : new Error(String(error)));
    }
  }

  return (
    <div>
      <Button
        onClick={() => {
          void handleClick();
        }}
        class="py-2 px-4 rounded-md no-underline bg-green-500 text-white text-xs  hover:bg-btn-background-hover"
      >
        Sign out
      </Button>
      <Show when={errors()}>
        <ErrorAlert title="Failed to Sign Out">{errors()?.message}</ErrorAlert>
      </Show>
    </div>
  );
}
