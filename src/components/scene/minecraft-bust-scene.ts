import {
  AmbientLight,
  BoxGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  FrontSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  NearestFilter,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  WebGLRenderer,
} from "three";
import { WebglLoadStage } from "$lib/stores/webgl-readiness.svelte";
import type {
  MinecraftBustController,
  MinecraftBustOptions,
} from "./minecraft-bust-types";

type PixelRect = {
  x: number;
  y: number;
  w: number;
  h: number;
};

type MinecraftBoxSpec = {
  width: number;
  height: number;
  depth: number;
  u: number;
  v: number;
  inflate?: number;
  isOverlay?: boolean;
};

const SKIN_SIZE = 64;
const UV_EPSILON = 0.0005;
const PIXEL_UNIT = 0.125;
const LIGHTING_HEX = 0xffffff;
const RESTING_SPIN_Y = 0.24;

const HAIR_EXTRUDE_PX = 0.55;
const JACKET_INFLATE_PX = 0.38;
const DRAWSTRING_EXTRUDE_PX = 0.58;

type VoxelRegion = {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  z0: number;
  z1: number;
};

function createHairShellMeshes(
  extrudePx: number,
  material: MeshStandardMaterial,
): Mesh[] {
  const d = extrudePx;

  // Sculpted 3D hair slabs matching skin2.png hair pixels (eyes stay recessed)
  const regions: readonly VoxelRegion[] = [
    // Top crown
    { x0: -4 - d, x1: 4 + d, y0: 8, y1: 8 + d, z0: -4 - d, z1: 4 + d },
    // Back mass
    { x0: -4 - d, x1: 4 + d, y0: 0, y1: 8, z0: -4 - d, z1: -4 },
    // Right side (viewer left) stepping cleanly around cheek/jaw
    { x0: -4 - d, x1: -4, y0: 2, y1: 8, z0: -4, z1: 4 },
    { x0: -4 - d, x1: -4, y0: 1, y1: 2, z0: -4, z1: 3 },
    { x0: -4 - d, x1: -4, y0: 0, y1: 1, z0: -4, z1: 2 },
    // Left side (viewer right) stepping cleanly around cheek/jaw
    { x0: 4, x1: 4 + d, y0: 2, y1: 8, z0: -4, z1: 4 },
    { x0: 4, x1: 4 + d, y0: 1, y1: 2, z0: -4, z1: 3 },
    { x0: 4, x1: 4 + d, y0: 0, y1: 1, z0: -4, z1: 2 },
    // Front upper forehead bangs (rows 0-2)
    { x0: -4 - d, x1: 4 + d, y0: 5, y1: 8, z0: 4, z1: 4 + d },
    // Front lower bangs (row 3: cols 0-1, cols 3-4, cols 6-7)
    { x0: -4 - d, x1: -2, y0: 4, y1: 5, z0: 4, z1: 4 + d },
    { x0: -1, x1: 1, y0: 4, y1: 5, z0: 4, z1: 4 + d },
    { x0: 2, x1: 4 + d, y0: 4, y1: 5, z0: 4, z1: 4 + d },
    // Front sideburns (rows 4-5: col 0 & col 7) + center bang tip (row 4: col 4)
    { x0: -4 - d, x1: -3, y0: 2, y1: 4, z0: 4, z1: 4 + d },
    { x0: 0, x1: 1, y0: 3, y1: 4, z0: 4, z1: 4 + d },
    { x0: 3, x1: 4 + d, y0: 2, y1: 4, z0: 4, z1: 4 + d },
  ];

  return regions.map(({ x0, x1, y0, y1, z0, z1 }) => {
    const geometry = new BoxGeometry(
      (x1 - x0) * PIXEL_UNIT,
      (y1 - y0) * PIXEL_UNIT,
      (z1 - z0) * PIXEL_UNIT,
    );
    const mesh = new Mesh(geometry, material);
    mesh.position.set(
      ((x0 + x1) / 2) * PIXEL_UNIT,
      ((y0 + y1) / 2) * PIXEL_UNIT,
      ((z0 + z1) / 2) * PIXEL_UNIT,
    );
    return mesh;
  });
}

