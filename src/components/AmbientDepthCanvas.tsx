import {useEffect, useRef} from 'react';
import {hexToRgbTuple, type AccentTheme, type SurfaceTheme} from '../lib/themes';

interface AmbientDepthCanvasProps {
  accent: AccentTheme;
  surface: SurfaceTheme;
}

interface Shard {
  x: number;
  y: number;
  z: number;
  size: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  dRotX: number;
  dRotY: number;
  dRotZ: number;
  driftX: number;
  driftY: number;
  driftZ: number;
  sides: number;
}

interface Mote {
  x: number;
  y: number;
  z: number;
  radius: number;
  driftY: number;
  driftX: number;
  phase: number;
  twinkleSpeed: number;
  alpha: number;
}

interface Point3D {
  x: number;
  y: number;
  z: number;
}

function rotatePoint(p: Point3D, rx: number, ry: number, rz: number): Point3D {
  // Rotate X
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y1 = p.y * cosX - p.z * sinX;
  const z1 = p.y * sinX + p.z * cosX;
  const x1 = p.x;

  // Rotate Y
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x2 = x1 * cosY + z1 * sinY;
  const z2 = -x1 * sinY + z1 * cosY;
  const y2 = y1;

  // Rotate Z
  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);
  return {
    x: x2 * cosZ - y2 * sinZ,
    y: x2 * sinZ + y2 * cosZ,
    z: z2,
  };
}

