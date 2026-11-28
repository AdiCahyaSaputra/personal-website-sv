import type { WebglLoadStage } from "$lib/stores/webgl-readiness.svelte";

export type MinecraftBustOptions = {
  canvas: HTMLCanvasElement;
  skinUrl: string;
  onStageChange?: (stage: WebglLoadStage) => void;
  onReady?: () => void;
  onError?: () => void;
};

export type MinecraftBustController = {
  resetPose: () => void;
  destroy: () => void;
};