function createVoxelMesh(
  { x0, x1, y0, y1, z0, z1 }: VoxelRegion,
  material: MeshStandardMaterial,
): Mesh {
  const geometry = new BoxGeometry(
    (x1 - x0) * PIXEL_UNIT,
    (y1 - y0) * PIXEL_UNIT,
    (z1 - z0) * PIXEL_UNIT,
  );
  const mesh = new Mesh(geometry, material);
  mesh.position.set(
    ((x0 + x1) / 2) * PIXEL_UNIT,
    ((y0 + y1) / 2) * PIXEL_UNIT,
    ((z0 + z1) / 2) * PIXEL_UNIT,
  );
  return mesh;
}

function createDrawstringMeshes(
  extrudePx: number,
  cordMaterial: MeshStandardMaterial,
  tipMaterial: MeshStandardMaterial,
): Mesh[] {
  const jacketW = 8 + JACKET_INFLATE_PX * 2;
  const jacketH = 12 + JACKET_INFLATE_PX * 2;
  const jacketFrontZ = 4 / 2 + JACKET_INFLATE_PX;

  const colWidth = jacketW / 8;
  const rowHeight = jacketH / 12;

  const colToX = (col: number) => -jacketW / 2 + col * colWidth;
  const rowToY = (row: number) => jacketH / 2 - row * rowHeight;

  const z0 = jacketFrontZ;
  const z1 = jacketFrontZ + extrudePx;

  const drawstringCols = [1, 6] as const;
  const result: Mesh[] = [];

  for (const col of drawstringCols) {
    const x0 = colToX(col);
    const x1 = colToX(col + 1);

    // Black cord: rows 0..3 (4 px tall)
    result.push(
      createVoxelMesh(
        { x0, x1, y0: rowToY(4), y1: rowToY(0), z0, z1 },
        cordMaterial,
      ),
    );

    // White aglet tip: row 4 (1 px tall)
    result.push(
      createVoxelMesh(
        { x0, x1, y0: rowToY(5), y1: rowToY(4), z0, z1 },
        tipMaterial,
      ),
    );
  }

  return result;
}

function applyFaceUv({
  uvArray,
  faceIndex,
  rect,
  flipVertical = false,
}: {
  uvArray: Float32Array;
  faceIndex: number;
  rect: PixelRect;
  flipVertical?: boolean;
}) {
  const u0 = rect.x / SKIN_SIZE + UV_EPSILON;
  const u1 = (rect.x + rect.w) / SKIN_SIZE - UV_EPSILON;
  const vTop = 1 - rect.y / SKIN_SIZE - UV_EPSILON;
  const vBottom = 1 - (rect.y + rect.h) / SKIN_SIZE + UV_EPSILON;

  const topV = flipVertical ? vBottom : vTop;
  const bottomV = flipVertical ? vTop : vBottom;

  const offset = faceIndex * 8;
  uvArray[offset] = u0;
  uvArray[offset + 1] = topV;
  uvArray[offset + 2] = u1;
  uvArray[offset + 3] = topV;
  uvArray[offset + 4] = u0;
  uvArray[offset + 5] = bottomV;
  uvArray[offset + 6] = u1;
  uvArray[offset + 7] = bottomV;
}

function createMinecraftBoxGeometry(spec: MinecraftBoxSpec): BoxGeometry {
  const { width, height, depth, u, v, inflate = 0 } = spec;
  const geometry = new BoxGeometry(
    (width + inflate * 2) * PIXEL_UNIT,
    (height + inflate * 2) * PIXEL_UNIT,
    (depth + inflate * 2) * PIXEL_UNIT,
  );

  const uvAttr = geometry.attributes.uv;
  const uvArray = uvAttr.array;

  if (!(uvArray instanceof Float32Array)) {
    return geometry;
  }

  applyFaceUv({
    uvArray,
    faceIndex: 0,
    rect: { x: u + depth + width, y: v + depth, w: depth, h: height },
  });
  applyFaceUv({
    uvArray,
    faceIndex: 1,
    rect: { x: u, y: v + depth, w: depth, h: height },
  });
  applyFaceUv({
    uvArray,
    faceIndex: 2,
    rect: { x: u + depth, y: v, w: width, h: depth },
  });
  applyFaceUv({
    uvArray,
    faceIndex: 3,
    rect: { x: u + depth + width, y: v, w: width, h: depth },
    flipVertical: true,
  });
  applyFaceUv({
    uvArray,
    faceIndex: 4,
    rect: { x: u + depth, y: v + depth, w: width, h: height },
  });
  applyFaceUv({
    uvArray,
    faceIndex: 5,
    rect: { x: u + depth + width + depth, y: v + depth, w: width, h: height },
  });

  uvAttr.needsUpdate = true;
  return geometry;
}

