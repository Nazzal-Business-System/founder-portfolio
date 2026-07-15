import * as THREE from "three";

function radialCanvas(size: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(216, 180, 254, 0.95)");
  g.addColorStop(0.22, "rgba(139, 92, 246, 0.72)");
  g.addColorStop(0.5, "rgba(109, 40, 217, 0.28)");
  g.addColorStop(0.78, "rgba(76, 29, 149, 0.08)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

function beamCanvas(w: number, h: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const cy = h * 0.52;
  const g = ctx.createLinearGradient(0, cy - h * 0.12, 0, cy + h * 0.12);
  g.addColorStop(0, "rgba(0, 0, 0, 0)");
  g.addColorStop(0.35, "rgba(167, 139, 250, 0.15)");
  g.addColorStop(0.5, "rgba(233, 213, 255, 0.95)");
  g.addColorStop(0.65, "rgba(167, 139, 250, 0.15)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const rg = ctx.createRadialGradient(w / 2, cy, 0, w / 2, cy, w * 0.48);
  rg.addColorStop(0, "rgba(196, 181, 253, 0.55)");
  rg.addColorStop(0.45, "rgba(124, 58, 237, 0.18)");
  rg.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, w, h);
  return canvas;
}

function contactShadowCanvas(size: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(30, 15, 45, 0.55)");
  g.addColorStop(0.35, "rgba(45, 20, 65, 0.32)");
  g.addColorStop(0.62, "rgba(55, 25, 80, 0.12)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

export function createHeroGlowTextures() {
  const spotlight = new THREE.CanvasTexture(radialCanvas(256));
  spotlight.colorSpace = THREE.SRGBColorSpace;
  const beam = new THREE.CanvasTexture(beamCanvas(512, 128));
  beam.colorSpace = THREE.SRGBColorSpace;
  const contactShadow = new THREE.CanvasTexture(contactShadowCanvas(256));
  contactShadow.colorSpace = THREE.SRGBColorSpace;
  return { spotlight, beam, contactShadow };
}
