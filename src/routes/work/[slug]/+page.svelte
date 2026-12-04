<script lang="ts">
  import {
    ArrowLeftIcon,
    ArrowRightIcon,
    ArrowUpRightIcon,
  } from "phosphor-svelte";
  import RollText from "@/components/reusable/roll-text.svelte";
  import ContactSection from "@/components/section/contact-section.svelte";
  import { findTechStack } from "$lib/constants/skill";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();
  const project = $derived(data.project);
  const nextProject = $derived(data.nextProject);
</script>

<svelte:head>
  <title>{project.title} · Adi Cahya Saputra</title>
  <meta name="description" content={project.summary} />
</svelte:head>

<main id="main" tabindex="-1" class="relative overflow-x-clip bg-background">
  <article class="swiss-shell pb-16 pt-20 sm:pb-20 sm:pt-24">
    <div class="grid grid-cols-1 gap-y-6 md:grid-cols-8 md:gap-x-4">
      <div class="md:col-span-5 md:col-start-2">
        <h1
          class="display-type text-[clamp(3rem,6.5vw,5.25rem)] text-foreground"
        >
          {project.title}<span class="text-accent">.</span>
        </h1>

        <p class="mt-4 max-w-[54ch] text-base font-medium leading-[1.45] text-muted">
          {project.summary}
        </p>
      </div>

      <div
        class="flex flex-col items-start justify-between gap-4 border-t border-line pt-4 text-xs font-medium md:col-span-2 md:col-start-7 md:items-end md:border-t-0 md:pt-2"
      >
        <div class="space-y-0.5 md:text-right">
          <p class="text-foreground">{project.scope} · {project.year}</p>
          <p class="text-muted">{project.role}</p>
          <p class="text-muted">{project.platforms}</p>
        </div>

        {#if project.demoUrl}
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="group inline-flex min-h-9 w-fit items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-accent-hover"
          >
            <RollText text="Visit live site" />
            <ArrowUpRightIcon size={13} aria-hidden="true" />
          </a>
        {/if}
      </div>
    </div>

    <div class="mt-8 border border-line bg-surface p-3 sm:p-6">
      <img
        src={project.imgUrl}
        alt={project.alt}
        width="1600"
        height="942"
        style:view-transition-name={`project-image-${project.slug}`}
        style:view-transition-class="project-image"
        class="aspect-[16/10] w-full object-cover object-top"
      />
    </div>

    <div class="mt-10 grid grid-cols-1 gap-y-8 md:grid-cols-8 md:gap-x-4">
      <div class="space-y-8 md:col-span-4 md:col-start-2">
        <section aria-labelledby="overview-heading" class="space-y-2.5">
          <h2 id="overview-heading" class="text-lg font-medium text-foreground">
            Overview
          </h2>
          <p class="max-w-[60ch] text-sm leading-relaxed text-muted">
            {project.description}
          </p>
        </section>

        <section
          aria-labelledby="built-heading"
          class="space-y-2.5 border-t border-line pt-6"
        >
          <h2 id="built-heading" class="text-lg font-medium text-foreground">
            What I built
          </h2>
          <ul class="space-y-2 text-sm leading-relaxed text-muted">
            {#each project.builtHighlights as item (item)}
              <li class="flex gap-2.5">
                <span
                  class="mt-2 size-1.5 shrink-0 rounded-full bg-accent"
                  aria-hidden="true"
                ></span>
                <span>{item}</span>
              </li>
            {/each}
          </ul>
        </section>

        <section
          aria-labelledby="deep-dive-heading"
          class="space-y-2.5 border-t border-line pt-6"
        >
          <h2 id="deep-dive-heading" class="text-lg font-medium text-foreground">
            Engineering breakdown
          </h2>
          <p class="max-w-[60ch] text-sm leading-relaxed text-muted">
            {project.deepDivePrompt}
          </p>
        </section>
      </div>

      <aside
        class="space-y-5 border-t border-line pt-6 text-xs font-medium md:col-span-2 md:col-start-6 md:border-l md:border-t-0 md:pl-5 md:pt-0"
      >
        <div>
          <h2 class="text-foreground">Stack</h2>
          <ul
            class="mt-3 flex flex-wrap items-center gap-3"
            aria-label={`Tech stack for ${project.title}`}
          >
            {#each project.stack as tech (tech)}
              {@const matchedTech = findTechStack(tech)}
              <li>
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
                  <span class="rounded-full border border-line px-2.5 py-1 text-muted">
                    {tech}
                  </span>
                {/if}
              </li>
            {/each}
          </ul>
        </div>

        <dl class="space-y-2 border-t border-line pt-4">
          <div class="flex justify-between gap-4">
            <dt class="text-muted">Context</dt>
            <dd class="text-foreground">{project.scope}</dd>
          </div>
          <div class="flex justify-between gap-4">
            <dt class="text-muted">Role</dt>
            <dd class="text-foreground">{project.role}</dd>
          </div>
          <div class="flex justify-between gap-4">
            <dt class="text-muted">Year</dt>
            <dd class="font-mono tabular-nums text-accent">{project.year}</dd>
          </div>
        </dl>
      </aside>
    </div>

    <div
      class="mt-14 grid grid-cols-1 items-center gap-4 border-t border-line pt-6 text-xs font-medium md:grid-cols-8 md:gap-x-4"
    >
      <a
        href="/#work"
        class="group inline-flex min-h-9 items-center gap-1.5 text-muted hover:text-foreground md:col-span-3 md:col-start-2"
      >
        <ArrowLeftIcon size={13} aria-hidden="true" />
        <RollText text="Back to work" />
      </a>

      <div class="flex md:col-span-3 md:col-start-5 md:justify-end">
        <a
          href={`/work/${nextProject.slug}`}
          class="group inline-flex min-h-9 items-center gap-2 text-foreground hover:text-accent"
        >
          <span class="text-muted">Next:</span>
          <RollText text={nextProject.title} />
          <ArrowRightIcon size={13} class="text-accent" aria-hidden="true" />
        </a>
      </div>
    </div>
  </article>
</main>

<ContactSection />
