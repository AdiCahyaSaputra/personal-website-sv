<script lang="ts">
  import "./layout.css";
  import Navbar from "@/components/reusable/navbar.svelte";
  import PageTransition from "@/components/reusable/page-transition.svelte";
  import WebglLoader from "@/components/reusable/webgl-loader.svelte";

  let { children } = $props();
</script>

<svelte:head>
  <title>Adi Cahya Saputra · Full-Stack Developer</title>
  <meta
    name="description"
    content="Portfolio of Adi Cahya Saputra, a full-stack developer in Jakarta shipping web apps, mobile products, and backend systems."
  />
  <meta name="theme-color" content="#ffffff" />
  <link rel="canonical" href="https://adics.xyz" />
  <link rel="icon" href="/favicon/favicon.ico" />
  <link rel="icon" href="/favicon/favicon-16x16.png" sizes="16x16" type="image/png" />
  <link rel="icon" href="/favicon/favicon-32x32.png" sizes="32x32" type="image/png" />
  <link rel="apple-touch-icon" href="/favicon/apple-touch-icon.png" />
  <link rel="manifest" href="/favicon/site.webmanifest" />

  <meta property="og:title" content="Adi Cahya Saputra · Full-Stack Developer" />
  <meta
    property="og:description"
    content="Selected web, mobile, and backend engineering work by Adi Cahya Saputra."
  />
  <meta property="og:url" content="https://adics.xyz" />
  <meta property="og:site_name" content="Adi Cahya Saputra" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="https://adics.xyz/og.png" />
  <meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<a
  href="#main"
  class="sr-only fixed left-4 top-4 z-110 rounded-full bg-accent px-4 py-2 text-xs font-medium text-white focus:not-sr-only"
>
  Skip to content
</a>

<Navbar />
{@render children()}
<PageTransition />
<WebglLoader />
