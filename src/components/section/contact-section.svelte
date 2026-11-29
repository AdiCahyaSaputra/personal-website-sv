<script lang="ts">
  import {
    ArrowUpRightIcon,
    CheckIcon,
    CopyIcon,
    InfoIcon,
    PaperPlaneRightIcon,
  } from "phosphor-svelte";
  import RollText from "@/components/reusable/roll-text.svelte";
  import { CONTACTS, ContactKind, EMAIL_ADDRESS } from "$lib/constants/contact";

  type EmailDraft = {
    subject: string;
    body: string;
  };

  const STANDARD_EMAIL_DRAFT: EmailDraft = {
    subject: "Let's build something together",
    body: [
      "Hi Adi,",
      "",
      "I came across your portfolio and would love to talk about working together.",
      "",
      "- What I'm looking for: [Full-time role / Freelance build / Collaboration]",
      "- Brief context: [Quick summary of the product or problem]",
      "- Timeline: [Target window]",
      "",
      "Best,",
      "[Your name]",
    ].join("\r\n"),
  };

  const BANDUNG_BONDOWOSO_DRAFT: EmailDraft = {
    subject: "[Bandung Bondowoso Mode] Need this shipped fast",
    body: [
      "Hi Adi,",
      "",
      'I checked "Bandung Bondowoso" Mode, so yes, this one needs to move fast. No 1,000 temples before sunrise, just real software shipped on a tight clock.',
      "",
      "- What needs to get built: [Project / feature / rescue mission]",
      "- Target deadline: [Before sunrise / exact date]",
      "- Current state & stack: [Greenfield / existing repo + stack]",
      "- Scope & budget: [Fixed sprint / hourly / contract]",
      "",
      "Let me know if you're up for it,",
      "[Your name]",
    ].join("\r\n"),
  };

  function buildMailtoHref(isRushMode: boolean): string {
    const draft = isRushMode ? BANDUNG_BONDOWOSO_DRAFT : STANDARD_EMAIL_DRAFT;
    const params = new URLSearchParams({
      subject: draft.subject,
      body: draft.body,
    });
    return `mailto:${EMAIL_ADDRESS}?${params.toString().replace(/\+/g, "%20")}`;
  }

  const SITEMAP_LINKS = [
    { label: "Home", href: "/#home" },
    { label: "Work", href: "/#work" },
    { label: "Stack", href: "/#stack" },
    { label: "Experience", href: "/#experience" },
  ] as const;

  const socialProfiles = CONTACTS.filter(
    (contact) =>
      contact.kind === ContactKind.GitHub ||
      contact.kind === ContactKind.LinkedIn,
  );

  let footerEl = $state<HTMLElement | null>(null);
  let isFooterVisible = $state(false);
  let isBandungBondowosoMode = $state(false);
  let isTooltipOpen = $state(false);
  let copied = $state(false);
  let copyTimer: number | undefined;

  const mailtoHref = $derived(buildMailtoHref(isBandungBondowosoMode));

  $effect(() => {
    const node = footerEl;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isFooterVisible = entry?.isIntersecting ?? false;
      },
      { rootMargin: "120px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  });

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      copied = true;

      if (copyTimer !== undefined) {
        window.clearTimeout(copyTimer);
      }

      copyTimer = window.setTimeout(() => {
        copied = false;
      }, 2000);
    } catch {
      copied = false;
    }
  }
</script>

<footer
  id="contact"
  bind:this={footerEl}
  aria-labelledby="footer-cta-heading"
  class="relative flex min-h-dvh w-full flex-col justify-between overflow-hidden border-t border-line bg-background"
