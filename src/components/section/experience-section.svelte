<script lang="ts">
  import { EDUCATION, EXPERIENCE } from "$lib/constants/experience";
</script>

<section
  id="experience"
  aria-labelledby="experience-heading"
  class="swiss-shell border-t border-line py-16 sm:py-20 scroll-mt-14"
>
  <!-- Staggered Swiss heading echoing bleibtgleich.dev's Awards & Recognitions -->
  <div class="mb-10 grid grid-cols-1 gap-y-3 md:grid-cols-8 md:gap-x-4">
    <h2
      id="experience-heading"
      class="display-type text-[clamp(2.75rem,5.5vw,4.75rem)] leading-[1.04] text-foreground md:col-span-5 md:col-start-3"
    >
      <span class="block">Experience</span>
      <span class="mt-2 block sm:mt-3 md:ml-16">
        <span class="text-accent">&amp;</span> Track Record
      </span>
    </h2>
  </div>

  <!-- Clean hairline tables aligned on columns 2-7 -->
  <div class="grid grid-cols-1 md:grid-cols-8 md:gap-x-4">
    <div class="md:col-span-6 md:col-start-2">
      <p class="mb-2 text-xs font-medium text-muted md:hidden">Exp</p>

      <ol class="divide-y divide-line border-y border-line">
        {#each EXPERIENCE as item, index (`${item.company}-${item.role}`)}
          <li>
            <!-- Mobile editorial hierarchy: Role -> Company -> Monospace period -> Summary -->
            <div class="space-y-1.5 py-4 md:hidden">
              <div
                class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5"
              >
                <h3
                  class="text-[15px] font-semibold tracking-[-0.015em] text-foreground"
                >
                  {item.role}
                </h3>
                <span
                  class={[
                    "font-mono text-[11px] font-medium tabular-nums",
                    item.isCurrent ? "text-accent" : "text-muted",
                  ]}
                >
                  {item.period}
                </span>
              </div>

              <p class="text-[13px] font-medium text-foreground/80">
                {item.company}
                <span class="font-normal text-muted">
                  · {item.location} · {item.type}
                </span>
              </p>

              <p class="pt-0.5 text-xs leading-relaxed text-muted">
                {item.summary}
              </p>
            </div>

            <!-- Desktop Swiss 4-column hairline row -->
            <div
              class="hidden py-3.5 text-[13px] font-medium leading-[1.4] md:grid md:grid-cols-[3.5rem_1.2fr_1.1fr_1.5fr] md:gap-x-4"
            >
              {#if index === 0}
                <span class="text-xs text-muted">Exp</span>
              {:else}
                <span aria-hidden="true"></span>
              {/if}

              <div>
                <span class="text-foreground">{item.company}</span>
                <span class="block text-xs font-normal text-muted">
                  {item.location}
                </span>
              </div>

              <div>
                <span class="text-foreground">{item.role}</span>
                <span class="block text-xs font-normal text-muted">
                  {item.period} · {item.type}
                </span>
              </div>

              <p class="font-normal text-muted">{item.summary}</p>
            </div>
          </li>
        {/each}
      </ol>

      <!-- Education table using dedicated mobile hierarchy + desktop 3-column layout -->
      <p class="mb-2 mt-8 text-xs font-medium text-muted md:hidden">Edu</p>

      <ol
        class="divide-y divide-line border-y border-line md:mt-6 md:border-t-0"
      >
        {#each EDUCATION as edu, index (`${edu.institution}-${edu.degree}`)}
          <li>
            <!-- Mobile editorial hierarchy -->
            <div class="space-y-1.5 py-4 md:hidden">
              <div
                class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5"
              >
                <h3
                  class="text-[15px] font-semibold tracking-[-0.015em] text-foreground"
                >
                  {edu.degree}
                </h3>
                <span
                  class={[
                    "font-mono text-[11px] font-medium tabular-nums",
                    edu.isCurrent ? "text-accent" : "text-muted",
                  ]}
                >
                  {edu.period}
                </span>
              </div>

              <p class="text-[13px] font-medium text-foreground/80">
                {edu.institution}
                <span class="font-normal text-muted">· {edu.location}</span>
              </p>

              <p class="pt-0.5 text-xs leading-relaxed text-muted">
                {edu.note}
              </p>
            </div>

            <!-- Desktop Swiss 4-column hairline row -->
            <div
              class="hidden py-3.5 text-[13px] font-medium leading-[1.4] md:grid md:grid-cols-[3.5rem_1.2fr_1.1fr_1.5fr] md:gap-x-4"
            >
              {#if index === 0}
                <span class="text-xs text-muted">Edu</span>
              {:else}
                <span aria-hidden="true"></span>
              {/if}

              <div>
                <span class="text-foreground">{edu.institution}</span>
                <span class="block text-xs font-normal text-muted">
                  {edu.location}
                </span>
              </div>

              <div>
                <span class="text-foreground">{edu.degree}</span>
                <span class="block text-xs font-normal text-muted tabular-nums">
                  {edu.period}
                </span>
              </div>

              <p class="font-normal text-muted">{edu.note}</p>
            </div>
          </li>
        {/each}
      </ol>
    </div>
  </div>
</section>
