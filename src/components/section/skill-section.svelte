<script lang="ts">
  import RollText from "@/components/reusable/roll-text.svelte";
  import {
    SKILL_GROUPS,
    TECH_STACKS,
    type SkillGroup,
  } from "$lib/constants/skill";
  import { PROJECTS } from "$lib/constants/projects";

  let selectedGroup = $state<SkillGroup | null>(null);

  const visibleSkills = $derived(
    selectedGroup === null
      ? TECH_STACKS
      : TECH_STACKS.filter((skill) => skill.group === selectedGroup),
  );

  const projectTitles = new Map(
    PROJECTS.map((project) => [project.slug, project.title]),
  );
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
      class="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium md:col-span-3 md:col-start-5 md:justify-end"
      role="group"
      aria-label="Filter stack by category"
    >
      <button
        type="button"
        aria-pressed={selectedGroup === null}
        onclick={() => (selectedGroup = null)}
        class={[
          "group border-b py-1 transition-colors",
          selectedGroup === null
            ? "border-accent text-foreground"
            : "border-transparent text-muted hover:text-foreground",
        ]}
      >
        <RollText text="All" />
      </button>

      {#each SKILL_GROUPS as group (group)}
        <span class="text-line" aria-hidden="true">/</span>
        <button
          type="button"
          aria-pressed={selectedGroup === group}
          onclick={() =>
            (selectedGroup = selectedGroup === group ? null : group)}
          class={[
            "group border-b py-1 transition-colors",
            selectedGroup === group
              ? "border-accent text-foreground"
              : "border-transparent text-muted hover:text-foreground",
          ]}
        >
          <RollText text={group} />
        </button>
      {/each}
    </div>
  </div>

  <p class="sr-only" aria-live="polite">
    Showing {visibleSkills.length} tools{selectedGroup
      ? ` in ${selectedGroup}`
      : ""}.
  </p>

  <div class="grid grid-cols-1 md:grid-cols-8 md:gap-x-4">
    <ul
      class="grid grid-cols-2 border-t border-line sm:grid-cols-4 md:col-span-6 md:col-start-2 lg:grid-cols-5"
      aria-label="Technology stack"
    >
      {#each visibleSkills as skill (skill.name)}
        <li
          class="flex flex-col justify-start gap-2 border-b border-line py-3.5 pr-4"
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
  </div>
</section>
