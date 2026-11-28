<script lang="ts">
  import { page } from "$app/state";
  import { ArrowLeftIcon, ArrowUpRightIcon } from "phosphor-svelte";
  import RollText from "@/components/reusable/roll-text.svelte";
  import { EMAIL_ADDRESS, RESUME_URL } from "$lib/constants/contact";

  const ThemeMode = {
    Light: "light",
    Dark: "dark",
  } as const;

  type ThemeMode = (typeof ThemeMode)[keyof typeof ThemeMode];

  const MENU_LINKS = [
    { label: "Home", href: "/#home", note: "Overview" },
    { label: "Work", href: "/#work", note: "Selected projects" },
    { label: "Stack", href: "/#stack", note: "Tools & languages" },
    { label: "Experience", href: "/#experience", note: "2023 - 2026" },
    { label: "Contact", href: "/#contact", note: EMAIL_ADDRESS },
  ] as const;

  let isMenuOpen = $state(false);
  let theme = $state<ThemeMode>(ThemeMode.Light);

  const isHomeRoute = $derived(page.url.pathname === "/");

  $effect(() => {
    const saved = window.localStorage.getItem("adics-theme");
    if (saved === ThemeMode.Dark || saved === ThemeMode.Light) {
      theme = saved;
      document.documentElement.dataset.theme = saved;
    }
  });

  $effect(() => {
    if (!isMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  });

  function toggleTheme() {
    const nextTheme =
      theme === ThemeMode.Light ? ThemeMode.Dark : ThemeMode.Light;
    theme = nextTheme;
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("adics-theme", nextTheme);
  }

  function closeMenu() {
    isMenuOpen = false;
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && isMenuOpen) {
      closeMenu();
    }
  }
</script>

<svelte:document onkeydown={handleKeyDown} />

<header
  class="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-4 py-4 sm:px-6 lg:px-8"
>
  <div class="pointer-events-auto flex items-center gap-3">
    <button
      type="button"
      onclick={toggleTheme}
      aria-label={theme === ThemeMode.Light
        ? "Switch to dark theme"
        : "Switch to light theme"}
      title={theme === ThemeMode.Light ? "Dark theme" : "Light theme"}
      class="group flex size-5 items-center justify-center rounded-[2px] border border-line bg-surface transition-colors hover:border-accent"
    >
      <span
        class={[
          "size-2.5 rounded-[1px] transition-colors",
          theme === ThemeMode.Light
            ? "bg-foreground group-hover:bg-accent"
            : "bg-accent group-hover:bg-foreground",
        ]}
        aria-hidden="true"
      ></span>
    </button>

    {#if !isHomeRoute}
      <a
        href="/#work"
        class="group inline-flex items-center gap-1.5 rounded-full border border-line bg-background/90 px-3 py-1 text-xs font-medium text-foreground backdrop-blur-sm transition-colors hover:border-accent"
      >
        <ArrowLeftIcon size={13} aria-hidden="true" />
        <RollText text="Work" />
      </a>
    {/if}
  </div>

  <div class="pointer-events-auto flex items-center gap-2">
    <button
      type="button"
      onclick={() => (isMenuOpen = !isMenuOpen)}
      aria-label={isMenuOpen ? "Close menu" : "Open menu"}
      aria-expanded={isMenuOpen}
      aria-controls="swiss-menu-overlay"
      class={[
        "group inline-flex size-9 items-center justify-center rounded-full transition-colors duration-300",
        isMenuOpen
          ? "bg-accent text-white"
          : "bg-foreground text-background hover:bg-accent hover:text-white",
      ]}
    >
      <span
        class="relative flex size-4 items-center justify-center"
        aria-hidden="true"
      >
        <span
          class={[
            "absolute h-[1.5px] w-4 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none",
            isMenuOpen
              ? "translate-y-0 rotate-45"
              : "-translate-y-[3.5px] rotate-0",
          ]}
        ></span>
        <span
          class={[
            "absolute h-[1.5px] w-4 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none",
            isMenuOpen
              ? "translate-y-0 -rotate-45"
              : "translate-y-[3.5px] rotate-0",
          ]}
        ></span>
      </span>
    </button>
  </div>
</header>

<div
  id="swiss-menu-overlay"
  role="dialog"
  aria-modal="true"
  aria-label="Site navigation"
  aria-hidden={!isMenuOpen}
  inert={!isMenuOpen}
  class={[
    "fixed inset-0 z-40 flex flex-col justify-between px-4 pb-8 pt-20 sm:px-6 lg:px-8",
    isMenuOpen ? "pointer-events-auto" : "pointer-events-none",
  ]}
>
  <!-- GPU-composited Swiss curtain panel -->
  <div
    aria-hidden="true"
    class={[
      "absolute inset-0 origin-top bg-background will-change-transform transition-[transform,opacity] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-opacity",
      isMenuOpen
        ? "scale-y-100 opacity-100 duration-400"
        : "scale-y-0 opacity-0 duration-300 delay-100",
    ]}
  >
    <span
      class={[
        "absolute inset-x-0 bottom-0 h-[2px] bg-accent transition-opacity duration-200",
        isMenuOpen ? "opacity-100" : "opacity-0",
      ]}
    ></span>
  </div>

  <nav
    aria-label="Main navigation"
    class="swiss-shell relative z-10 grid grid-cols-1 lg:grid-cols-8"
  >
    <ul
      class={[
        "divide-y divide-line border-y border-line transition-opacity duration-200 lg:col-span-5 lg:col-start-3",
        isMenuOpen ? "opacity-100 delay-75" : "opacity-0 delay-0",
      ]}
    >
      {#each MENU_LINKS as item, index (item.href)}
        <li class="overflow-hidden">
          <a
            href={item.href}
            onclick={closeMenu}
            style:transition-delay={isMenuOpen ? `${90 + index * 40}ms` : "0ms"}
            class={[
              "group flex items-baseline justify-between gap-4 py-4 transition-[transform,opacity] ease-[cubic-bezier(0.22,1,0.36,1)] sm:py-5 motion-reduce:transition-none",
              isMenuOpen
                ? "translate-y-0 opacity-100 duration-400"
                : "translate-y-5 opacity-0 duration-150",
            ]}
          >
            <span
              class="display-type text-4xl text-foreground transition-colors group-hover:text-accent sm:text-6xl"
            >
              <RollText text={item.label} />
            </span>
            <span class="text-xs font-medium text-muted">
              {item.note}
            </span>
          </a>
        </li>
      {/each}
    </ul>
  </nav>
</div>
