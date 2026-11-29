import { SignOutButton } from '../../auth';
import { neon, NeonSessionContext, NeonSessionLoadingContext } from '../../neon';

import { Show, createSignal, useContext } from 'solid-js';

function Menu() {
  const session = useContext(NeonSessionContext);
  const isLoading = useContext(NeonSessionLoadingContext);
  const [signInError, setSignInError] = createSignal<string>();
  const [signingIn, setSigningIn] = createSignal(false);

  async function signInWithMicrosoft(event: Event) {
    event.preventDefault();
    setSignInError(undefined);
    setSigningIn(true);
    try {
      const { error } = await neon.auth.signInWithOAuth({
        // Neon Auth uses Better Auth's provider id; the Supabase adapter types only list "azure".
        provider: 'microsoft' as Parameters<typeof neon.auth.signInWithOAuth>[0]['provider'],
        options: {
          redirectTo: window.location.origin,
          scopes: 'email offline_access',
        },
      });
      if (error) {
        setSignInError(error.message);
        setSigningIn(false);
      }
      // 認証フロー（リダイレクト／ポップアップ）は signInWithOAuth 側で処理されるため、
      // 成功時は signingIn を false に戻さない。ボタンが一瞬元に戻るのを防ぐ。
    } catch (error) {
      setSignInError(error instanceof Error ? error.message : String(error));
      setSigningIn(false);
    }
  }

  return (
    <Show
      when={session()}
      fallback={
        <div>
          <button
            type="button"
            class="py-2 px-4 rounded-md no-underline bg-green-500 text-white text-xs hover:bg-btn-background-hover disabled:opacity-50"
            disabled={signingIn() || isLoading()}
            onClick={(event) => void signInWithMicrosoft(event)}
          >
            {signingIn() || isLoading() ? 'Signing in…' : 'Sign in'}
          </button>
          <Show when={signInError()}>
            <p role="alert" class="mt-2 text-sm text-red-500">
              {signInError()}
            </p>
          </Show>
        </div>
      }
    >
      <>
        <div class="flex items-center gap-4">
          <a target="_self" href="/schedules">
            All Schedules
          </a>
          <a target="_self" href="/titles">
            Titles
          </a>
          <a target="_self" href="/theaters">
            Theaters
          </a>
          <a target="_self" href="/title">
            Add title
          </a>
          <a target="_self" href="/actors">
            Actors
          </a>
          <SignOutButton />
        </div>
      </>
    </Show>
  );
}

export function Header() {
  return (
    <nav class="w-full flex justify-center border-b border-b-foreground/10 h-16">
      <div class="w-full max-w-4xl flex justify-between items-center p-3 text-sm text-foreground">
        <div />
        <div>
          <Menu />
        </div>
      </div>
    </nav>
  );
}

export default Header;
