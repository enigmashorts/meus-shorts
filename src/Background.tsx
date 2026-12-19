import { AbsoluteFill, random } from "remotion";

type BackgroundType = "vault" | "wallstreet" | "servers" | "matrix";

interface BackgroundProps {
  currentType: BackgroundType;
  nextType: BackgroundType;
  progress: number;
}

export const Background: React.FC<BackgroundProps> = ({
  currentType,
  nextType,
  progress
}) => {
  return (
    <AbsoluteFill>
      <canvas
        width={1080}
        height={1920}
        ref={(canvas) => {
          if (!canvas) return;
          const ctx = canvas.getContext("2d");
          if (!ctx) return;
          drawBackground(ctx, currentType, nextType, progress);
        }}
        style={{ width: "100%", height: "100%", position: "absolute", top: 0, left: 0 }}
      />
    </AbsoluteFill>
  );
};

function drawBackground(
  ctx: CanvasRenderingContext2D,
  currentType: BackgroundType,
  nextType: BackgroundType,
  progress: number
) {
  const w = 1080;
  const h = 1920;

  // Draw current background
  drawBackgroundType(ctx, currentType, w, h, 1 - progress);

  // Draw next background with progress opacity
  if (progress > 0) {
    drawBackgroundType(ctx, nextType, w, h, progress);
  }

  // Cinematic vignette
  drawVignette(ctx, w, h);
}

function drawBackgroundType(
  ctx: CanvasRenderingContext2D,
  type: BackgroundType,
  w: number,
  h: number,
  opacity: number
) {
  ctx.save();
  ctx.globalAlpha = opacity;

  switch (type) {
    case "vault":
      drawVault(ctx, w, h);
      break;
    case "wallstreet":
      drawWallstreet(ctx, w, h);
      break;
    case "servers":
      drawServers(ctx, w, h);
      break;
    case "matrix":
      drawMatrix(ctx, w, h);
      break;
  }

  ctx.restore();
}

function drawVault(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Dark elegant background with horizontal lines
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, "#141414");
  gradient.addColorStop(0.5, "#1a1e25");
  gradient.addColorStop(1, "#141414");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  // Horizontal vault lines
  ctx.strokeStyle = "rgba(40, 50, 70, 0.4)";
  ctx.lineWidth = 15;
  for (let y = 0; y < h; y += 20) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Vault door arc
  ctx.strokeStyle = "rgba(70, 80, 100, 0.6)";
  ctx.lineWidth = 40;
  ctx.beginPath();
  ctx.arc(w / 2, 500, 400, Math.PI, 0, false);
  ctx.stroke();

  // Vault door rectangle
  ctx.strokeStyle = "rgba(100, 110, 130, 0.5)";
  ctx.lineWidth = 10;
  ctx.strokeRect(w / 2 - 150, 400, 300, 500);

  // Gold gears at corners
  drawGear(ctx, 200, 300, "rgba(180, 160, 60, 0.7)");
  drawGear(ctx, w - 200, 300, "rgba(180, 160, 60, 0.7)");
  drawGear(ctx, 200, h - 300, "rgba(180, 160, 60, 0.7)");
  drawGear(ctx, w - 200, h - 300, "rgba(180, 160, 60, 0.7)");
}

function drawGear(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, 40, 0, Math.PI * 2);
  ctx.stroke();

  // Gear teeth
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const x1 = x + 30 * Math.cos(angle);
    const y1 = y + 30 * Math.sin(angle);
    const x2 = x + 45 * Math.cos(angle);
    const y2 = y + 45 * Math.sin(angle);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
}

function drawWallstreet(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Dark background
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, "#141414");
  gradient.addColorStop(1, "#1a1e25");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  // Grid lines
  ctx.strokeStyle = "rgba(25, 30, 45, 0.5)";
  ctx.lineWidth = 2;
  for (let x = 0; x < w; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Multiple chart lines
  const charts = [
    { color: "rgba(0, 255, 120, 0.8)", offsetY: 0, glowColor: "rgba(0, 255, 120, 0.1)" },
    { color: "rgba(255, 100, 100, 0.8)", offsetY: 100, glowColor: "rgba(255, 100, 100, 0.1)" },
    { color: "rgba(100, 200, 255, 0.8)", offsetY: -100, glowColor: "rgba(100, 200, 255, 0.1)" },
  ];

  charts.forEach((chart) => {
    const points: Array<{ x: number; y: number }> = [];
    for (let x = 0; x <= w + 100; x += 80) {
      points.push({
        x,
        y: random(null) * 600 + 400 + chart.offsetY,
      });
    }

    // Glow effect
    ctx.strokeStyle = chart.glowColor;
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y + 6);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y + 6);
    }
    ctx.stroke();

    // Main line
    ctx.strokeStyle = chart.color;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();
  });
}

function drawServers(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Dark background
  ctx.fillStyle = "#121620";
  ctx.fillRect(0, 0, w, h);

  // Server racks
  for (let x = 100; x < w - 100; x += 130) {
    // Server body
    ctx.fillStyle = "rgba(18, 22, 32, 0.8)";
    ctx.fillRect(x, 100, 90, h - 200);

    // Server outline
    ctx.strokeStyle = "rgba(40, 60, 90, 0.6)";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, 100, 90, h - 200);

    // LED lights
    for (let ledY = 180; ledY < h - 180; ledY += 55) {
      const isGreen = random(null) > 0.25;
      const color = isGreen ? "rgba(0, 255, 120, 0.9)" : "rgba(255, 80, 80, 0.9)";

      // LED glow
      const gradient = ctx.createRadialGradient(x + 45, ledY + 15, 0, x + 45, ledY + 15, 25);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x + 45, ledY + 15, 25, 0, Math.PI * 2);
      ctx.fill();

      // LED core
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x + 45, ledY + 15, 15, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // LED highlight
      const highlightColor = isGreen ? "rgba(80, 255, 180, 0.8)" : "rgba(255, 150, 150, 0.8)";
      ctx.fillStyle = highlightColor;
      ctx.beginPath();
      ctx.ellipse(x + 42, ledY + 10, 5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawMatrix(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Dark background
  ctx.fillStyle = "#0a0f0a";
  ctx.fillRect(0, 0, w, h);

  // Multiple layers of digital rain
  const chars = ["$", "€", "¥", "₿", "BTC", "ETH", "0", "1", "♾"];

  for (let layer = 0; layer < 3; layer++) {
    const fontSize = 18 + layer * 6;
    const alpha = 1 - layer * 0.2;
    const count = 80;

    ctx.font = `${fontSize}px monospace`;
    ctx.fillStyle = `rgba(0, 200, 100, ${alpha})`;

    for (let i = 0; i < count; i++) {
      const x = random(null) * w;
      const y = random(null) * h;
      const char = chars[Math.floor(random(null) * chars.length)];
      ctx.fillText(char, x, y);
    }
  }
}

function drawVignette(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const centerX = w / 2;
  const centerY = h / 2;
  const maxRadius = Math.min(w, h) / 2;

  const gradient = ctx.createRadialGradient(
    centerX, centerY, 0,
    centerX, centerY, maxRadius
  );
  gradient.addColorStop(0, "rgba(0, 0, 0, 0)");
  gradient.addColorStop(0.7, "rgba(0, 0, 0, 0)");
  gradient.addColorStop(1, "rgba(0, 0, 0, 0.6)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
}