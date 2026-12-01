import * as THREE from 'three';

export interface PbrTextureBank {
  asphalt: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  stucco: THREE.CanvasTexture;
  travertine: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  windowGlass: THREE.CanvasTexture;
  solar: THREE.CanvasTexture;
  paver: THREE.CanvasTexture;
  brass: THREE.CanvasTexture;
  gunmetal: THREE.CanvasTexture;
  parchment: THREE.CanvasTexture;
}

let cachedBank: PbrTextureBank | null = null;

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function makeCanvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function getPbrTextures(): PbrTextureBank {
  if (cachedBank) return cachedBank;

  const asphalt = makeCanvasTexture(256, (ctx, n) => {
    ctx.fillStyle = '#383C45';
    ctx.fillRect(0, 0, n, n);
    for (let i = 0; i < 4200; i++) {
      const px = Math.floor(hash2(i, 1.3) * n);
      const py = Math.floor(hash2(i, 7.9) * n);
      const b = 44 + Math.floor(hash2(i, 3.7) * 34);
      ctx.fillStyle = `rgb(${b},${b + 2},${b + 6})`;
      ctx.fillRect(px, py, 2, 2);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, 0, n, 4);
    ctx.fillRect(0, n - 4, n, 4);
  }, 6, 1);

  const grass = makeCanvasTexture(256, (ctx, n) => {
    ctx.fillStyle = '#588943';
    ctx.fillRect(0, 0, n, n);
    for (let s = 0; s < 8; s++) {
      ctx.fillStyle = s % 2 === 0 ? 'rgba(130, 178, 92, 0.22)' : 'rgba(62, 102, 46, 0.18)';
      ctx.fillRect(0, (s * n) / 8, n, n / 8);
    }
    for (let i = 0; i < 4600; i++) {
      const px = Math.floor(hash2(i, 2.1) * n);
      const py = Math.floor(hash2(i, 9.4) * n);
      const v = hash2(i, 5.5);
      ctx.fillStyle = v > 0.5 ? 'rgba(148,198,104,0.34)' : 'rgba(48,82,36,0.34)';
      ctx.fillRect(px, py, 2, 3);
    }
  }, 2, 2);

  const stucco = makeCanvasTexture(256, (ctx, n) => {
    ctx.fillStyle = '#F3EEE4';
    ctx.fillRect(0, 0, n, n);
    for (let i = 0; i < 3600; i++) {
      const px = Math.floor(hash2(i, 4.1) * n);
      const py = Math.floor(hash2(i, 8.2) * n);
      const v = hash2(i, 6.3);
      ctx.fillStyle = v > 0.5 ? 'rgba(255,253,248,0.55)' : 'rgba(205,196,180,0.35)';
      ctx.fillRect(px, py, 2, 2);
    }
  });

  const travertine = makeCanvasTexture(256, (ctx, n) => {
    ctx.fillStyle = '#DDD3C0';
    ctx.fillRect(0, 0, n, n);
    const rows = 8;
    const rh = n / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      const shade = 206 + Math.floor(hash2(r, 2.3) * 22);
      ctx.fillStyle = `rgb(${shade + 12}, ${shade + 4}, ${shade - 10})`;
      ctx.fillRect(0, y, n, rh - 2);
      ctx.fillStyle = 'rgba(120,108,92,0.32)';
      ctx.fillRect(0, y + rh - 2, n, 2);
      const j = Math.floor(((r % 2) * 0.5 + hash2(r, 9.1) * 0.3) * n);
      ctx.fillRect(j, y, 2, rh);
    }
    for (let i = 0; i < 1800; i++) {
      const px = Math.floor(hash2(i, 11.2) * n);
      const py = Math.floor(hash2(i, 4.7) * n);
      ctx.fillStyle = 'rgba(130,115,96,0.16)';
      ctx.fillRect(px, py, 5, 1);
    }
  });

  const wood = makeCanvasTexture(256, (ctx, n) => {
    ctx.fillStyle = '#7D4E2E';
    ctx.fillRect(0, 0, n, n);
    for (let y = 0; y < n; y += 2) {
      const tone = Math.sin(y * 0.14) * 14 + (hash2(y, 3.1) - 0.5) * 18;
      ctx.fillStyle = `rgb(${122 + tone}, ${76 + tone * 0.65}, ${45 + tone * 0.45})`;
      ctx.fillRect(0, y, n, 2);
    }
    for (let k = 0; k < 220; k++) {
      const px = Math.floor(hash2(k, 1.9) * n);
      const py = Math.floor(hash2(k, 6.7) * n);
      ctx.fillStyle = 'rgba(42,22,12,0.28)';
      ctx.fillRect(px, py, 26, 2);
    }
  });

  const windowGlass = makeCanvasTexture(128, (ctx, n) => {
    const g = ctx.createLinearGradient(0, 0, n, n);
    g.addColorStop(0, '#78B6F7');
    g.addColorStop(0.55, '#3E7AD8');
    g.addColorStop(1, '#254C8F');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, n, n);
    // Warm sunlit interior curtain bounce + sky diagonal sheen
    ctx.fillStyle = 'rgba(255,244,214,0.22)';
    ctx.fillRect(10, n * 0.56, n - 20, n * 0.34);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.moveTo(14, 10);
    ctx.lineTo(54, 10);
    ctx.lineTo(22, n - 12);
    ctx.lineTo(8, n - 12);
    ctx.closePath();
    ctx.fill();
    // Dark anodized aluminum mullions
    ctx.strokeStyle = '#1E242E';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, n - 8, n - 8);
    ctx.fillStyle = '#1E242E';
    ctx.fillRect(n / 2 - 2, 4, 4, n - 8);
  });

  const solar = makeCanvasTexture(128, (ctx, n) => {
    ctx.fillStyle = '#132A4E';
    ctx.fillRect(0, 0, n, n);
    ctx.strokeStyle = '#8FB4EA';
    ctx.lineWidth = 1.5;
    for (let i = 16; i < n; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, n);
      ctx.moveTo(0, i);
      ctx.lineTo(n, i);
      ctx.stroke();
    }
    ctx.strokeStyle = '#DCE4F0';
    ctx.lineWidth = 5;
    ctx.strokeRect(2, 2, n - 4, n - 4);
  });

  const paver = makeCanvasTexture(256, (ctx, n) => {
    ctx.fillStyle = '#E5DFD2';
    ctx.fillRect(0, 0, n, n);
    const step = 32;
    for (let y = 0; y < n; y += step) {
      const off = (y / step) % 2 === 0 ? 0 : step / 2;
      for (let x = -step; x < n + step; x += step) {
        const v = 220 + Math.floor(hash2(x + off, y) * 18);
        ctx.fillStyle = `rgb(${v + 4}, ${v}, ${v - 8})`;
        ctx.fillRect(x + off + 1, y + 1, step - 2, step - 2);
      }
    }
  }, 2, 2);

  const brass = makeCanvasTexture(256, (ctx, n) => {
    const g = ctx.createLinearGradient(0, 0, n, n);
    g.addColorStop(0, '#B98C36');
    g.addColorStop(0.5, '#E4BE68');
    g.addColorStop(1, '#9E7426');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, n, n);
    for (let y = 0; y < n; y += 2) {
      ctx.fillStyle = hash2(y, 4.4) > 0.5 ? 'rgba(255,244,205,0.16)' : 'rgba(85,58,15,0.12)';
      ctx.fillRect(0, y, n, 1);
    }
  });

  const gunmetal = makeCanvasTexture(256, (ctx, n) => {
    ctx.fillStyle = '#4B5464';
    ctx.fillRect(0, 0, n, n);
    for (let i = 0; i < 3200; i++) {
      const px = Math.floor(hash2(i, 7.2) * n);
      const py = Math.floor(hash2(i, 2.8) * n);
      const b = 62 + Math.floor(hash2(i, 5.1) * 34);
      ctx.fillStyle = `rgb(${b},${b + 5},${b + 12})`;
      ctx.fillRect(px, py, 2, 2);
    }
    for (let y = 0; y < n; y += 3) {
      ctx.fillStyle = 'rgba(255,255,255,0.035)';
      ctx.fillRect(0, y, n, 1);
    }
  });

  const parchment = makeCanvasTexture(256, (ctx, n) => {
    ctx.fillStyle = '#F2E9D6';
    ctx.fillRect(0, 0, n, n);
    ctx.strokeStyle = 'rgba(130, 108, 76, 0.25)';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, n - 28, n - 28);
    ctx.fillStyle = 'rgba(72, 62, 48, 0.55)';
    ctx.fillRect(36, 40, n - 72, 8);
    ctx.fillStyle = 'rgba(90, 78, 62, 0.32)';
    for (let y = 72; y < n - 44; y += 16) {
      const w = 110 + Math.floor(hash2(y, 1.7) * 70);
      ctx.fillRect(36, y, Math.min(w, n - 72), 4);
    }
  });

  cachedBank = {
    asphalt,
    grass,
    stucco,
    travertine,
    wood,
    windowGlass,
    solar,
    paver,
    brass,
    gunmetal,
    parchment,
  };
  return cachedBank;
}
