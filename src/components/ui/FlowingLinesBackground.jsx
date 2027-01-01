import { useEffect, useRef } from "react";

export default function FlowingLinesBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let lastTimestamp = 0;

    const RIPPLE_COUNT = 5;
    const ripples = [];

    const createRipple = (staggered = false) => {
      const marginX = Math.max(90, width * 0.1);
      const marginY = Math.max(90, height * 0.1);
      const duration = 5.6 + Math.random() * 2.4;
      return {
        x: marginX + Math.random() * Math.max(100, width - marginX * 2),
        y: marginY + Math.random() * Math.max(100, height - marginY * 2),
        age: staggered ? Math.random() * duration : -Math.random() * 1.2,
        duration,
        maxRadius: 145 + Math.random() * 65,
        amplitude: 6.5 + Math.random() * 3.0,
      };
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    for (let i = 0; i < RIPPLE_COUNT; i++) {
      ripples.push(createRipple(true));
    }
    window.addEventListener("resize", resize);

    const angle = -0.62;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const normX = -sinA;
    const normY = cosA;

    const waveField = (u, v, t) => {
      const warpU = u + Math.sin(v * 0.0068 + t * 0.2) * 44;
      const warpV = v + Math.cos(u * 0.0052 - t * 0.16) * 28;
      const w1 = Math.sin(warpU * 0.0078 + warpV * 0.004 + t * 0.36) * 32;
      const w2 =
        Math.sin(warpU * 0.0135 - warpV * 0.007 - t * 0.24) *
        19 *
        (0.62 + 0.38 * Math.cos(warpV * 0.0055 + t * 0.18));
      const w3 =
        Math.cos(warpU * 0.0046 + Math.sin(warpV * 0.005 + t * 0.19) * 1.6) *
        24;
      return w1 + w2 + w3;
    };

    const drawFrame = (timestamp) => {
      const dt = lastTimestamp
        ? Math.min(0.05, (timestamp - lastTimestamp) * 0.001)
        : 0.016;
      lastTimestamp = timestamp;
      const t = prefersReducedMotion ? 0 : timestamp * 0.001;

      const activeRipples = [];
      const cx = width * 0.5;
      const cy = height * 0.5;

      for (let i = 0; i < ripples.length; i++) {
        const rp = ripples[i];
        if (!prefersReducedMotion) {
          rp.age += dt;
        }
        if (rp.age >= rp.duration) {
          ripples[i] = createRipple(false);
          continue;
        }
        if (rp.age < 0) continue;

        const progress = rp.age / rp.duration;
        const env = Math.sin(progress * Math.PI);
        const eased = 1 - Math.pow(1 - progress, 1.8);
        const relX = rp.x - cx;
        const relY = rp.y - cy;

        activeRipples.push({
          x: rp.x,
          y: rp.y,
          u: relX * cosA + relY * sinA,
          v: -relX * sinA + relY * cosA,
          radius: 12 + eased * rp.maxRadius,
          maxRadius: rp.maxRadius,
          amplitude: rp.amplitude,
          env: env * env,
        });
      }

      ctx.fillStyle = "#090a10";
      ctx.fillRect(0, 0, width, height);

      const ambPurple1 = ctx.createRadialGradient(
        width * 0.18,
        height * 0.22,
        0,
        width * 0.18,
        height * 0.22,
        Math.max(width, height) * 0.56,
      );
      ambPurple1.addColorStop(0, "rgba(124, 58, 237, 0.10)");
      ambPurple1.addColorStop(1, "rgba(9, 10, 16, 0)");
      ctx.fillStyle = ambPurple1;
      ctx.fillRect(0, 0, width, height);

      const ambPurple2 = ctx.createRadialGradient(
        width * 0.52,
        height * 0.85,
        0,
        width * 0.52,
        height * 0.85,
        Math.max(width, height) * 0.52,
      );
      ambPurple2.addColorStop(0, "rgba(109, 40, 217, 0.08)");
      ambPurple2.addColorStop(1, "rgba(9, 10, 16, 0)");
      ctx.fillStyle = ambPurple2;
      ctx.fillRect(0, 0, width, height);

      const ambRed = ctx.createRadialGradient(
        width * 0.78,
        height * 0.24,
        0,
        width * 0.78,
        height * 0.24,
        Math.max(width, height) * 0.44,
      );
      ambRed.addColorStop(0, "rgba(225, 29, 72, 0.065)");
      ambRed.addColorStop(1, "rgba(9, 10, 16, 0)");
      ctx.fillStyle = ambRed;
      ctx.fillRect(0, 0, width, height);

      for (let r = 0; r < activeRipples.length; r++) {
        const rp = activeRipples[r];
        const mistRadius = rp.radius + 95;
        const mist = ctx.createRadialGradient(
          rp.x,
          rp.y,
          0,
          rp.x,
          rp.y,
          mistRadius,
        );
        mist.addColorStop(0, `rgba(248, 250, 252, ${0.055 * rp.env})`);
        mist.addColorStop(0.5, `rgba(226, 232, 240, ${0.025 * rp.env})`);
        mist.addColorStop(1, "rgba(9, 10, 16, 0)");
        ctx.fillStyle = mist;
        ctx.fillRect(0, 0, width, height);
      }

      const diag = Math.hypot(width, height);
      const halfU = diag * 0.6;
      const halfV = diag * 0.62;
      const lineSpacing = 20;
      const stepU = 9;

      const purpleBase = new Path2D();
      const purpleMid = new Path2D();
      const purpleBright = new Path2D();

      const redBase = new Path2D();
      const redMid = new Path2D();
      const redBright = new Path2D();

      const softWhiteBands = [
        new Path2D(),
        new Path2D(),
        new Path2D(),
        new Path2D(),
      ];

      for (let v = -halfV; v <= halfV; v += lineSpacing) {
        let prevX = 0;
        let prevY = 0;
        let prevMidX = 0;
        let prevMidY = 0;
        let pointCount = 0;

        for (let u = -halfU; u <= halfU; u += stepU) {
          const baseDisp = waveField(u, v, t);
          let vDisplaced = v + baseDisp;
          let whiteGlow = 0;

          for (let r = 0; r < activeRipples.length; r++) {
            const rp = activeRipples[r];
            const du = u - rp.u;
            const dv = vDisplaced - rp.v;
            const distSq = du * du + dv * dv;
            const maxCheck = rp.radius + 125;
            if (distSq > maxCheck * maxCheck) continue;

            const softDist = Math.sqrt(distSq + 1100);
            const delta = softDist - rp.radius;
            const bandWidth = 115;
            if (Math.abs(delta) < bandWidth) {
              const localEnv = Math.cos((delta / bandWidth) * Math.PI * 0.5);
              const smoothEnv = localEnv * localEnv * rp.env;
              const wave =
                Math.sin(delta * 0.075) * rp.amplitude * smoothEnv;
              vDisplaced += wave * (dv / Math.hypot(dv, 52));

              const crestGlow = Math.exp(-(delta * delta) / (2 * 48 * 48));
              const innerHalo =
                softDist < rp.radius
                  ? Math.exp(-distSq / (2 * (rp.radius * 0.72 + 24) ** 2)) * 0.35
                  : 0;
              whiteGlow = Math.max(
                whiteGlow,
                Math.max(crestGlow, innerHalo) * rp.env,
              );
            }
          }

          const sx = cx + u * cosA + vDisplaced * normX;
          const sy = cy + u * sinA + vDisplaced * normY;

          pointCount++;
          if (pointCount === 1) {
            prevX = sx;
            prevY = sy;
            prevMidX = sx;
            prevMidY = sy;
          } else {
            const midX = (prevX + sx) * 0.5;
            const midY = (prevY + sy) * 0.5;

            const slope = Math.abs(baseDisp) / 55;
            const shimmer =
              0.5 + 0.5 * Math.sin(u * 0.011 - v * 0.0085 + t * 0.65);
            const ridgeIntensity = slope * 0.72 + shimmer * 0.42;

            const redWave =
              0.5 + 0.5 * Math.sin(u * 0.0068 + v * 0.0082 - t * 0.35);
            const isRedTint = redWave > 0.85;

            if (isRedTint) {
              redBase.moveTo(prevMidX, prevMidY);
              redBase.quadraticCurveTo(prevX, prevY, midX, midY);
              if (ridgeIntensity > 0.78) {
                redBright.moveTo(prevMidX, prevMidY);
                redBright.quadraticCurveTo(prevX, prevY, midX, midY);
              } else if (ridgeIntensity > 0.58) {
                redMid.moveTo(prevMidX, prevMidY);
                redMid.quadraticCurveTo(prevX, prevY, midX, midY);
              }
            } else {
              purpleBase.moveTo(prevMidX, prevMidY);
              purpleBase.quadraticCurveTo(prevX, prevY, midX, midY);
              if (ridgeIntensity > 0.78) {
                purpleBright.moveTo(prevMidX, prevMidY);
                purpleBright.quadraticCurveTo(prevX, prevY, midX, midY);
              } else if (ridgeIntensity > 0.58) {
                purpleMid.moveTo(prevMidX, prevMidY);
                purpleMid.quadraticCurveTo(prevX, prevY, midX, midY);
              }
            }

            if (whiteGlow > 0.1) {
              const band =
                whiteGlow > 0.74
                  ? 3
                  : whiteGlow > 0.5
                    ? 2
                    : whiteGlow > 0.28
                      ? 1
                      : 0;
              softWhiteBands[band].moveTo(prevMidX, prevMidY);
              softWhiteBands[band].quadraticCurveTo(prevX, prevY, midX, midY);
            }

            prevMidX = midX;
            prevMidY = midY;
            prevX = sx;
            prevY = sy;
          }
        }
      }

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.strokeStyle = "rgba(112, 74, 214, 0.23)";
      ctx.lineWidth = 1.05;
      ctx.stroke(purpleBase);

      ctx.strokeStyle = "rgba(124, 58, 237, 0.42)";
      ctx.lineWidth = 1.2;
      ctx.stroke(purpleMid);

      ctx.strokeStyle = "rgba(170, 59, 255, 0.17)";
      ctx.lineWidth = 3.0;
      ctx.stroke(purpleBright);

      ctx.strokeStyle = "rgba(192, 132, 252, 0.52)";
      ctx.lineWidth = 1.3;
      ctx.stroke(purpleBright);

      ctx.strokeStyle = "rgba(190, 48, 86, 0.23)";
      ctx.lineWidth = 1.05;
      ctx.stroke(redBase);

      ctx.strokeStyle = "rgba(225, 29, 72, 0.39)";
      ctx.lineWidth = 1.2;
      ctx.stroke(redMid);

      ctx.strokeStyle = "rgba(225, 29, 72, 0.16)";
      ctx.lineWidth = 3.0;
      ctx.stroke(redBright);

      ctx.strokeStyle = "rgba(244, 63, 94, 0.49)";
      ctx.lineWidth = 1.3;
      ctx.stroke(redBright);

      const whiteStyles = [
        { halo: "rgba(241, 245, 249, 0.05)", haloW: 3.0, core: "rgba(248, 250, 252, 0.20)", coreW: 1.2 },
        { halo: "rgba(241, 245, 249, 0.08)", haloW: 3.8, core: "rgba(248, 250, 252, 0.32)", coreW: 1.3 },
        { halo: "rgba(248, 250, 252, 0.12)", haloW: 4.6, core: "rgba(255, 255, 255, 0.45)", coreW: 1.4 },
        { halo: "rgba(248, 250, 252, 0.16)", haloW: 5.5, core: "rgba(255, 255, 255, 0.58)", coreW: 1.5 },
      ];
      for (let i = 0; i < softWhiteBands.length; i++) {
        const s = whiteStyles[i];
        ctx.strokeStyle = s.halo;
        ctx.lineWidth = s.haloW;
        ctx.stroke(softWhiteBands[i]);
        ctx.strokeStyle = s.core;
        ctx.lineWidth = s.coreW;
        ctx.stroke(softWhiteBands[i]);
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        display: "block",
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}
