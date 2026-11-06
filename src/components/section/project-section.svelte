<script lang="ts">
  import { ArrowUpRightIcon } from "phosphor-svelte";
  import { PROJECTS } from "$lib/constants/projects";
  import { scrollAccordion } from "$lib/animations/project";

  let cursorX = $state(0);
  let cursorY = $state(0);
  let cursorVisible = $state(false);

  function followCursor(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;

    cursorX = event.clientX;
    cursorY = event.clientY;
    cursorVisible = true;
  }

  function hideCursor() {
    cursorVisible = false;
  }
</script>

<svelte:window onblur={hideCursor} />

<section id="work" class="bg-black" aria-label="Selected projects">
  <div class="md:px-10 px-4 pt-32 max-[900px]:pt-12">
    <header class="mb-8 flex justify-center gap-8 max-[900px]:mb-8">
      <h2
        class="mt-8 lg:mt-4 font-heading text-4xl md:text-8xl font-bold md:text-center text-left text-wrap"
      >
        Project That I Proud to Showcase
      </h2>
    </header>

    <div
      class="project-accordion group/projects pb-10 [&.is-animated]:grid [&.is-animated]:grid-cols-2 [&.is-animated]:gap-2 [&.is-animated]:h-[calc(100svh-140px)] [&.is-animated]:max-h-[900px] [&.is-animated]:pb-0"
      {@attach scrollAccordion}
    >
      <div
        class="project-copy hidden group-[.is-animated]/projects:block group-[.is-animated]/projects:relative group-[.is-animated]/projects:min-w-0 group-[.is-animated]/projects:rounded-xl group-[.is-animated]/projects:bg-[#171719]"
        aria-hidden="true"
      >
        {#each PROJECTS as project, index (project.title)}
          <div
            class="project-details group-[.is-animated]/projects:absolute group-[.is-animated]/projects:inset-0 group-[.is-animated]/projects:flex group-[.is-animated]/projects:flex-col group-[.is-animated]/projects:justify-end group-[.is-animated]/projects:p-[clamp(1.5rem,3vw,3rem)] gap-6"
            data-project-details
          >
            <div
              class="project-heading [&_h3]:text-[clamp(3.5rem,6vw,6rem)] [&_h3]:leading-[0.95] [&_h3]:wrap-anywhere"
            >
              <h3 class="font-heading">{project.title}</h3>
              <ul
                class="project-tags flex flex-wrap gap-2 mt-2 text-xs [&_li]:border [&_li]:border-[#ffffff40] [&_li]:rounded-full [&_li]:py-[0.3rem] [&_li]:px-[0.65rem]"
              >
                {#each project.hashtag as tag (tag)}
                  <li>{tag}</li>
                {/each}
              </ul>
            </div>
            <p
              class="project-description max-w-[34ch] text-neutral-300 leading-[1.6]"
            >
              {project.description}
            </p>
          </div>
        {/each}
      </div>

      <div
        class="project-images flex flex-col gap-10 group-[.is-animated]/projects:min-w-0 group-[.is-animated]/projects:gap-2 group-[.is-animated]/projects:h-full"
      >
        {#each PROJECTS as project, index (project.title)}
          <article
            class="project-card group-[.is-animated]/projects:contents"
            aria-labelledby={`project-${index}`}
          >
            <div
              class="project-image relative overflow-hidden aspect-video rounded-xl bg-[#171719] group-[.is-animated]/projects:flex-[0_0_48px] group-[.is-animated]/projects:min-h-0 group-[.is-animated]/projects:aspect-auto"
              data-project-image
            >
              <img
                class="h-full w-full object-cover group-[.is-animated]/projects:absolute group-[.is-animated]/projects:inset-0"
                src={project.imgUrl.replace("/project/", "/project-scenes/")}
                alt={`${project.title} on a 14-inch MacBook Pro in a colored studio scene`}
                width="1400"
                height="1050"
                loading="lazy"
              />
              {#if project.demoUrl}
                <a
                  href={project.demoUrl}
                  onpointerenter={followCursor}
                  onpointermove={followCursor}
                  onpointerleave={hideCursor}
                  onpointercancel={hideCursor}
                  onclick={hideCursor}
                  aria-label={`View ${project.title} demo`}
                  class={[
                    "absolute inset-0 rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white",
                    cursorVisible &&
                      "[@media(hover:hover)_and_(pointer:fine)]:cursor-none",
                  ]}
                ></a>
              {/if}
            </div>
            <div
              class="project-caption py-5 [&_h3]:text-[2.5rem] [&_h3]:leading-none [&_p]:max-w-2xl [&_p]:mt-4 [&_p]:text-neutral-300 [&_p]:leading-[1.6] group-[.is-animated]/projects:absolute group-[.is-animated]/projects:size-px group-[.is-animated]/projects:p-0 group-[.is-animated]/projects:overflow-hidden group-[.is-animated]/projects:[clip-path:inset(50%)] group-[.is-animated]/projects:whitespace-nowrap"
            >
              <h3 id={`project-${index}`} class="font-heading">
                {project.title}
              </h3>
              <ul
                class="project-tags flex flex-wrap gap-2 mt-4 text-xs [&_li]:border [&_li]:border-[#ffffff40] [&_li]:rounded-full [&_li]:py-[0.3rem] [&_li]:px-[0.65rem]"
              >
                {#each project.hashtag as tag (tag)}
                  <li>{tag}</li>
                {/each}
              </ul>
              <p>{project.description}</p>
            </div>
          </article>
        {/each}
      </div>
    </div>
  </div>
</section>

<div
  class={[
    "pointer-events-none fixed left-(--cursor-x) top-(--cursor-y) z-1000 hidden size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-black/10 rounded-full bg-white text-black transition-[opacity,scale] duration-180 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:flex",
    cursorVisible ? "scale-100 opacity-100" : "scale-35 opacity-0",
  ]}
  style:--cursor-x={`${cursorX}px`}
  style:--cursor-y={`${cursorY}px`}
  aria-hidden="true"
>
  <ArrowUpRightIcon size={24} weight="bold" />
</div>
