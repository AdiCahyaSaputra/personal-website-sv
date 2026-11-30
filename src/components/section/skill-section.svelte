<script lang="ts">
  import { fade } from "svelte/transition";
  import { cubicOut } from "svelte/easing";
  import RollText from "@/components/reusable/roll-text.svelte";
  import {
    SKILL_GROUPS,
    TECH_STACKS,
    type SkillGroup,
  } from "$lib/constants/skill";
  import { PROJECTS } from "$lib/constants/projects";

  let selectedGroup = $state<SkillGroup | null>(null);
  let hasInteracted = $state(false);
  let gridHostEl = $state<HTMLDivElement | null>(null);
  let allListEl = $state<HTMLUListElement | null>(null);
  let filterGroupEl = $state<HTMLDivElement | null>(null);

  let lockedMinHeight = $state<number | null>(null);
  let indicatorStyle = $state({ x: 0, y: 0, width: 0, ready: false });
  let prefersReducedMotion = $state(false);

  const visibleSkills = $derived(
    selectedGroup === null
      ? TECH_STACKS
      : TECH_STACKS.filter((skill) => skill.group === selectedGroup),
  );

  const activeFilterKey = $derived(selectedGroup ?? "all");

  const projectTitles = new Map(
    PROJECTS.map((project) => [project.slug, project.title]),
  );

  function selectGroup(nextGroup: SkillGroup | null) {
    if (selectedGroup === nextGroup) return;
    hasInteracted = true;
    selectedGroup = nextGroup;
  }

  $effect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    prefersReducedMotion = media.matches;

    const handleChange = () => {
      prefersReducedMotion = media.matches;
    };

    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  });

  // Lock min-height to the full "All" grid so filtering causes zero layout shift
  $effect(() => {
    const listNode = allListEl;
    const hostNode = gridHostEl;
    if (!listNode || !hostNode || selectedGroup !== null) return;

    const measure = () => {
      const measured = Math.ceil(listNode.getBoundingClientRect().height);
      if (measured > 0) {
        lockedMinHeight = measured;
      }
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(listNode);
    return () => observer.disconnect();
  });

  // Reset locked height only if horizontal viewport width crosses responsive grid columns
  $effect(() => {
    let lastWidth = window.innerWidth;

    const handleResize = () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      if (selectedGroup !== null) {
        lockedMinHeight = null;
      }
    };

    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  });

  // Glide the active red underline smoothly across category tabs
  $effect(() => {
    const container = filterGroupEl;
    const key = activeFilterKey;
    if (!container) return;

    const activeBtn = container.querySelector<HTMLButtonElement>(
      `[data-filter-key="${CSS.escape(key)}"]`,
    );
    if (!activeBtn) return;

    const updateIndicator = () => {
      const containerRect = container.getBoundingClientRect();
      const btnRect = activeBtn.getBoundingClientRect();
      indicatorStyle = {
        x: btnRect.left - containerRect.left,
        y: btnRect.bottom - containerRect.top - 1,
        width: btnRect.width,
        ready: true,
      };
    };

    updateIndicator();

    const observer = new ResizeObserver(updateIndicator);
    [container, activeBtn].forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  });
</script>

<section
  id="stack"
  aria-labelledby="stack-heading"
  class="swiss-shell border-t border-line py-16 sm:py-20 scroll-mt-14"