function lerpColor(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

export function AmbientDepthCanvas({accent, surface}: AmbientDepthCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetAccentRef = useRef<[number, number, number]>(hexToRgbTuple(accent.hex));
  const targetBgRef = useRef<[number, number, number]>(hexToRgbTuple(surface.bg));
  const currentAccentRef = useRef<[number, number, number]>(hexToRgbTuple(accent.hex));
  const currentBgRef = useRef<[number, number, number]>(hexToRgbTuple(surface.bg));
  const isLightRef = useRef<boolean>(surface.mode === 'light');

  useEffect(() => {
    targetAccentRef.current = hexToRgbTuple(accent.hex);
  }, [accent.hex]);

  useEffect(() => {
    targetBgRef.current = hexToRgbTuple(surface.bg);
    isLightRef.current = surface.mode === 'light';
  }, [surface.bg, surface.mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', {alpha: true});
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = reducedMotionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const mobileCap = width < 768 ? 1.5 : 2;
      dpr = Math.min(window.devicePixelRatio || 1, mobileCap);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const isMobile = width < 768;
    // Reduce particle counts by ~62% on mobile viewports to keep 60fps locked
    const shardCount = isMobile ? 5 : 13;
    const moteCount = isMobile ? 21 : 54;

    const shards: Shard[] = Array.from({length: shardCount}, (_, i) => ({
      x: (Math.random() - 0.5) * 1800,
      y: (Math.random() - 0.5) * 1100,
      z: 220 + (i / shardCount) * 860 + Math.random() * 140,
      size: 46 + Math.random() * 68,
      rotX: Math.random() * Math.PI * 2,
      rotY: Math.random() * Math.PI * 2,
      rotZ: Math.random() * Math.PI * 2,
      dRotX: (Math.random() - 0.5) * 0.0028,
      dRotY: (Math.random() - 0.5) * 0.0036,
      dRotZ: (Math.random() - 0.5) * 0.0018,
      driftX: (Math.random() - 0.5) * 0.14,
      driftY: (Math.random() - 0.5) * 0.12,
      driftZ: (Math.random() - 0.5) * 0.12,
      sides: i % 3 === 0 ? 4 : 3,
    }));

    const motes: Mote[] = Array.from({length: moteCount}, () => ({
      x: (Math.random() - 0.5) * 1700,
      y: (Math.random() - 0.5) * 1050,
      z: 160 + Math.random() * 980,
      radius: 1.2 + Math.random() * 3.1,
      driftY: -0.06 - Math.random() * 0.14,
      driftX: (Math.random() - 0.5) * 0.08,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.008 + Math.random() * 0.015,
      alpha: 0.18 + Math.random() * 0.42,
    }));

    let pointerX = 0;
    let pointerY = 0;
    let smoothPX = 0;
    let smoothPY = 0;
    let scrollY = window.scrollY;
    let smoothScroll = scrollY;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerX = (e.clientX / width - 0.5) * 2;
      pointerY = (e.clientY / height - 0.5) * 2;
    };

    const handleScroll = () => {
      scrollY = window.scrollY;
    };

    const handleReducedMotion = (e: MediaQueryListEvent) => {
      prefersReduced = e.matches;
      if (prefersReduced) {
        drawFrame(0, true);
      }
    };

    const canHoverFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (canHoverFine) {
      window.addEventListener('pointermove', handlePointerMove, {passive: true});
    }
    window.addEventListener('resize', resize, {passive: true});
    window.addEventListener('scroll', handleScroll, {passive: true});
    reducedMotionQuery.addEventListener('change', handleReducedMotion);

    const FOV = 620;

    function buildFacetVertices(sides: number, size: number): Point3D[] {
      if (sides === 3) {
        return [
          {x: 0, y: -size, z: 0},
          {x: -size * 0.88, y: size * 0.55, z: size * 0.25},
          {x: size * 0.92, y: size * 0.42, z: -size * 0.2},
          {x: 0, y: size * 0.1, z: size * 0.65},
        ];
      }
      return [
        {x: 0, y: -size * 1.15, z: 0},
        {x: size * 0.72, y: 0, z: 0},
        {x: 0, y: size * 1.15, z: 0},
        {x: -size * 0.72, y: 0, z: 0},
        {x: 0, y: 0, z: size * 0.58},
      ];
    }

    const drawFrame = (time: number, staticOnly = false) => {
      // Smooth color transition toward live theme accent & surface
      currentAccentRef.current = lerpColor(currentAccentRef.current, targetAccentRef.current, staticOnly ? 1 : 0.08);
      currentBgRef.current = lerpColor(currentBgRef.current, targetBgRef.current, staticOnly ? 1 : 0.08);

      const [ar, ag, ab] = currentAccentRef.current.map(Math.round);
      const [br, bg, bb] = currentBgRef.current.map(Math.round);
      const light = isLightRef.current;

      smoothPX += (pointerX - smoothPX) * 0.04;
      smoothPY += (pointerY - smoothPY) * 0.04;
      smoothScroll += (scrollY - smoothScroll) * 0.06;

      ctx.clearRect(0, 0, width, height);

      // Soft depth-of-field atmospheric glow clouds reacting subtly to scroll & pointer
      const heroGlowX = width * 0.68 - smoothPX * 32;
      const heroGlowY = height * 0.34 - smoothPY * 22 - Math.min(smoothScroll * 0.14, 180);
      const gradHero = ctx.createRadialGradient(heroGlowX, heroGlowY, 10, heroGlowX, heroGlowY, Math.max(width, height) * 0.52);
      gradHero.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, ${light ? 0.075 : 0.105})`);
      gradHero.addColorStop(0.45, `rgba(${ar}, ${ag}, ${ab}, ${light ? 0.025 : 0.035})`);
      gradHero.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradHero;
      ctx.fillRect(0, 0, width, height);

      const secondaryGlowX = width * 0.18 + smoothPX * 24;
      const secondaryGlowY = height * 0.78 + Math.sin(time * 0.0004) * 24;
      const gradSec = ctx.createRadialGradient(secondaryGlowX, secondaryGlowY, 10, secondaryGlowX, secondaryGlowY, Math.max(width, height) * 0.45);
      gradSec.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, ${light ? 0.04 : 0.055})`);
      gradSec.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradSec;
      ctx.fillRect(0, 0, width, height);

      // Subtle architectural perspective wireframe grid in lower horizon
      const horizonY = height * 0.76 - smoothPY * 16 - Math.min(smoothScroll * 0.05, 80);
      ctx.save();
      ctx.lineWidth = 0.75;
      const gridAlpha = light ? 0.06 : 0.045;
      for (let i = -6; i <= 6; i++) {
        const topX = width * 0.5 + i * 54 - smoothPX * 28;
        const botX = width * 0.5 + i * 210 - smoothPX * 58;
        const lineGrad = ctx.createLinearGradient(topX, horizonY, botX, height + 60);
        lineGrad.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0)`);
        lineGrad.addColorStop(0.45, `rgba(${ar}, ${ag}, ${ab}, ${gridAlpha})`);
        lineGrad.addColorStop(1, `rgba(${ar}, ${ag}, ${ab}, 0)`);
        ctx.strokeStyle = lineGrad;
        ctx.beginPath();
        ctx.moveTo(topX, horizonY);
        ctx.lineTo(botX, height + 60);
        ctx.stroke();
      }
      ctx.restore();

      const cx = width * 0.5;
      const cy = height * 0.5;

      // Sort shards back to front
      const sortedShards = [...shards].sort((a, b) => b.z - a.z);

      for (const s of sortedShards) {
        if (!staticOnly) {
          s.rotX += s.dRotX;
          s.rotY += s.dRotY;
          s.rotZ += s.dRotZ;
          s.x += s.driftX;
          s.y += s.driftY;
          s.z += s.driftZ;

          if (s.x > 1050) s.x = -1050;
          if (s.x < -1050) s.x = 1050;
          if (s.y > 700) s.y = -700;
          if (s.y < -700) s.y = 700;
          if (s.z < 200) s.z = 1120;
          if (s.z > 1120) s.z = 200;
        }

        const parallaxX = smoothPX * (180 / (s.z / 300));
        const parallaxY = smoothPY * (120 / (s.z / 300)) + (smoothScroll * 0.16) / (s.z / 420);
        const relY = ((s.y - parallaxY + 1350) % 1350) - 675;

        const baseVerts = buildFacetVertices(s.sides, s.size);
        const projected = baseVerts.map((v) => {
          const r = rotatePoint(v, s.rotX, s.rotY, s.rotZ);
          const worldZ = s.z + r.z;
          const scale = FOV / Math.max(worldZ, 120);
          return {
            x: cx + (s.x - parallaxX + r.x) * scale,
            y: cy + (relY + r.y) * scale,
            z: worldZ,
            scale,
          };
        });

        // Depth fade
        const depthFactor = Math.max(0.12, Math.min(1, 1 - (s.z - 200) / 1000));
        const faceFillAlpha = (light ? 0.08 : 0.22) * depthFactor;
        const rimAlpha = (light ? 0.16 : 0.13) * depthFactor;

        const triangles: [number, number, number][] =
          s.sides === 3
            ? [
                [0, 1, 3],
                [0, 3, 2],
                [1, 2, 3],
              ]
            : [
                [0, 1, 4],
                [1, 2, 4],
                [2, 3, 4],
                [3, 0, 4],
              ];

        ctx.save();
        for (let t = 0; t < triangles.length; t++) {
          const [i0, i1, i2] = triangles[t];
          const p0 = projected[i0];
          const p1 = projected[i1];
          const p2 = projected[i2];

          // Subtle directional shading using 2D normal cross product proxy
          const cross = (p1.x - p0.x) * (p2.y - p0.y) - (p1.y - p0.y) * (p2.x - p0.x);
          const shade = Math.max(0.25, Math.min(1, (cross / 6000) * 0.5 + 0.5));

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.closePath();

          // Translucent smoked-glass facet
          ctx.fillStyle = `rgba(${Math.round(br + (ar - br) * shade * 0.16)}, ${Math.round(
            bg + (ag - bg) * shade * 0.16,
          )}, ${Math.round(bb + (ab - bb) * shade * 0.16)}, ${faceFillAlpha})`;
          ctx.fill();

          // Crisp rim edge catchlight
          ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${rimAlpha * (0.45 + shade * 0.85)})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw bokeh depth-of-field light motes
      for (const m of motes) {
        if (!staticOnly) {
          m.y += m.driftY;
          m.x += m.driftX;
          m.phase += m.twinkleSpeed;
          if (m.y < -620) m.y = 620;
          if (m.x > 900) m.x = -900;
          if (m.x < -900) m.x = 900;
        }

        const parallaxX = smoothPX * (110 / (m.z / 380));
        const parallaxY = smoothPY * (75 / (m.z / 380)) + (smoothScroll * 0.22) / (m.z / 420);
        const relY = ((m.y - parallaxY + 1240) % 1240) - 620;
        const scale = FOV / Math.max(m.z, 120);
        const sx = cx + (m.x - parallaxX) * scale;
        const sy = cy + relY * scale;

        if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) continue;

        // Bokeh depth-of-field blur sizing: closer & farthest motes are slightly softer
        const focusDist = Math.abs(m.z - 520) / 560;
        const r = Math.max(0.9, m.radius * scale * (1 + focusDist * 1.4));
        const twinkle = 0.65 + 0.35 * Math.sin(m.phase);
        const a = m.alpha * twinkle * (1 - focusDist * 0.48);

        if (r > 2.2) {
          const mg = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 2.1);
          mg.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, ${a})`);
          mg.addColorStop(0.55, `rgba(${ar}, ${ag}, ${ab}, ${a * 0.32})`);
          mg.addColorStop(1, `rgba(${ar}, ${ag}, ${ab}, 0)`);
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(sx, sy, r * 2.1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${a})`;
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    if (prefersReduced) {
      drawFrame(0, true);
    }

    let rafId = 0;
    let isHidden = document.hidden;

    const loop = (time: number) => {
      if (!prefersReduced && !isHidden) {
        drawFrame(time, false);
      }
      if (!isHidden) {
        rafId = window.requestAnimationFrame(loop);
      } else {
        rafId = 0;
      }
    };

    const handleVisibilityChange = () => {
      isHidden = document.hidden;
      if (!isHidden && !rafId) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    if (!isHidden) {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', resize);
      if (canHoverFine) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
      window.removeEventListener('scroll', handleScroll);
      reducedMotionQuery.removeEventListener('change', handleReducedMotion);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