>
  <!-- GPU-composited abstract Swiss geometric backdrop (pauses off-screen) -->
  <div
    class="pointer-events-none absolute inset-0 overflow-hidden [contain:strict]"
    aria-hidden="true"
  >
    <!-- Static hairline coordinate grid with vignette fade (avoids expensive mask repaints in Firefox) -->
    <div
      class="absolute inset-0 bg-[linear-gradient(to_right,var(--line)_1px,transparent_1px),linear-gradient(to_bottom,var(--line)_1px,transparent_1px)] bg-[size:96px_96px] opacity-35"
    ></div>
    <div
      class="absolute inset-0 bg-[radial-gradient(ellipse_78%_72%_at_50%_48%,transparent_30%,var(--background)_100%)]"
    ></div>

    <!-- Static SVG contour + anchor crosshairs (cached once on GPU, zero per-frame SVG repaint) -->
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      class="absolute inset-0 h-full w-full text-foreground"
      fill="none"
    >
      <path
        d="M-60 720 C 310 510, 660 850, 1020 500 C 1220 305, 1360 230, 1540 265"
        stroke="currentColor"
        stroke-opacity="0.1"
        stroke-width="1"
      />
      <g stroke="currentColor" stroke-opacity="0.22" stroke-width="1">
        <path d="M1040 270 V290 M1030 280 H1050" />
        <path d="M280 670 V690 M270 680 H290" />
      </g>
    </svg>

    <!-- Standalone GPU-composited rotating orbital rings -->
    <div
      class={[
        "absolute left-[72%] top-[31%] -ml-[380px] -mt-[380px] size-[760px] rounded-full border border-dashed border-foreground/10 will-change-transform animate-[footer-orbit-ccw_96s_linear_infinite] motion-reduce:animate-none",
        !isFooterVisible && "[animation-play-state:paused]",
      ]}
    ></div>
    <div
      class={[
        "absolute left-[72%] top-[31%] -ml-[255px] -mt-[255px] size-[510px] rounded-full border border-dotted border-foreground/15 will-change-transform animate-[footer-orbit-cw_64s_linear_infinite] motion-reduce:animate-none",
        !isFooterVisible && "[animation-play-state:paused]",
      ]}
    ></div>
    <div
      class={[
        "absolute left-[19%] top-[76%] -ml-[310px] -mt-[310px] size-[620px] rounded-full border border-dashed border-foreground/10 will-change-transform animate-[footer-orbit-cw_84s_linear_infinite] motion-reduce:animate-none",
        !isFooterVisible && "[animation-play-state:paused]",
      ]}
    ></div>

    <!-- Standalone GPU-composited accent registration crosshair -->
    <span
      class={[
        "absolute left-[68%] top-[49%] -ml-2 -mt-2 block size-4 will-change-transform animate-[footer-crosshair-pulse_12s_ease-in-out_infinite] motion-reduce:animate-none",
        !isFooterVisible && "[animation-play-state:paused]",
      ]}
    >
      <span
        class="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-accent/75"
      ></span>
      <span
        class="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-accent/75"
      ></span>
    </span>
  </div>

  <!-- Centered CTA centerpiece -->
  <div
    class="swiss-shell relative z-10 flex flex-1 flex-col items-center justify-center py-20 text-center"
  >
    <h2
      id="footer-cta-heading"
      class="display-type text-[clamp(3.25rem,7.2vw,6.25rem)] leading-[0.96] text-foreground"
    >
      <span class="block">Got Something</span>
      <span class="mt-2 block">
        Worth Shipping<span class="text-accent">?</span>
      </span>
    </h2>

    <div class="mt-8 flex flex-col items-center gap-4">
      <a
        href={mailtoHref}
        class="group inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-6 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-accent-hover"
      >
        <RollText text="Send an email" />
        <PaperPlaneRightIcon weight="fill" size={16} aria-hidden="true" />
      </a>

      <div
        class="relative inline-flex items-center gap-1.5 text-xs font-medium"
      >
        <label
          class="group/check inline-flex cursor-pointer select-none items-center gap-2.5"
        >
          <input
            type="checkbox"
            bind:checked={isBandungBondowosoMode}
            class="peer sr-only"
          />
          <span
            class={[
              "flex size-4 items-center justify-center rounded-[3px] border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
              isBandungBondowosoMode
                ? "border-accent bg-accent text-white"
                : "border-line bg-surface/80 text-transparent group-hover/check:border-accent",
            ]}
            aria-hidden="true"
          >
            <CheckIcon size={11} weight="bold" />
          </span>
          <span
            class={[
              "transition-colors",
              isBandungBondowosoMode
                ? "text-foreground"
                : "text-muted group-hover/check:text-foreground",
            ]}
          >
            With "Bandung Bondowoso" Mode
          </span>
        </label>

        <button
          type="button"
          onclick={() => (isTooltipOpen = !isTooltipOpen)}
          onpointerenter={(event) => {
            if (event.pointerType !== "touch") isTooltipOpen = true;
          }}
          onpointerleave={(event) => {
            if (event.pointerType !== "touch") isTooltipOpen = false;
          }}
          onblur={() => (isTooltipOpen = false)}
          aria-label="About Bandung Bondowoso Mode"
          aria-expanded={isTooltipOpen}
          aria-describedby="bandung-bondowoso-tooltip"
          class="peer/tip inline-flex size-6 items-center justify-center rounded-full text-muted transition-colors hover:text-foreground focus-visible:text-foreground"
        >
          <InfoIcon size={14} aria-hidden="true" />
        </button>

        <span
          id="bandung-bondowoso-tooltip"
          role="tooltip"
          class={[
            "pointer-events-none absolute bottom-full left-1/2 z-20 mb-2.5 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded border border-line bg-background px-3 py-1.5 text-center text-[11px] font-medium leading-snug text-foreground shadow-md transition-opacity duration-150 peer-focus-visible/tip:opacity-100",
            isTooltipOpen ? "opacity-100" : "opacity-0",
          ]}
        >
          Get the work done before sunset/sunrise
        </span>
      </div>
    </div>
  </div>

  <!-- Split 2-column Swiss directory + bottom colophon aligned to columns 2-7 -->
  <div class="swiss-shell relative z-10 pb-8">
    <div class="grid grid-cols-1 md:grid-cols-8 md:gap-x-4">
      <div class="md:col-span-6 md:col-start-2">
        <div class="grid grid-cols-1 gap-8 py-8 sm:grid-cols-2 md:gap-10">
          <!-- Column 1: Sitemap -->
          <nav aria-label="Footer sitemap" class="space-y-3">
            <p class="text-xs font-medium text-muted">Sitemap</p>
            <ul class="space-y-2 text-[13px] font-medium text-foreground">
              {#each SITEMAP_LINKS as item (item.href)}
                <li>
                  <a
                    href={item.href}
                    class="group inline-flex items-center transition-colors hover:text-accent"
                  >
                    <RollText text={item.label} />
                  </a>
                </li>
              {/each}
            </ul>
          </nav>

          <!-- Column 2: Direct -->
          <div class="space-y-3">
            <p class="text-xs font-medium text-muted">Direct</p>
            <ul class="space-y-2 text-[13px] font-medium text-foreground">
              <li>
                <button
                  type="button"
                  onclick={copyEmail}
                  aria-label="Copy email address"
                  class="group inline-flex items-center gap-1.5 transition-colors hover:text-accent"
                >
                  {#if copied}
                    <CheckIcon
                      size={13}
                      class="text-accent"
                      aria-hidden="true"
                    />
                    <span>Copied {EMAIL_ADDRESS}</span>
                  {:else}
                    <RollText text={EMAIL_ADDRESS} />
                    <CopyIcon
                      size={13}
                      class="text-muted transition-colors group-hover:text-accent"
                      aria-hidden="true"
                    />
                  {/if}
                </button>
              </li>

              {#each socialProfiles as profile (profile.kind)}
                <li>
                  <a
                    href={profile.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="group inline-flex items-center gap-1 transition-colors hover:text-accent"
                  >
                    <RollText text={profile.label} />
                    <ArrowUpRightIcon
                      size={13}
                      class="text-muted transition-colors group-hover:text-accent"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              {/each}
            </ul>
          </div>
        </div>

        <div
          class="flex w-full flex-wrap items-center justify-between gap-4 border-t border-line pt-5 text-xs font-medium text-muted"
        >
          <span>'26 © Adi Cahya Saputra</span>
          <span>Made w/ 4 Neon + my help 🤪</span>
        </div>
      </div>
    </div>
  </div>
</footer>
