import { AbsoluteFill, random } from "remotion";
import { useCurrentFrame, useVideoConfig } from "remotion";

type Emotion = "surpreso" | "evil" | "dollar_eyes" | "rico" | "normal" | "triste";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  char: string;
  color: string;
  life: number;
  maxLife: number;
  alpha: number;
  scale: number;
  baseScale: number;
  rotation: number;
  rotSpeed: number;
}

interface ParticleSystemProps {
  emotion: Emotion;
  time: number;
}

export const ParticleSystem: React.FC<ParticleSystemProps> = ({ emotion, time }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <canvas
        width={1080}
        height={1920}
        ref={(canvas) => {
          if (!canvas) return;
          const ctx = canvas.getContext("2d");
          if (!ctx) return;
          drawParticles(ctx, emotion, time, frame, fps);
        }}
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
      />
    </AbsoluteFill>
  );
};

// Store particles in a module-level variable to persist across frames
let particles: Particle[] = [];
let lastFrame = -1;
let spawnTimer = 0;

function drawParticles(
  ctx: CanvasRenderingContext2D,
  emotion: Emotion,
  time: number,
  frame: number,
  fps: number
) {
  const w = 1080;
  const h = 1920;
  const dt = 1 / fps;

  // Reset particles if frame goes backwards (seeking)
  if (frame < lastFrame) {
    particles = [];
    spawnTimer = 0;
  }
  lastFrame = frame;

  // Spawn rate based on emotion
  const spawnRates: Record<Emotion, number> = {
    surpreso: 0.5,
    evil: 2.0,
    dollar_eyes: 5.0,
    rico: 3.0,
    normal: 0.3,
    triste: 0.5,
  };

  const rate = spawnRates[emotion] || 0.3;

  // Spawn new particles
  spawnTimer += dt;
  while (spawnTimer > 1.0 / Math.max(rate, 0.1)) {
    spawnTimer -= 1.0 / Math.max(rate, 0.1);
    particles.push(spawnParticle(emotion, time, w, h));
  }

  // Update and draw particles
  const newParticles: Particle[] = [];

  for (const p of particles) {
    // Update position
    p.y -= p.vy * dt * 60;
    p.x += p.vx * dt * 60;
    p.life -= dt;
    p.alpha = Math.max(0, p.life / p.maxLife);
    p.scale = p.baseScale * (0.5 + 0.5 * p.alpha);
    p.rotation += p.rotSpeed * dt;

    // Draw if alive and on screen
    if (p.life > 0 && p.y > -50 && p.y < h + 50 && p.x > -50 && p.x < w + 50) {
      drawParticle(ctx, p);
      newParticles.push(p);
    }
  }

  particles = newParticles;
}

function spawnParticle(emotion: Emotion, time: number, w: number, h: number): Particle {
  let char: string;
  let color: string;
  let vy: number;

  switch (emotion) {
    case "dollar_eyes":
    case "rico": {
      // Money symbols
      const moneyChars = ["$", "€", "₿", "¥", "💰", "💵", "💎"];
      char = moneyChars[Math.floor(random(null) * moneyChars.length)];
      color = "#FFE164"; // Light gold
      vy = random(null) * 50 + 30;
      break;
    }

    case "evil": {
      // Red glitches
      const evilChars = ["⚠", "💀", "⛔", "!!!"];
      char = evilChars[Math.floor(random(null) * evilChars.length)];
      color = "#FF6464"; // Danger red
      vy = random(null) * 30 + 20;
      break;
    }

    case "surpreso": {
      // Discovery sparkles
      const sparkleChars = ["✨", "⭐", "💡", "⚡"];
      char = sparkleChars[Math.floor(random(null) * sparkleChars.length)];
      color = "#FFFF96"; // Yellow sparkle
      vy = random(null) * 60 + 40;
      break;
    }

    case "triste": {
      // Sad particles - tears, gray tones
      const sadChars = ["💧", "😢", "☁", "·"];
      char = sadChars[Math.floor(random(null) * sadChars.length)];
      color = "#8888AA"; // Muted blue-gray
      vy = random(null) * 40 + 20;
      break;
    }

    default: {
      // Subtle ambient particles
      const ambientChars = ["·", "•", "◦"];
      char = ambientChars[Math.floor(random(null) * ambientChars.length)];
      color = "#6496C8"; // Soft blue
      vy = random(null) * 20 + 10;
      break;
    }
  }

  return {
    x: random(null) * (w - 100) + 50,
    y: h + 50,
    vx: (random(null) - 0.5) * 40,
    vy,
    char,
    color,
    life: random(null) * 3 + 3,
    maxLife: 5,
    alpha: 1.0,
    baseScale: random(null) * 0.7 + 0.8,
    scale: 1.0,
    rotation: random(null) * 360,
    rotSpeed: (random(null) - 0.5) * 180,
  };
}

function drawParticle(ctx: CanvasRenderingContext2D, p: Particle) {
  const size = Math.max(12, 24 * p.scale);

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate((p.rotation * Math.PI) / 180);
  ctx.globalAlpha = p.alpha;

  // Shadow
  ctx.fillStyle = `rgba(0, 0, 0, ${0.3 * p.alpha})`;
  ctx.font = `${size}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(p.char, 2, 2);

  // Main particle
  ctx.fillStyle = p.color;
  ctx.fillText(p.char, 0, 0);

  ctx.restore();
}