import { useEffect, useRef } from "react";

export default function OrbitalCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let mouse = {
      x: width * 0.5,
      y: height * 0.4,
      targetX: width * 0.5,
      targetY: height * 0.4,
    };

    const handleMouseMove = (e) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    // Speed Rays (Relativistic Light Beams racing horizontally / angled)
    const rayCount = 14;
    const rays = Array.from({ length: rayCount }, (_, i) => {
      const isMajor = i % 4 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height * 0.85,
        length: isMajor ? Math.random() * 600 + 400 : Math.random() * 320 + 150,
        speed: isMajor ? Math.random() * 22 + 28 : Math.random() * 16 + 18,
        thickness: isMajor ? Math.random() * 4 + 2.5 : Math.random() * 2 + 1,
        angle: (Math.random() - 0.5) * 0.08, // slight dynamic slant
        opacity: isMajor ? 0.85 : Math.random() * 0.45 + 0.25,
        hue: Math.random() > 0.3 ? "#00f0ff" : "#3b82f6", // Electric Cyan / Royal Blue
        glow: isMajor ? 28 : 12,
        isMajor,
        pulseOffset: Math.random() * Math.PI * 2,
      };
    });

    // High-Velocity Speed Particles (Hyperdrive light streaks)
    const particleCount = 90;
    const particles = Array.from({ length: particleCount }, () => {
      const isFast = Math.random() > 0.6;
      return {
        x: Math.random() * width,
        y: Math.random() * height * 0.88,
        length: isFast ? Math.random() * 80 + 35 : Math.random() * 30 + 10,
        speed: isFast ? Math.random() * 24 + 18 : Math.random() * 10 + 6,
        size: isFast ? Math.random() * 2 + 1.2 : Math.random() * 1.2 + 0.6,
        color: isFast ? "#ffffff" : Math.random() > 0.4 ? "#00f0ff" : "#0078ff",
        alpha: Math.random() * 0.7 + 0.2,
      };
    });

    // Electric Lightning Discharge Bolts that surge across the streams
    const bolts = [
      { x: 0, y: height * 0.25, targetY: height * 0.25, progress: 0, active: true, speed: 0.035 },
      { x: 0, y: height * 0.48, targetY: height * 0.48, progress: 0, active: false, speed: 0.045 },
    ];

    let time = 0;

    const render = () => {
      time += 0.016;

      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      // 1. Deep Electric Void Background
      const bgGrad = ctx.createRadialGradient(
        mouse.x,
        mouse.y * 0.7,
        50,
        width * 0.5,
        height * 0.4,
        Math.max(width, height)
      );
      bgGrad.addColorStop(0, "#06132b");
      bgGrad.addColorStop(0.3, "#030a1c");
      bgGrad.addColorStop(0.7, "#020510");
      bgGrad.addColorStop(1, "#010207");

      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. High-Precision Coordinate Grid with Crosshairs (+)
      const gridSize = Math.max(80, Math.floor(width / 16));
      const gridOffsetX = (width % gridSize) / 2;
      const gridOffsetY = 0;

      ctx.save();
      ctx.strokeStyle = "rgba(0, 240, 255, 0.045)";
      ctx.lineWidth = 1;

      ctx.beginPath();
      for (let x = gridOffsetX; x <= width; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = gridOffsetY; y <= height; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Crosshairs (+) at intersections
      ctx.strokeStyle = "rgba(0, 240, 255, 0.22)";
      ctx.lineWidth = 1;
      const crossSize = 3.5;
      ctx.beginPath();
      for (let x = gridOffsetX; x <= width; x += gridSize * 2) {
        for (let y = gridOffsetY; y <= height; y += gridSize * 2) {
          // Dynamic crosshair illumination when mouse is near
          const dist = Math.hypot(x - mouse.x, y - mouse.y);
          if (dist < 180) {
            ctx.strokeStyle = `rgba(0, 240, 255, ${0.22 + (1 - dist / 180) * 0.55})`;
          } else {
            ctx.strokeStyle = "rgba(0, 240, 255, 0.16)";
          }
          ctx.moveTo(x - crossSize, y);
          ctx.lineTo(x + crossSize, y);
          ctx.moveTo(x, y - crossSize);
          ctx.lineTo(x, y + crossSize);
        }
      }
      ctx.stroke();
      ctx.restore();

      // 3. Ambient Electric Blue Speed Surge (Volumetric horizontal glow)
      ctx.save();
      const surgeY = height * 0.38 + Math.sin(time) * 30;
      const surgeGrad = ctx.createLinearGradient(0, surgeY - 120, 0, surgeY + 120);
      surgeGrad.addColorStop(0, "transparent");
      surgeGrad.addColorStop(0.5, "rgba(0, 210, 255, 0.07)");
      surgeGrad.addColorStop(1, "transparent");
      ctx.fillStyle = surgeGrad;
      ctx.fillRect(0, surgeY - 120, width, 240);
      ctx.restore();

      // 4. Render High-Speed Electric Rays ("Rayos que van pasando por la velocidad")
      rays.forEach((ray) => {
        ray.x += ray.speed;
        if (ray.x - ray.length > width) {
          ray.x = -ray.length;
          ray.y = Math.random() * height * 0.85;
          ray.speed = ray.isMajor ? Math.random() * 22 + 28 : Math.random() * 16 + 18;
        }

        // Slight mouse attraction / refraction
        const dy = mouse.y - ray.y;
        if (Math.abs(dy) < 140) {
          ray.y += dy * 0.015;
        }

        ctx.save();
        ctx.translate(ray.x, ray.y);
        ctx.rotate(ray.angle);

        // Ray Gradient: bright head, long fading speed tail
        const rayGrad = ctx.createLinearGradient(0, 0, -ray.length, 0);
        rayGrad.addColorStop(0, "#ffffff");
        rayGrad.addColorStop(0.12, "#00f0ff");
        rayGrad.addColorStop(0.5, "rgba(0, 140, 255, 0.4)");
        rayGrad.addColorStop(1, "transparent");

        // Glow pass
        ctx.shadowColor = "#00f0ff";
        ctx.shadowBlur = ray.glow;
        ctx.strokeStyle = rayGrad;
        ctx.lineWidth = ray.thickness;
        ctx.lineCap = "round";

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-ray.length, 0);
        ctx.stroke();

        // Bright laser particle head
        ctx.fillStyle = "#ffffff";
        ctx.shadowBlur = ray.glow * 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, ray.thickness * 1.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      });

      // 5. Electric Discharge Bolts (Crackling energy rays)
      bolts.forEach((bolt) => {
        if (!bolt.active) {
          if (Math.random() < 0.02) {
            bolt.active = true;
            bolt.progress = 0;
            bolt.y = Math.random() * height * 0.75 + height * 0.1;
            bolt.targetY = bolt.y + (Math.random() - 0.5) * 60;
          }
          return;
        }

        bolt.progress += bolt.speed;
        if (bolt.progress >= 1) {
          bolt.active = false;
          return;
        }

        const currentX = width * bolt.progress;
        const segmentCount = 18;
        const startX = Math.max(0, currentX - 320);

        ctx.save();
        ctx.shadowColor = "#00f0ff";
        ctx.shadowBlur = 14;
        ctx.strokeStyle = "rgba(0, 240, 255, 0.85)";
        ctx.lineWidth = 1.8;

        ctx.beginPath();
        ctx.moveTo(startX, bolt.y);

        let lx = startX;
        let ly = bolt.y;
        const step = (currentX - startX) / segmentCount;

        for (let s = 1; s <= segmentCount; s++) {
          lx += step;
          ly += (Math.random() - 0.5) * 14;
          ctx.lineTo(lx, ly);
        }
        ctx.stroke();

        // White core bolt
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.restore();
      });

      // 6. High-Velocity Speed Particles (Hyperdrive streaks)
      particles.forEach((p) => {
        p.x += p.speed;
        if (p.x > width + p.length) {
          p.x = -p.length;
          p.y = Math.random() * height * 0.88;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        const streakGrad = ctx.createLinearGradient(p.x, p.y, p.x - p.length, p.y);
        streakGrad.addColorStop(0, p.color);
        streakGrad.addColorStop(1, "transparent");

        ctx.strokeStyle = streakGrad;
        ctx.lineWidth = p.size;
        ctx.lineCap = "round";

        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.length, p.y);
        ctx.stroke();
        ctx.restore();
      });

      // 7. Bottom dark gradient to cleanly integrate with content sections below
      ctx.save();
      const bottomFade = ctx.createLinearGradient(0, height * 0.72, 0, height);
      bottomFade.addColorStop(0, "transparent");
      bottomFade.addColorStop(1, "#020510");
      ctx.fillStyle = bottomFade;
      ctx.fillRect(0, height * 0.72, width, height * 0.28);
      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="orbital-canvas"
      aria-hidden="true"
    />
  );
}
