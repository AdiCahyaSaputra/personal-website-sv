<script lang="ts">
  import { gsap } from "gsap";
  import { CompassIcon, GlobeSimpleIcon } from "phosphor-svelte";
  import RollText from "@/components/reusable/roll-text.svelte";
  import { PROJECTS } from "$lib/constants/projects";
  import { findTechStack } from "$lib/constants/skill";
  import { projectMorph } from "$lib/state/project-morph.svelte";

  const WorkColumn = {
    Meta: "meta",
    Stack: "stack",
    Cta: "cta",
  } as const;

  type WorkColumn = (typeof WorkColumn)[keyof typeof WorkColumn];

  const PREVIEW_WIDTH = 288;
  const PREVIEW_HEIGHT = 206;
  const COLUMN_GAP = 16;
  const VIEWPORT_MARGIN = 16;

  let hoveredSlug = $state<string | null>(null);
  let previewEl = $state<HTMLDivElement | null>(null);
  let listEl = $state<HTMLUListElement | null>(null);

  let moveX: ((value: number) => void) | null = null;
  let moveY: ((value: number) => void) | null = null;

  const activeSlug = $derived(hoveredSlug ?? projectMorph.returningSlug);

  const activeProject = $derived(
    activeSlug
      ? (PROJECTS.find((project) => project.slug === activeSlug) ?? null)
      : null,
  );

  function findHoveredColumn(
    rowEl: HTMLElement,
    clientX: number,
  ): { col: WorkColumn; rect: DOMRect } | null {
    const ordered: readonly WorkColumn[] = [
      WorkColumn.Meta,
      WorkColumn.Stack,
      WorkColumn.Cta,
    ];

    const entries = ordered
      .map((col) => {
        const el = rowEl.querySelector<HTMLElement>(`[data-work-col="${col}"]`);
        return el ? { col, rect: el.getBoundingClientRect() } : null;
      })
      .filter(
        (entry): entry is { col: WorkColumn; rect: DOMRect } =>
          entry !== null && entry.rect.width > 0,
      );

    if (entries.length === 0) return null;

    const directHit = entries.find(
      ({ rect }) => clientX >= rect.left && clientX <= rect.right,
    );
    if (directHit) return directHit;

    return entries.reduce((closest, candidate) => {
      const closestDist = Math.min(
        Math.abs(clientX - closest.rect.left),
        Math.abs(clientX - closest.rect.right),
      );
      const candidateDist = Math.min(
        Math.abs(clientX - candidate.rect.left),
        Math.abs(clientX - candidate.rect.right),
      );
      return candidateDist < closestDist ? candidate : closest;
    });
  }

  function computeBoundaryAwarePosition({
    clientX,
    clientY,
    rowEl,
  }: {
    clientX: number;
    clientY: number;
    rowEl: HTMLElement;
  }) {
    const previewWidth = previewEl?.offsetWidth || PREVIEW_WIDTH;
    const previewHeight = previewEl?.offsetHeight || PREVIEW_HEIGHT;
    const viewportMaxX = Math.max(
      VIEWPORT_MARGIN,
      window.innerWidth - previewWidth - VIEWPORT_MARGIN,
    );
    const viewportMaxY = Math.max(
      VIEWPORT_MARGIN,
      window.innerHeight - previewHeight - VIEWPORT_MARGIN,
    );

    const listRect = listEl?.getBoundingClientRect();
    const minY = listRect
      ? Math.max(VIEWPORT_MARGIN, listRect.top - 40)
      : VIEWPORT_MARGIN;
    const maxY = listRect
      ? Math.max(
          minY,
          Math.min(viewportMaxY, listRect.bottom - previewHeight + 40),
        )
      : viewportMaxY;

    const defaultY = Math.min(
      maxY,
      Math.max(minY, clientY - previewHeight / 2),
    );

    const active = findHoveredColumn(rowEl, clientX);
    if (!active) {
      return {
        x: Math.min(
          viewportMaxX,
          Math.max(VIEWPORT_MARGIN, clientX - previewWidth / 2),
        ),
        y: defaultY,
      };
    }

    const { col, rect } = active;
    const rightX = rect.right + COLUMN_GAP;
    const leftX = rect.left - COLUMN_GAP - previewWidth;
    const canPlaceRight =
      rightX + previewWidth <= window.innerWidth - VIEWPORT_MARGIN;
    const canPlaceLeft = leftX >= VIEWPORT_MARGIN;

    // Col 1 (meta) -> Col 2 (right); Col 2 (stack) -> Col 3 (right); Col 3 (cta) -> Col 2 (left)
    const preferRight = col !== WorkColumn.Cta;

    if (preferRight && canPlaceRight) {
      return { x: rightX, y: defaultY };
    }
    if (!preferRight && canPlaceLeft) {
      return { x: leftX, y: defaultY };
    }
    if (canPlaceRight) {
      return { x: rightX, y: defaultY };
    }
    if (canPlaceLeft) {
      return { x: leftX, y: defaultY };
    }

    // Narrow desktop fallback: dock cleanly above or below the row without overlapping the column
    const rowRect = rowEl.getBoundingClientRect();
    const aboveY = rowRect.top - COLUMN_GAP - previewHeight;
    const belowY = rowRect.bottom + COLUMN_GAP;
    const fallbackY =
      aboveY >= VIEWPORT_MARGIN
        ? aboveY
        : Math.min(viewportMaxY, Math.max(VIEWPORT_MARGIN, belowY));
    const centeredX = Math.min(
      viewportMaxX,
      Math.max(
        VIEWPORT_MARGIN,
        rowRect.left + (rowRect.width - previewWidth) / 2,
      ),
    );

    return { x: centeredX, y: fallbackY };
  }

  $effect(() => {
    const node = previewEl;
    if (!node) return;

    moveX = gsap.quickTo(node, "x", { duration: 0.32, ease: "power3.out" });
    moveY = gsap.quickTo(node, "y", { duration: 0.28, ease: "power3.out" });

    return () => {
      moveX = null;
      moveY = null;
    };
  });

  function dockPreviewForSlug(slug: string): boolean {
    const rowEl = listEl?.querySelector<HTMLElement>(
      `[data-project-slug="${CSS.escape(slug)}"]`,
    );

    if (!rowEl) return false;

    const rowRect = rowEl.getBoundingClientRect();
    const isRowVisible =
      rowRect.bottom > 0 && rowRect.top < window.innerHeight;

    if (!isRowVisible) return false;

    const metaEl = rowEl.querySelector<HTMLElement>(
      `[data-work-col="${WorkColumn.Meta}"]`,
    );
    const anchorRect = metaEl?.getBoundingClientRect() ?? rowRect;

    positionPreview({
      clientX: anchorRect.left + anchorRect.width / 2,
      clientY: rowRect.top + rowRect.height / 2,
      rowEl,
      immediate: true,
    });

    return true;
  }

  $effect(() => {
    return projectMorph.registerDock(dockPreviewForSlug);
  });

  function positionPreview({
    clientX,
    clientY,
    rowEl,
    immediate,
  }: {
    clientX: number;
    clientY: number;
    rowEl: HTMLElement;
    immediate: boolean;
  }) {
    const node = previewEl;
    if (!node) return;

    const { x, y } = computeBoundaryAwarePosition({ clientX, clientY, rowEl });
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (immediate || reducedMotion || !moveX || !moveY) {
      gsap.set(node, { x, y });
      return;
    }

    moveX(x);
    moveY(y);
  }

  function handleRowEnter(slug: string, event: PointerEvent) {
    if (event.pointerType === "touch") return;
    const rowEl = event.currentTarget;
    if (!(rowEl instanceof HTMLElement)) return;

    const wasHidden = activeSlug === null;
    hoveredSlug = slug;
    positionPreview({
      clientX: event.clientX,
      clientY: event.clientY,
      rowEl,
      immediate: wasHidden,
    });
  }

  function handleRowMove(event: PointerEvent) {
    if (event.pointerType === "touch" || hoveredSlug === null) return;
    const rowEl = event.currentTarget;
    if (!(rowEl instanceof HTMLElement)) return;

    positionPreview({
      clientX: event.clientX,
      clientY: event.clientY,
      rowEl,
      immediate: false,
    });
  }

  function handleListLeave() {
    hoveredSlug = null;
  }
