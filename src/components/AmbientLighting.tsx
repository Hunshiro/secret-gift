import { useEffect, useRef } from "react";

interface AmbientLightingProps {
  intensity: "low" | "warm" | "radiant";
  boxOpened: boolean;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  opacity: number;
  color: string;
  type: "heart" | "sparkle";
  wiggle: number;
  wiggleSpeed: number;
  rotation: number;
  rotationSpeed: number;
}

export default function AmbientLighting({ intensity, boxOpened }: AmbientLightingProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const colors = {
      heart: ["#f43f5e", "#fda4af", "#f472b6", "#ec4899", "#fbcfe8", "#ffb3c6"],
      sparkle: ["#fbbf24", "#fef08a", "#f59e0b", "#fffbeb"]
    };

    const createParticle = (x?: number, y?: number, forceExplode = false): Particle => {
      const type = Math.random() > 0.4 ? "heart" : "sparkle";
      const actualX = x !== undefined ? x : Math.random() * canvas.width;
      const actualY = y !== undefined ? y : canvas.height + 20;

      const scale = forceExplode ? 1.5 : 1.0;

      return {
        x: actualX,
        y: actualY,
        size: (Math.random() * (type === "heart" ? 10 : 4) + 3) * scale,
        speedY: (type === "heart" ? -(Math.random() * 0.8 + 0.4) : -(Math.random() * 1.2 + 0.5)) * (forceExplode ? 4.5 : 1),
        speedX: (Math.random() * 0.6 - 0.3) * (forceExplode ? 6 : 1),
        opacity: Math.random() * 0.6 + 0.3,
        color: type === "heart" 
          ? colors.heart[Math.floor(Math.random() * colors.heart.length)] 
          : colors.sparkle[Math.floor(Math.random() * colors.sparkle.length)],
        type,
        wiggle: Math.random() * 100,
        wiggleSpeed: Math.random() * 0.02 + 0.01,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() * 0.02 - 0.01)
      };
    };

    // Initialize ambient particles
    const initialParticlesCount = intensity === "low" ? 15 : intensity === "warm" ? 35 : 60;
    for (let i = 0; i < initialParticlesCount; i++) {
      particles.push(createParticle(undefined, Math.random() * canvas.height));
    }

    const drawHeart = (c: CanvasRenderingContext2D, x: number, y: number, size: number, opacity: number, color: string, angle: number) => {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.globalAlpha = opacity;
      c.fillStyle = color;
      
      c.beginPath();
      // Draw standard double-arc heart geometry relative to center
      const d = size;
      c.moveTo(0, d / 4);
      c.bezierCurveTo(-d / 2, -d / 2, -d, d / 3, 0, d);
      c.bezierCurveTo(d, d / 3, d / 2, -d / 2, 0, d / 4);
      c.closePath();
      c.fill();
      
      c.restore();
    };

    const drawSparkle = (c: CanvasRenderingContext2D, x: number, y: number, size: number, opacity: number, color: string) => {
      c.save();
      c.globalAlpha = opacity;
      c.fillStyle = color;
      
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        // Make 4-point card star sparkles
        c.lineTo(x + Math.cos(angle) * size, y + Math.sin(angle) * size);
        c.lineTo(x + Math.cos(angle + Math.PI/4) * (size * 0.3), y + Math.sin(angle + Math.PI/4) * (size * 0.3));
      }
      c.closePath();
      c.fill();
      
      c.restore();
    };

    // Listen for custom trigger to burst heart confetti when box is opened
    const handleBoxExplode = (e: Event) => {
      const customEvent = e as CustomEvent;
      const originX = customEvent.detail?.x || canvas.width / 2;
      const originY = customEvent.detail?.y || canvas.height / 2;

      // Create an magnificent splash of 80 floating elements
      for (let i = 0; i < 90; i++) {
        const p = createParticle(originX, originY, true);
        // Set radical speed vectors in polar coordinates
        const angle = Math.random() * Math.PI * 2;
        const speedMultiplier = Math.random() * 5 + 2;
        p.speedX = Math.cos(angle) * speedMultiplier;
        p.speedY = Math.sin(angle) * speedMultiplier - 2; // Bias upwards
        particles.push(p);
      }
    };

    window.addEventListener("gift-box-explode", handleBoxExplode);

    // Continuous loop simulation
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw subtle ambient vignette radial glow according to intensity
      let glowColor1 = "rgba(255, 241, 242, 0.4)"; // light rose
      let glowColor2 = "rgba(255, 255, 255, 0.0)";
      if (intensity === "warm") {
        glowColor1 = "rgba(254, 226, 226, 0.5)"; // warm peach rose
      } else if (intensity === "radiant") {
        glowColor1 = "rgba(251, 113, 133, 0.18)"; // romantic sparkling radiance
      }

      const grad = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 50,
        canvas.width / 2, canvas.height / 2, canvas.width * 0.8
      );
      grad.addColorStop(0, glowColor1);
      grad.addColorStop(1, glowColor2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Render and update particles
      particles.forEach((p, index) => {
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.wiggle) * 0.3;
        p.wiggle += p.wiggleSpeed;
        p.rotation += p.rotationSpeed;

        // Soft fade out as they reach the top/sides
        if (p.y < 50) {
          p.opacity -= 0.01;
        }

        if (p.opacity <= 0 || p.x < -20 || p.x > canvas.width + 20) {
          // Replace it with a soft ambient bottom spawn unless we have lots from an explosion
          if (particles.length > (boxOpened ? 55 : 30)) {
            particles.splice(index, 1);
          } else {
            particles[index] = createParticle();
          }
          return;
        }

        if (p.type === "heart") {
          drawHeart(ctx, p.x, p.y, p.size, p.opacity, p.color, p.rotation);
        } else {
          drawSparkle(ctx, p.x, p.y, p.size, p.opacity, p.color);
        }
      });

      // Continuously spawn random slow particles
      const limit = boxOpened ? 60 : 30;
      if (particles.length < limit && Math.random() < 0.1) {
        particles.push(createParticle());
      }

      animationFrameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("gift-box-explode", handleBoxExplode);
      cancelAnimationFrame(animationFrameId);
    };
  }, [intensity, boxOpened]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Decorative Warm Backgrop Spot Lights - Artistic Flair Theme */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-pink-100 blur-[120px] opacity-65 pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-rose-50 blur-[150px] opacity-85 pointer-events-none"></div>
      <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] rounded-full bg-amber-50/70 blur-[100px] opacity-45 pointer-events-none"></div>

      <canvas
        id="ambient-lighting-canvas"
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none z-0"
      />
    </div>
  );
}
