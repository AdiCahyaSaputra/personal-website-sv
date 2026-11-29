<script lang="ts">
  import { gsap } from "gsap";
  import {
    DownloadSimpleIcon,
    EnvelopeSimpleIcon,
    GithubLogoIcon,
    LinkedinLogoIcon,
  } from "phosphor-svelte";
  import MinecraftBust from "@/components/scene/minecraft-bust.svelte";
  import RollText from "@/components/reusable/roll-text.svelte";
  import { CONTACTS, ContactKind, RESUME_URL } from "$lib/constants/contact";
  import { getYearsOfExperience } from "$lib/constants/experience";
  import { webglReadiness } from "$lib/stores/webgl-readiness.svelte";

  const yearsOfExperience = getYearsOfExperience();

  const socialContacts = CONTACTS.filter(
    (contact) => contact.kind !== ContactKind.Resume,
  );

  let heroEl = $state<HTMLElement | null>(null);
  let hasAnimatedHero = false;

  $effect(() => {
    const node = heroEl;
    const shouldReveal = webglReadiness.isRevealed;
    if (!node || !shouldReveal || hasAnimatedHero) return;

    hasAnimatedHero = true;
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lines = node.querySelectorAll<HTMLElement>("[data-reveal-line]");
      if (lines.length === 0) return;

      gsap.from(lines, {
        yPercent: 105,
        duration: 0.72,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform",
      });
    });

    return () => media.revert();
  });
</script>

<section
  id="home"
  bind:this={heroEl}
  aria-labelledby="hero-heading"
  class="swiss-shell relative pb-16 pt-16 sm:pb-20 sm:pt-20"
>
  <!-- Upper Swiss 8-column spine grid mirroring bleibtgleich.dev -->
  <div class="grid grid-cols-1 gap-y-10 md:grid-cols-8 md:gap-x-4">
    <!-- Left of vertical spine: bare floating 3D Minecraft character -->
    <div class="flex items-start md:col-span-2 md:col-start-2 md:pr-4">
      <div class="w-44 sm:w-52 md:w-full">
        <MinecraftBust />
      </div>
    </div>

    <!-- Right of vertical hairline spine: micro meta top + giant Neo-Grotesk name -->
    <div
      class="flex flex-col justify-between gap-12 md:col-span-5 md:col-start-4 md:border-l md:border-line md:pl-5"
    >
      <div class="space-y-0.5 text-[13px] font-medium leading-[1.35]">
        <p class="text-foreground font-bold">Software Engineer</p>
        <p class="text-muted">
          Based in
          <span
            class="group text-foreground transition-colors hover:text-accent"
          >
            <RollText text="Jakarta" />
          </span>
        </p>
      </div>

      <h1
        id="hero-heading"
        class="display-type text-[clamp(3.25rem,6.4vw,5.25rem)] text-foreground"
      >
        <span class="block overflow-hidden pb-1">
          <span data-reveal-line class="block">Adi Cahya</span>
        </span>
        <span class="block overflow-hidden pb-1">
          <span data-reveal-line class="block">
            Saputra<span class="text-accent">.</span>
          </span>
        </span>
      </h1>
    </div>
  </div>

  <!-- Staggered Swiss statement + crisp developer summary -->
  <div class="mt-8 grid grid-cols-1 gap-y-8 md:mt-10 md:grid-cols-8 md:gap-x-4">
    <div class="md:col-span-5 md:col-start-3">
      <p
        class="display-type text-[clamp(2.5rem,5.4vw,4.5rem)] leading-[0.98] text-foreground"
      >
        <span class="block overflow-hidden pb-1.5">
          <span data-reveal-line class="block">
            {yearsOfExperience} Years Building
          </span>
        </span>
        <span class="block overflow-hidden pb-1.5">
          <span data-reveal-line class="block"> Software Since AI </span>
        </span>
        <span class="block overflow-hidden pb-1.5">
          <span data-reveal-line class="block">Were Still Stup*d</span>
        </span>
      </p>
    </div>

    <div
      class="flex flex-col justify-between gap-6 border-t border-line pt-5 md:col-span-4 md:col-start-4 md:border-l md:border-t-0 md:pl-5 md:pt-2"
    >
      <p class="max-w-[44ch] text-sm font-medium leading-[1.5] text-muted">
        Shipping production software with TypeScript, Python, or PHP? Anything
        suitable for the project, I would do it. I'm AI w/o "freezing mind".
      </p>

      <div class="flex flex-wrap items-center gap-3 text-[13px] font-medium">
        <a
          href={RESUME_URL}
          download="resume-adi-cahya-saputra.pdf"
          class="group inline-flex min-h-9 items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-white transition-colors hover:bg-accent-hover"
        >
          <RollText text="My Resume" />
          <DownloadSimpleIcon size={14} aria-hidden="true" />
        </a>

        <div
          class="flex items-center gap-2"
          role="group"
          aria-label="Social and contact links"
        >
          {#each socialContacts as contact (contact.kind)}
            <a
              href={contact.href}
              target={contact.external ? "_blank" : undefined}
              rel={contact.external ? "noopener noreferrer" : undefined}
              aria-label={contact.label}
              title={contact.label}
              class="inline-flex size-9 items-center justify-center rounded-full border border-line text-foreground transition-colors hover:border-accent hover:bg-accent hover:text-white"
            >
              {#if contact.kind === ContactKind.GitHub}
                <GithubLogoIcon weight="fill" size={16} aria-hidden="true" />
              {:else if contact.kind === ContactKind.LinkedIn}
                <LinkedinLogoIcon weight="fill" size={16} aria-hidden="true" />
              {:else}
                <EnvelopeSimpleIcon size={16} aria-hidden="true" />
              {/if}
            </a>
          {/each}
        </div>
      </div>
    </div>
  </div>
</section>
