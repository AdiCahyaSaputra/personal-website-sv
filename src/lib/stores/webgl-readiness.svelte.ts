export const WebglLoadStage = {
  Idle: "idle",
  LoadingEngine: "loading-engine",
  LoadingSkin: "loading-skin",
  CompilingShaders: "compiling-shaders",
  Ready: "ready",
  Fallback: "fallback",
} as const;

export type WebglLoadStage =
  (typeof WebglLoadStage)[keyof typeof WebglLoadStage];

const STAGE_META: Readonly<
  Record<WebglLoadStage, { progress: number; label: string }>
> = {
  [WebglLoadStage.Idle]: { progress: 10, label: "Initializing scene" },
  [WebglLoadStage.LoadingEngine]: { progress: 38, label: "Loading 3D engine" },
  [WebglLoadStage.LoadingSkin]: { progress: 68, label: "Decoding voxel skin" },
  [WebglLoadStage.CompilingShaders]: {
    progress: 92,
    label: "Compiling WebGL shaders",
  },
  [WebglLoadStage.Ready]: { progress: 100, label: "WebGL ready" },
  [WebglLoadStage.Fallback]: { progress: 100, label: "Ready" },
};

let currentStage = $state<WebglLoadStage>(WebglLoadStage.Idle);
let revealed = $state(false);
let completedInitialLoad = $state(false);

export const webglReadiness = {
  get stage(): WebglLoadStage {
    return currentStage;
  },
  get progress(): number {
    return STAGE_META[currentStage].progress;
  },
  get label(): string {
    return STAGE_META[currentStage].label;
  },
  get isCompiled(): boolean {
    return (
      currentStage === WebglLoadStage.Ready ||
      currentStage === WebglLoadStage.Fallback
    );
  },
  get isRevealed(): boolean {
    return revealed;
  },
  get hasCompletedInitialLoad(): boolean {
    return completedInitialLoad;
  },
  setStage(nextStage: WebglLoadStage) {
    currentStage = nextStage;
  },
  markRevealed() {
    revealed = true;
  },
  markCompleted() {
    revealed = true;
    completedInitialLoad = true;
  },
};