export function createMinecraftBustScene(
  options: MinecraftBustOptions,
): MinecraftBustController | null {
  const { canvas, skinUrl, onStageChange, onReady, onError } = options;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch {
    onError?.();
    return null;
  }

  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 40);
  camera.position.set(0, 0.34, 5.75);
  camera.lookAt(0, 0.24, 0);

  const ambientLight = new AmbientLight(0xffffff, 1.5);
  scene.add(ambientLight);

  const keyLight = new DirectionalLight(0xffffff, 1.55);
  keyLight.position.set(2.4, 3.6, 4.0);
  scene.add(keyLight);

  const fillLight = new DirectionalLight(0xe4e4e7, 0.85);
  fillLight.position.set(-3.0, 1.2, 2.4);
  scene.add(fillLight);

  const rimLight = new DirectionalLight(new Color(LIGHTING_HEX), 1.15);
  rimLight.position.set(-2.5, 0.8, -2.5);
  scene.add(rimLight);

  const root = new Group();
  root.position.set(0, -0.32, 0);
  scene.add(root);

  const headPivot = new Group();
  headPivot.position.set(0, 0.78, 0);
  root.add(headPivot);

  const torsoPivot = new Group();
  torsoPivot.position.set(0, 0.03, 0);
  root.add(torsoPivot);

  const rightArmPivot = new Group();
  rightArmPivot.position.set(-0.78, 0.68, 0);
  rightArmPivot.rotation.z = -0.07;
  root.add(rightArmPivot);

  const leftArmPivot = new Group();
  leftArmPivot.position.set(0.78, 0.68, 0);
  leftArmPivot.rotation.z = 0.07;
  root.add(leftArmPivot);

  const baseMaterial = new MeshStandardMaterial({
    roughness: 0.84,
    metalness: 0.02,
    side: FrontSide,
  });

  const overlayMaterial = new MeshStandardMaterial({
    roughness: 0.8,
    metalness: 0.04,
    alphaTest: 0.5,
    transparent: false,
    side: DoubleSide,
  });

  const hairMaterial = new MeshStandardMaterial({
    color: 0x16161a,
    roughness: 0.72,
    metalness: 0.06,
    side: FrontSide,
  });

  const drawstringCordMaterial = new MeshStandardMaterial({
    color: 0x16161a,
    roughness: 0.78,
    metalness: 0.04,
    side: FrontSide,
  });

  const drawstringTipMaterial = new MeshStandardMaterial({
    color: 0xfdfdfd,
    roughness: 0.55,
    metalness: 0.08,
    side: FrontSide,
  });

  const meshes = [
    {
      parent: headPivot,
      offsetY: 0.5,
      spec: { width: 8, height: 8, depth: 8, u: 0, v: 0 },
    },
    {
      parent: torsoPivot,
      offsetY: 0,
      spec: { width: 8, height: 12, depth: 4, u: 16, v: 16 },
    },
    {
      parent: torsoPivot,
      offsetY: 0,
      spec: {
        width: 8,
        height: 12,
        depth: 4,
        u: 16,
        v: 32,
        inflate: JACKET_INFLATE_PX,
        isOverlay: true,
      },
    },
    {
      parent: rightArmPivot,
      offsetY: -0.65,
      spec: { width: 4, height: 12, depth: 4, u: 40, v: 16 },
    },
    {
      parent: rightArmPivot,
      offsetY: -0.65,
      spec: {
        width: 4,
        height: 12,
        depth: 4,
        u: 40,
        v: 32,
        inflate: 0.35,
        isOverlay: true,
      },
    },
    {
      parent: leftArmPivot,
      offsetY: -0.65,
      spec: { width: 4, height: 12, depth: 4, u: 32, v: 48 },
    },
    {
      parent: leftArmPivot,
      offsetY: -0.65,
      spec: {
        width: 4,
        height: 12,
        depth: 4,
        u: 48,
        v: 48,
        inflate: 0.35,
        isOverlay: true,
      },
    },
  ].map(({ parent, offsetY, spec }) => {
    const geometry = createMinecraftBoxGeometry(spec);
    const material = spec.isOverlay ? overlayMaterial : baseMaterial;
    const mesh = new Mesh(geometry, material);
    mesh.position.y = offsetY;
    parent.add(mesh);
    return mesh;
  });

  const hairMeshes = createHairShellMeshes(HAIR_EXTRUDE_PX, hairMaterial);
  for (const hairMesh of hairMeshes) {
    headPivot.add(hairMesh);
  }

  const drawstringMeshes = createDrawstringMeshes(
    DRAWSTRING_EXTRUDE_PX,
    drawstringCordMaterial,
    drawstringTipMaterial,
  );
  for (const drawstringMesh of drawstringMeshes) {
    torsoPivot.add(drawstringMesh);
  }

  let skinTexture: Texture | null = null;
  let disposed = false;
  let isVisible = true;
  let isDragging = false;
  let dragLastX = 0;

  let pointerNdcX = 0;
  let pointerNdcY = 0;
  let spinAngle = RESTING_SPIN_Y;
  let spinVelocity = 0;
  let currentHeadYaw = 0;
  let currentHeadPitch = 0;
  let elapsed = 0;
  let lastTime: number | undefined;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function renderFrame() {
    renderer.render(scene, camera);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderFrame();
  }

  function tick(time: number) {
    if (disposed || !isVisible) return;

    const delta =
      lastTime === undefined ? 0.016 : Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;
    elapsed += delta;

    const damping = 1 - Math.exp(-delta * 7);

    if (!isDragging) {
      spinAngle += spinVelocity;
      spinVelocity *= Math.pow(0.92, delta * 60);

      if (Math.abs(spinVelocity) < 0.0002) {
        spinVelocity = 0;
      }
    }

    const targetYaw = Math.max(-0.52, Math.min(0.52, pointerNdcX * 0.45));
    const targetPitch = Math.max(-0.28, Math.min(0.28, -pointerNdcY * 0.24));

    currentHeadYaw += (targetYaw - currentHeadYaw) * damping;
    currentHeadPitch += (targetPitch - currentHeadPitch) * damping;

    const idleBob = reducedMotion.matches ? 0 : Math.sin(elapsed * 1.9) * 0.025;
    const armSway = reducedMotion.matches ? 0 : Math.sin(elapsed * 1.9) * 0.02;

    root.position.y = -0.32 + idleBob;
    root.rotation.y = spinAngle + currentHeadYaw * 0.22;

    headPivot.rotation.y = currentHeadYaw * 0.82;
    headPivot.rotation.x = currentHeadPitch;

    rightArmPivot.rotation.x = armSway;
    leftArmPivot.rotation.x = -armSway;

    renderFrame();
  }

  function syncAnimationLoop() {
    lastTime = undefined;
    const shouldAnimate = isVisible && !reducedMotion.matches;

    renderer.setAnimationLoop(shouldAnimate ? tick : null);

    if (!shouldAnimate) {
      root.position.y = -0.32;
      root.rotation.y = spinAngle;
      headPivot.rotation.set(0, 0, 0);
      renderFrame();
    }
  }

  function handleWindowPointerMove(event: PointerEvent) {
    const isTouchOrReduced =
      event.pointerType === "touch" || reducedMotion.matches;
    if (isTouchOrReduced) return;

    const rect = canvas.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    pointerNdcX = Math.max(
      -1,
      Math.min(1, (event.clientX - centerX) / (window.innerWidth * 0.45)),
    );
    pointerNdcY = Math.max(
      -1,
      Math.min(1, (centerY - event.clientY) / (window.innerHeight * 0.45)),
    );
  }

  function handleCanvasPointerDown(event: PointerEvent) {
    if (event.button !== 0) return;

    isDragging = true;
    dragLastX = event.clientX;
    spinVelocity = 0;
    canvas.setPointerCapture(event.pointerId);
  }

  function handleCanvasPointerMove(event: PointerEvent) {
    if (!isDragging) return;

    const deltaX = event.clientX - dragLastX;
    dragLastX = event.clientX;

    const rotationDelta = deltaX * 0.011;
    spinAngle += rotationDelta;
    spinVelocity = rotationDelta;

    if (reducedMotion.matches) {
      root.rotation.y = spinAngle;
      renderFrame();
    }
  }

  function handleCanvasPointerUp(event: PointerEvent) {
    if (!isDragging) return;

    isDragging = false;
    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  const intersectionObserver = new IntersectionObserver(
    ([entry]) => {
      isVisible = entry?.isIntersecting ?? true;
      syncAnimationLoop();
    },
    { threshold: 0.05 },
  );
  intersectionObserver.observe(canvas);

  onStageChange?.(WebglLoadStage.LoadingSkin);

  let readyFrameId: number | null = null;
  const loader = new TextureLoader();
  loader.load(
    skinUrl,
    (loadedTexture) => {
      if (disposed) {
        loadedTexture.dispose();
        return;
      }

      loadedTexture.magFilter = NearestFilter;
      loadedTexture.minFilter = NearestFilter;
      loadedTexture.generateMipmaps = false;
      loadedTexture.colorSpace = SRGBColorSpace;
      loadedTexture.needsUpdate = true;

      skinTexture = loadedTexture;
      baseMaterial.map = loadedTexture;
      baseMaterial.needsUpdate = true;
      overlayMaterial.map = loadedTexture;
      overlayMaterial.needsUpdate = true;

      onStageChange?.(WebglLoadStage.CompilingShaders);
      resize();
      renderer.compile(scene, camera);
      renderFrame();

      readyFrameId = window.requestAnimationFrame(() => {
        if (disposed) return;
        readyFrameId = null;
        syncAnimationLoop();
        onStageChange?.(WebglLoadStage.Ready);
        onReady?.();
      });
    },
    undefined,
    () => {
      onError?.();
    },
  );

  window.addEventListener("pointermove", handleWindowPointerMove, {
    passive: true,
  });
  canvas.addEventListener("pointerdown", handleCanvasPointerDown);
  canvas.addEventListener("pointermove", handleCanvasPointerMove);
  canvas.addEventListener("pointerup", handleCanvasPointerUp);
  canvas.addEventListener("pointercancel", handleCanvasPointerUp);
  reducedMotion.addEventListener("change", syncAnimationLoop);

  resize();

  return {
    resetPose() {
      spinAngle = RESTING_SPIN_Y;
      spinVelocity = 0;
      pointerNdcX = 0;
      pointerNdcY = 0;
      if (reducedMotion.matches) {
        root.rotation.y = spinAngle;
        renderFrame();
      }
    },
    destroy() {
      disposed = true;
      if (readyFrameId !== null) {
        window.cancelAnimationFrame(readyFrameId);
        readyFrameId = null;
      }
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", handleWindowPointerMove);
      canvas.removeEventListener("pointerdown", handleCanvasPointerDown);
      canvas.removeEventListener("pointermove", handleCanvasPointerMove);
      canvas.removeEventListener("pointerup", handleCanvasPointerUp);
      canvas.removeEventListener("pointercancel", handleCanvasPointerUp);
      reducedMotion.removeEventListener("change", syncAnimationLoop);

      for (const mesh of meshes) {
        mesh.geometry.dispose();
      }

      for (const hairMesh of hairMeshes) {
        hairMesh.geometry.dispose();
      }

      for (const drawstringMesh of drawstringMeshes) {
        drawstringMesh.geometry.dispose();
      }

      baseMaterial.dispose();
      overlayMaterial.dispose();
      hairMaterial.dispose();
      drawstringCordMaterial.dispose();
      drawstringTipMaterial.dispose();
      skinTexture?.dispose();
      renderer.dispose();
    },
  };
}