</script>

<section
  id="work"
  aria-labelledby="work-heading"
  class="swiss-shell border-t border-line py-16 sm:py-20 scroll-mt-14"
>
  <div
    class="mb-10 grid grid-cols-1 items-end gap-y-4 md:grid-cols-8 md:gap-x-4"
  >
    <h2
      id="work-heading"
      class="display-type text-[clamp(2.75rem,5.5vw,4.75rem)] text-foreground md:col-span-3 md:col-start-2"
    >
      Work
    </h2>

    <div
      class="flex items-baseline md:col-span-3 md:col-start-5 md:justify-end"
    >
      <span
        class="display-type text-[clamp(2.25rem,4.5vw,4rem)] tabular-nums text-foreground"
      >
        '24<span class="text-accent">-</span>'26
      </span>
    </div>
  </div>

  <div class="grid grid-cols-1 md:grid-cols-8 md:gap-x-4">
    <div class="md:col-span-6 md:col-start-2">
      <ul
        bind:this={listEl}
        onpointerleave={handleListLeave}
        class="divide-y divide-line border-y border-line"
      >
        {#each PROJECTS as project (project.slug)}
          <li
            data-project-slug={project.slug}
            onpointerenter={(event) => handleRowEnter(project.slug, event)}
            onpointermove={handleRowMove}
            class="group/row grid grid-cols-1 items-baseline gap-2.5 py-5 transition-colors hover:bg-surface/60 md:grid-cols-[minmax(0,1.55fr)_minmax(0,1.15fr)_auto] md:gap-6 md:px-3"
          >
            <!-- Column 1: Year + project metadata -->
            <div
              data-work-col={WorkColumn.Meta}
              class="grid grid-cols-1 items-baseline gap-y-2 md:grid-cols-[3.5rem_1fr] md:w-full md:gap-x-4"
            >
              <span
                class="font-mono text-xs font-medium tabular-nums text-accent"
              >
                {project.shortYear}
              </span>

              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <a
                    href={`/work/${project.slug}`}
                    class="text-base font-medium tracking-[-0.02em] text-foreground transition-colors group-hover/row:text-accent"
                  >
                    {project.title}
                  </a>
                  <span
                    class="rounded-full border border-line px-2 py-0.5 text-[11px] font-medium text-muted"
                  >
                    {project.scope}
                  </span>
                </div>
                <p class="mt-1 text-xs leading-relaxed text-muted">
                  {project.summary}
                </p>
              </div>
            </div>

            <!-- Column 2: Tech stack icons -->
            <div
              data-work-col={WorkColumn.Stack}
              class="flex flex-wrap self-center justify-start gap-3 md:justify-center"
              aria-label={`Tech stack for ${project.title}`}
            >
              {#each project.stack as tech (tech)}
                {@const matchedTech = findTechStack(tech)}
                {#if matchedTech}
                  <span
                    class="group/tech relative inline-flex size-7 items-center justify-center"
                    title={tech}
                  >
                    <img
                      src={matchedTech.icon}
                      alt={tech}
                      width="20"
                      height="20"
                      loading="lazy"
                      decoding="async"
                      class={[
                        "size-5 object-contain transition-transform duration-200 group-hover/tech:-translate-y-0.5 motion-reduce:transform-none",
                        matchedTech.invertInLight && "invert dark:invert-0",
                      ]}
                    />
                    <span
                      aria-hidden="true"
                      class="pointer-events-none absolute -top-8 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded border border-line bg-background px-2 py-0.5 text-[11px] font-medium text-foreground opacity-0 shadow-sm transition-opacity duration-150 group-hover/tech:opacity-100"
                    >
                      {tech}
                    </span>
                  </span>
                {:else}
                  <span class="text-xs font-medium text-muted">{tech}</span>
                {/if}
              {/each}
            </div>

            <!-- Column 3: CTA actions -->
            <div
              data-work-col={WorkColumn.Cta}
              class="mt-2 flex w-full flex-col gap-2 self-center text-xs font-medium md:mt-0 md:w-auto md:items-end"
            >
              <a
                href={`/work/${project.slug}`}
                class="group inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-background transition-colors hover:bg-accent hover:text-white md:min-h-7"
              >
                <RollText text="Explore" />
                <CompassIcon size={13} aria-hidden="true" />
              </a>

              {#if project.demoUrl}
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="group inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full border border-line bg-surface/60 px-4 py-2 text-foreground transition-colors hover:border-accent hover:text-accent md:min-h-7"
                >
                  <RollText text="Live" />
                  <GlobeSimpleIcon size={13} aria-hidden="true" />
                </a>
              {/if}
            </div>
          </li>
        {/each}
      </ul>
    </div>
  </div>

  <!-- Column-aware floating project preview (stays outside the hovered column boundary) -->
  <div
    bind:this={previewEl}
    aria-hidden="true"
    class="pointer-events-none fixed left-0 top-0 z-40 hidden will-change-transform md:block"
  >
    <div
      class={[
        "w-[288px] border border-line bg-surface p-2 shadow-2xl transition-[opacity,transform] duration-200 motion-reduce:transition-none",
        activeProject ? "opacity-100 scale-100" : "opacity-0 scale-95",
      ]}
    >
      <div class="relative aspect-[16/10] w-full overflow-hidden bg-background">
        {#each PROJECTS as project (project.slug)}
          <img
            src={project.imgUrl}
            alt=""
            width="1600"
            height="942"
            loading="eager"
            decoding="async"
            style:view-transition-name={activeSlug === project.slug
              ? `project-image-${project.slug}`
              : undefined}
            style:view-transition-class={activeSlug === project.slug
              ? "project-image"
              : undefined}
            class={[
              "absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-200 motion-reduce:transition-none",
              activeSlug === project.slug ? "opacity-100" : "opacity-0",
            ]}
          />
        {/each}
      </div>

      {#if activeProject}
        <div
          class="mt-1.5 flex items-center justify-between px-1 text-[11px] font-medium"
        >
          <span class="text-foreground">{activeProject.title}</span>
          <span class="text-muted">
            {activeProject.platforms} · {activeProject.year}
          </span>
        </div>
      {/if}
    </div>
  </div>
</section>
