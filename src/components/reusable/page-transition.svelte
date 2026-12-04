<script lang="ts">
  import { tick } from "svelte";
  import { onNavigate } from "$app/navigation";
  import { projectMorph } from "$lib/state/project-morph.svelte";

  const TransitionPhase = {
    Idle: "idle",
    Covering: "covering",
    Revealing: "revealing",
  } as const;

  type TransitionPhase =
    (typeof TransitionPhase)[keyof typeof TransitionPhase];

  const STRIPS = [0, 1, 2, 3, 4, 5, 6, 7] as const;
  const COVER_MS = 230;
  const REVEAL_MS = 250;

  let phase = $state<TransitionPhase>(TransitionPhase.Idle);

  function wait(ms: number) {
    return new Promise<void>((resolve) => {
      window.setTimeout(resolve, ms);
    });
  }

  function extractProjectSlug(pathname: string | undefined): string | null {
    if (!pathname || !pathname.startsWith("/work/")) return null;

    const slug = pathname.slice("/work/".length).replace(/\/$/, "");
    return slug || null;
  }

  onNavigate((navigation) => {
    const fromPath = navigation.from?.url.pathname;
    const toPath = navigation.to?.url.pathname;
    const toHash = navigation.to?.url.hash ?? "";
    const isSameRoute = !toPath || fromPath === toPath;

    if (isSameRoute) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) return;

    const returningSlug = extractProjectSlug(fromPath);
    const isProjectForward = fromPath === "/" && toPath.startsWith("/work/");
    const isReturningToWork =
      toHash === "#work" || (navigation.type === "popstate" && toHash === "");
    const isProjectReturn =
      returningSlug !== null && toPath === "/" && isReturningToWork;
    const shouldMorphProjectPreview =
      (isProjectForward || isProjectReturn) &&
      typeof document.startViewTransition === "function";

    if (shouldMorphProjectPreview) {
      return new Promise<void>((resolve) => {
        const transition = document.startViewTransition(async () => {
          if (isProjectReturn && returningSlug) {
            projectMorph.beginReturn(returningSlug);
          }

          resolve();
          await navigation.complete;

          if (isProjectReturn && returningSlug) {
            const docked = projectMorph.dockReturningPreview();

            if (!docked) {
              projectMorph.clearReturn(returningSlug);
              await tick();
            }
          }
        });

        if (isProjectReturn && returningSlug) {
          void transition.finished
            .catch(() => {})
            .finally(() => {
              projectMorph.clearReturn(returningSlug);
            });
        }
      });
    }

    return new Promise<void>((resolve) => {
      phase = TransitionPhase.Covering;

      void wait(COVER_MS).then(() => {
        resolve();

        void navigation.complete.then(async () => {
          phase = TransitionPhase.Revealing;
          await wait(REVEAL_MS);
          phase = TransitionPhase.Idle;
        });
      });
    });
  });

  const isVisible = $derived(phase !== TransitionPhase.Idle);
</script>

{#if isVisible}
  <div
    class="pointer-events-none fixed inset-0 z-100 grid grid-cols-4 sm:grid-cols-8"
    aria-hidden="true"
  >
    {#each STRIPS as strip (strip)}
      <div
        class={[
          "relative h-full w-full bg-foreground will-change-transform dark:border-r dark:border-line/50 dark:bg-surface dark:last:border-r-0",
          phase === TransitionPhase.Covering
            ? "animate-[swiss-curtain-in_170ms_cubic-bezier(0.22,1,0.36,1)_both]"
            : "animate-[swiss-curtain-out_180ms_cubic-bezier(0.22,1,0.36,1)_both]",
        ]}
        style:animation-delay={`${strip * 14}ms`}
      >
        <span class="absolute inset-x-0 top-0 h-[3px] bg-accent"></span>
      </div>
    {/each}
  </div>
{/if}
