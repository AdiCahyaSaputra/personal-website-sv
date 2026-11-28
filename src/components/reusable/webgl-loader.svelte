<script lang="ts">
  import { untrack } from "svelte";
  import { page } from "$app/state";
  import {
    WebglLoadStage,
    webglReadiness,
  } from "$lib/stores/webgl-readiness.svelte";

  const LoaderPhase = {
    Active: "active",
    Exiting: "exiting",
    Done: "done",
  } as const;

  type LoaderPhase = (typeof LoaderPhase)[keyof typeof LoaderPhase];

  const STRIPS = [0, 1, 2, 3, 4, 5, 6, 7] as const;
  const SAFETY_TIMEOUT_MS = 4500;
  const MIN_DISPLAY_MS = 520;
  const EXIT_DURATION_MS = 620;

  const isHomeRoute = $derived(page.url.pathname === "/");

  let phase = $state<LoaderPhase>(
    page.url.pathname === "/" && !webglReadiness.hasCompletedInitialLoad
      ? LoaderPhase.Active
      : LoaderPhase.Done,
  );
  let displayProgress = $state(0);

  $effect(() => {
    const onHome = isHomeRoute;
    const alreadyDone = untrack(() => webglReadiness.hasCompletedInitialLoad);

    if (!onHome || alreadyDone) {
      phase = LoaderPhase.Done;
      webglReadiness.markCompleted();
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const startedAt = performance.now();
    let rafId = 0;
    let exitTimer: number | undefined;
    let exited = false;

    const triggerExit = () => {
      if (exited) return;
      exited = true;
      displayProgress = 100;
      phase = LoaderPhase.Exiting;
      webglReadiness.markRevealed();

      const duration = prefersReducedMotion ? 180 : EXIT_DURATION_MS;
      exitTimer = window.setTimeout(() => {
        phase = LoaderPhase.Done;
        webglReadiness.markCompleted();
        document.body.style.overflow = previousOverflow;
      }, duration);
    };

    const safetyTimer = window.setTimeout(() => {
      if (!webglReadiness.isCompiled) {
        webglReadiness.setStage(WebglLoadStage.Fallback);
      }
      triggerExit();
    }, SAFETY_TIMEOUT_MS);

    const step = (now: number) => {
      if (exited) return;

      const target = webglReadiness.progress;
      const elapsed = now - startedAt;

      const ceiling = webglReadiness.isCompiled ? 100 : Math.min(96, target);
      const speed = webglReadiness.isCompiled ? 0.18 : 0.08;
      displayProgress += (ceiling - displayProgress) * speed;

      if (Math.abs(ceiling - displayProgress) < 0.45) {
        displayProgress = ceiling;
      }

      const readyToExit =
        webglReadiness.isCompiled &&
        displayProgress >= 99.5 &&
        (prefersReducedMotion || elapsed >= MIN_DISPLAY_MS);

      if (readyToExit) {
        triggerExit();
        return;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
      if (exitTimer !== undefined) {
        window.clearTimeout(exitTimer);
      }
      document.body.style.overflow = previousOverflow;
    };
  });

  const roundedProgress = $derived(
    Math.min(100, Math.max(0, Math.round(displayProgress))),
  );
  const formattedProgress = $derived(String(roundedProgress).padStart(2, "0"));
  const isExiting = $derived(phase === LoaderPhase.Exiting);
</script>

{#if phase !== LoaderPhase.Done}
  <div
    role="status"
    aria-live="polite"
    aria-busy={!isExiting}
    aria-label={`Loading 3D scene: ${roundedProgress}%`}
    class="fixed inset-0 z-110 overflow-hidden"
  >
    <!-- 8-column Swiss curtain backdrop sweeping upward when WebGL compiles -->
    <div
      class="pointer-events-none absolute inset-0 grid grid-cols-4 sm:grid-cols-8"
      aria-hidden="true"
    >
      {#each STRIPS as strip (strip)}
        <div
          class={[
            "relative h-full w-full bg-background will-change-transform",
            isExiting &&
              "animate-[swiss-curtain-out_420ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none motion-reduce:opacity-0 motion-reduce:transition-opacity motion-reduce:duration-150",
          ]}
          style:animation-delay={isExiting ? `${strip * 22}ms` : undefined}
        >
          {#if isExiting}
            <span class="absolute inset-x-0 bottom-0 h-[3px] bg-accent"></span>
          {/if}
        </div>
      {/each}
    </div>

    <!-- Foreground Swiss WebGL telemetry stage -->
    <div
      class={[
        "relative z-10 flex h-full w-full flex-col justify-between transition-[opacity,transform] duration-200 motion-reduce:transition-opacity",
        isExiting
          ? "pointer-events-none -translate-y-2 opacity-0"
          : "translate-y-0 opacity-100",
      ]}
    >
      <!-- Faint masked Swiss coordinate grid -->
      <div
        class="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--line)_1px,transparent_1px),linear-gradient(to_bottom,var(--line)_1px,transparent_1px)] bg-[size:96px_96px] opacity-30 [mask-image:radial-gradient(ellipse_70%_65%_at_50%_50%,black_20%,transparent_100%)]"
        aria-hidden="true"
      ></div>

      <!-- Top micro header -->
      <div
        class="swiss-shell relative z-10 flex items-center justify-between pt-6 text-xs font-medium text-muted"
      >
        <span class="text-foreground">Adi Cahya Saputra</span>
        <span class="font-mono tabular-nums">WebGL · 3D</span>
      </div>

      <!-- Centerpiece: Isometric voxel reticle + large tabular counter -->
      <div
        class="swiss-shell relative z-10 flex flex-col items-center justify-center gap-8"
      >
        <div
          class="relative flex size-24 items-center justify-center"
          aria-hidden="true"
        >
          <svg viewBox="0 0 96 96" class="size-24 text-foreground" fill="none">
            <!-- Outer rotating dashed reticle -->
            <circle
              cx="48"
              cy="48"
              r="42"
              stroke="currentColor"
              stroke-opacity="0.16"
              stroke-dasharray="4 6"
              stroke-width="1"
              class="animate-[footer-orbit-cw_18s_linear_infinite] [transform-box:view-box] [transform-origin:48px_48px] motion-reduce:animate-none"
            />
            <!-- Floating isometric voxel wireframe cube -->
            <g
              class="animate-[loader-voxel-float_2.4s_ease-in-out_infinite] motion-reduce:animate-none"
            >
              <polygon
                points="48,22 70,34 48,46 26,34"
                stroke="currentColor"
                stroke-width="1.25"
                stroke-linejoin="round"
              />
              <polygon
                points="26,34 48,46 48,72 26,60"
                stroke="currentColor"
                stroke-opacity="0.55"
                stroke-width="1.25"
                stroke-linejoin="round"
              />
              <polygon
                points="70,34 48,46 48,72 70,60"
                stroke="currentColor"
                stroke-opacity="0.35"
                stroke-width="1.25"
                stroke-linejoin="round"
              />
            </g>
          </svg>
        </div>

        <div class="w-full max-w-md space-y-4">
          <div class="flex items-baseline justify-between gap-4">
            <span class="text-xs font-medium text-muted">
              {webglReadiness.label}
            </span>
            <span
              class="display-type text-[clamp(3.25rem,8vw,5.25rem)] tabular-nums text-foreground"
            >
              {formattedProgress}<span class="text-accent">%</span>
            </span>
          </div>

          <div class="relative h-px w-full overflow-hidden bg-line">
            <div
              class="h-full w-full origin-left bg-accent will-change-transform"
              style:transform={`scaleX(${displayProgress / 100})`}
            ></div>
          </div>
        </div>
      </div>

      <!-- Bottom status colophon -->
      <div
        class="swiss-shell relative z-10 flex items-center justify-between pb-6 text-xs font-medium text-muted"
      >
        <span>Preparing 3D avatar</span>
        <span class="font-mono tabular-nums">'26</span>
      </div>
    </div>
  </div>
{/if}