>
  <div
    class="mb-8 grid grid-cols-1 items-end gap-y-4 md:grid-cols-8 md:gap-x-4"
  >
    <h2
      id="stack-heading"
      class="display-type text-[clamp(2.5rem,5vw,4.25rem)] text-foreground md:col-span-3 md:col-start-2"
    >
      Stack <span class="text-accent">&amp;</span> Tools
    </h2>

    <div
      bind:this={filterGroupEl}
      class="relative flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium md:col-span-3 md:col-start-5 md:justify-end"
      role="group"
      aria-label="Filter stack by category"
    >
      <button
        type="button"
        data-filter-key="all"
        aria-pressed={selectedGroup === null}
        onclick={() => selectGroup(null)}
        class={[
          "group border-b py-1 transition-colors",
          selectedGroup === null
            ? indicatorStyle.ready
              ? "border-transparent text-foreground"
              : "border-accent text-foreground"
            : "border-transparent text-muted hover:text-foreground",
        ]}
      >
        <RollText text="All" />
      </button>

      {#each SKILL_GROUPS as group (group)}
        <span class="text-line" aria-hidden="true">/</span>
        <button
          type="button"
          data-filter-key={group}
          aria-pressed={selectedGroup === group}
          onclick={() => selectGroup(selectedGroup === group ? null : group)}
          class={[
            "group border-b py-1 transition-colors",
            selectedGroup === group
              ? indicatorStyle.ready
                ? "border-transparent text-foreground"
                : "border-accent text-foreground"
              : "border-transparent text-muted hover:text-foreground",
          ]}
        >
          <RollText text={group} />
        </button>
      {/each}

      <!-- Smooth GPU-gliding active category underline (handles wrapped lines on mobile) -->
      {#if indicatorStyle.ready}
        <span
          aria-hidden="true"
          class="pointer-events-none absolute left-0 top-0 h-0.75 rounded-full bg-accent transition-[transform,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none"
          style:width={`${indicatorStyle.width}px`}
          style:transform={`translate3d(${indicatorStyle.x}px, ${indicatorStyle.y}px, 0)`}
        ></span>
      {/if}
    </div>
  </div>

  <p class="sr-only" aria-live="polite">
    Showing {visibleSkills.length} tools{selectedGroup
      ? ` in ${selectedGroup}`
      : ""}.
  </p>

  <div class="grid grid-cols-1 md:grid-cols-8 md:gap-x-4">
    <!-- Single-cell overlap stage with locked min-height prevents vertical layout shift -->
    <div
      bind:this={gridHostEl}
      class="grid grid-cols-1 items-start border-t border-line md:col-span-6 md:col-start-2"
      style:min-height={lockedMinHeight ? `${lockedMinHeight}px` : undefined}
    >
      {#key activeFilterKey}
        <ul
          bind:this={allListEl}
          in:fade={{
            duration: prefersReducedMotion || !hasInteracted ? 0 : 220,
            delay: prefersReducedMotion || !hasInteracted ? 0 : 60,
            easing: cubicOut,
          }}
          out:fade={{
            duration: prefersReducedMotion ? 0 : 140,
            easing: cubicOut,
          }}
          class="col-start-1 row-start-1 grid grid-cols-2 content-start sm:grid-cols-4 lg:grid-cols-5"
          aria-label="Technology stack"
        >
          {#each visibleSkills as skill, index (skill.name)}
            <li
              style:animation-delay={hasInteracted
                ? `${Math.min(index, 12) * 18}ms`
                : undefined}
              class={[
                "flex flex-col justify-start gap-2 border-b border-line py-3.5 pr-4",
                hasInteracted &&
                  "animate-[stack-item-in_260ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none",
              ]}
            >
              <div class="flex items-center gap-2.5">
                <img
                  src={skill.icon}
                  alt=""
                  width="18"
                  height="18"
                  loading="lazy"
                  decoding="async"
                  class={[
                    "size-[18px] shrink-0 object-contain",
                    skill.invertInLight && "invert dark:invert-0",
                  ]}
                />
                <span class="text-[13px] font-medium text-foreground">
                  {skill.name}
                </span>
              </div>

              {#if skill.projectSlugs && skill.projectSlugs.length > 0}
                <div
                  class="flex flex-wrap items-center gap-x-2 gap-y-0.5 pl-[28px]"
                >
                  {#each skill.projectSlugs as slug (slug)}
                    {@const label = projectTitles.get(slug)}
                    {#if label}
                      <a
                        href={`/work/${slug}`}
                        class="inline-flex items-center gap-1 text-[11px] font-medium text-muted transition-colors hover:text-accent"
                      >
                        <span
                          class="size-1 rounded-full bg-accent"
                          aria-hidden="true"
                        ></span>
                        {label}
                      </a>
                    {/if}
                  {/each}
                </div>
              {:else}
                <span class="pl-[28px] text-[11px] text-muted">
                  {skill.group}
                </span>
              {/if}
            </li>
          {/each}
        </ul>
      {/key}
    </div>
  </div>
</section>
