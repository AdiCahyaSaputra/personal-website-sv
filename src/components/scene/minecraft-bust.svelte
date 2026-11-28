<script lang="ts">
  import {
    WebglLoadStage,
    webglReadiness,
  } from "$lib/stores/webgl-readiness.svelte";
  import type { MinecraftBustController } from "./minecraft-bust-types";

  type Props = {
    skinUrl?: string;
    class?: string;
  };

  let {
    skinUrl = "/assets/avatar/skin2.png",
    class: className = "",
  }: Props = $props();

  let canvasEl = $state<HTMLCanvasElement | null>(null);
  let isReady = $state(false);

  $effect(() => {
    const canvas = canvasEl;
    if (!canvas) return;

    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (connection?.saveData) {
      webglReadiness.setStage(WebglLoadStage.Fallback);
      return;
    }

    let cancelled = false;
    let instance: MinecraftBustController | null = null;

    const mountScene = async () => {
      try {
        webglReadiness.setStage(WebglLoadStage.LoadingEngine);
        const module = await import("./minecraft-bust-scene");
        if (cancelled || !canvas.isConnected) return;

        instance = module.createMinecraftBustScene({
          canvas,
          skinUrl,
          onStageChange: (stage) => {
            if (!cancelled) webglReadiness.setStage(stage);
          },
          onReady: () => {
            if (!cancelled) isReady = true;
          },
          onError: () => {
            if (!cancelled) {
              isReady = false;
              webglReadiness.setStage(WebglLoadStage.Fallback);
            }
          },
        });
      } catch {
        if (!cancelled) {
          isReady = false;
          webglReadiness.setStage(WebglLoadStage.Fallback);
        }
      }
    };

    void mountScene();

    return () => {
      cancelled = true;
      instance?.destroy();
      isReady = false;
    };
  });
</script>

<div class={["relative aspect-square w-full select-none", className]}>
  <!-- Lightweight 2D voxel fallback when WebGL is unavailable or Save-Data is active -->
  <div
    class={[
      "pointer-events-none absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-300",
      isReady ? "opacity-0" : "opacity-100",
    ]}
    aria-hidden={isReady}
  >
    <div
      class="size-16 bg-no-repeat [image-rendering:pixelated]"
      style={`background-image: url('${skinUrl}'); background-size: 800% 800%; background-position: 14.2857% 14.2857%;`}
    ></div>

    <div class="flex items-start">
      <div class="relative h-24 w-8">
        <div
          class="absolute inset-0 bg-no-repeat [image-rendering:pixelated]"
          style={`background-image: url('${skinUrl}'); background-size: 1600% 533.3333%; background-position: 73.3333% 38.4615%;`}
        ></div>
        <div
          class="absolute inset-0 bg-no-repeat [image-rendering:pixelated]"
          style={`background-image: url('${skinUrl}'); background-size: 1600% 533.3333%; background-position: 73.3333% 69.2308%;`}
        ></div>
      </div>

      <div class="relative h-24 w-16">
        <div
          class="absolute inset-0 bg-no-repeat [image-rendering:pixelated]"
          style={`background-image: url('${skinUrl}'); background-size: 800% 533.3333%; background-position: 35.7143% 38.4615%;`}
        ></div>
        <div
          class="absolute inset-0 bg-no-repeat [image-rendering:pixelated]"
          style={`background-image: url('${skinUrl}'); background-size: 800% 533.3333%; background-position: 35.7143% 69.2308%;`}
        ></div>
      </div>

      <div class="relative h-24 w-8">
        <div
          class="absolute inset-0 bg-no-repeat [image-rendering:pixelated]"
          style={`background-image: url('${skinUrl}'); background-size: 1600% 533.3333%; background-position: 60% 100%;`}
        ></div>
        <div
          class="absolute inset-0 bg-no-repeat [image-rendering:pixelated]"
          style={`background-image: url('${skinUrl}'); background-size: 1600% 533.3333%; background-position: 86.6667% 100%;`}
        ></div>
      </div>
    </div>
  </div>

  <canvas
    bind:this={canvasEl}
    aria-label="Interactive 3D Minecraft character of Adi Cahya Saputra. Drag to spin."
    class={[
      "h-full w-full cursor-grab touch-pan-y transition-opacity duration-300 active:cursor-grabbing",
      isReady ? "opacity-100" : "opacity-0",
    ]}
  ></canvas>
</div>
