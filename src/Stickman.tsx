import { AbsoluteFill } from "remotion";

type Emotion = "surpreso" | "evil" | "dollar_eyes" | "rico" | "normal" | "triste";

interface StickmanProps {
  emotion: Emotion;
  frame: number;
  fps: number;
}

export const Stickman: React.FC<StickmanProps> = ({ emotion, frame, fps }) => {
  return (
    <AbsoluteFill>
      <canvas
        width={1080}
        height={1920}
        ref={(canvas) => {
          if (!canvas) return;
          const ctx = canvas.getContext("2d");
          if (!ctx) return;
          drawStickman(ctx, emotion, frame, fps);
        }}
        style={{ width: "100%", height: "100%", pointerEvents: "none" }}
      />
    </AbsoluteFill>
  );
};

function drawStickman(
  ctx: CanvasRenderingContext2D,
  emotion: Emotion,
  frame: number,
  fps: number
) {
  const cx = 540;
  let cy = 1100;

  // Breathing/sway animation
  const time = frame / fps;
  const offsetY = Math.sin(time * 0.2) * 4;
  cy += offsetY;

  // Colors based on emotion
  const bodyColor = "#f0f0ff";
  let headColor = "#f0f0ff";

  switch (emotion) {
    case "rico":
    case "dollar_eyes":
      headColor = "#FFD700"; // Gold
      break;
    case "triste":
      headColor = "#6496FF";
      break;
  }

  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Body (Torso)
  ctx.strokeStyle = bodyColor;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 80);
  ctx.lineTo(cx, cy + 120);
  ctx.stroke();

  // Head
  const headR = 90;
  ctx.fillStyle = headColor;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy - 200, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Face expressions
  drawFace(ctx, emotion, cx, cy - 200, headR, frame);

  // Arms with animation
  const armAngle = Math.sin(time * 0.3) * 0.3;
  const leftHandX = cx - 150 - Math.cos(armAngle) * 30;
  const leftHandY = cy - 20 + Math.sin(armAngle) * 40;
  const rightHandX = cx + 150 + Math.cos(armAngle) * 30;
  const rightHandY = cy - 20 - Math.sin(armAngle) * 40;

  // Left arm
  ctx.strokeStyle = bodyColor;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 40);
  ctx.lineTo(cx - 80, cy + 20);
  ctx.lineTo(leftHandX, leftHandY);
  ctx.stroke();

  // Right arm
  ctx.beginPath();
  ctx.moveTo(cx, cy - 40);
  ctx.lineTo(cx + 80, cy + 20);
  ctx.lineTo(rightHandX, rightHandY);
  ctx.stroke();

  // Legs
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 120);
  ctx.lineTo(cx - 60, cy + 320);
  ctx.lineTo(cx - 70, cy + 450);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx, cy + 120);
  ctx.lineTo(cx + 60, cy + 320);
  ctx.lineTo(cx + 70, cy + 450);
  ctx.stroke();

  // Accessories for specific emotions
  if (emotion === "rico" || emotion === "dollar_eyes") {
    // Top hat
    drawTopHat(ctx, cx, cy - 200 - headR);
    // Monocle
    drawMonocle(ctx, cx + 20, cy - 200 - 20);
  }
}

function drawFace(
  ctx: CanvasRenderingContext2D,
  emotion: Emotion,
  cx: number,
  cy: number,
  headR: number,
  frame: number
) {
  const eyeY = cy - 40;
  const mouthY = cy + 40;

  switch (emotion) {
    case "dollar_eyes":
      // Dollar sign eyes
      ctx.fillStyle = "#009600";
      ctx.font = "bold 70px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("$", cx - 45, eyeY);
      ctx.fillText("$", cx + 45, eyeY);

      // Shocked mouth
      ctx.fillStyle = "#c83232";
      ctx.beginPath();
      ctx.ellipse(cx, mouthY + 20, 20, 25, 0, 0, Math.PI * 2);
      ctx.fill();
      break;

    case "evil":
      // Evil eyes (slanted lines)
      ctx.strokeStyle = "#ff3232";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";

      // Left eye
      ctx.beginPath();
      ctx.moveTo(cx - 50, eyeY - 10);
      ctx.lineTo(cx - 20, eyeY + 10);
      ctx.stroke();

      // Right eye
      ctx.beginPath();
      ctx.moveTo(cx + 20, eyeY + 10);
      ctx.lineTo(cx + 50, eyeY - 10);
      ctx.stroke();

      // Evil smile
      ctx.strokeStyle = "#ff3232";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, mouthY + 10, 40, 0, Math.PI, false);
      ctx.stroke();
      break;

    case "surpreso":
      // Wide eyes
      ctx.fillStyle = "#141414";
      ctx.beginPath();
      ctx.ellipse(cx - 35, eyeY, 15, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + 35, eyeY, 15, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Open mouth
      ctx.fillStyle = "#141414";
      ctx.beginPath();
      ctx.ellipse(cx, mouthY + 20, 15, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      break;

    case "rico":
      // Cool/smug eyes (half closed)
      ctx.fillStyle = "#141414";
      ctx.beginPath();
      ctx.ellipse(cx - 35, eyeY - 5, 18, 8, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + 35, eyeY - 5, 18, 8, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Smug smile
      ctx.strokeStyle = "#141414";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, mouthY + 5, 35, 0.1, Math.PI - 0.1, false);
      ctx.stroke();
      break;

    default: // normal
      // Normal eyes
      ctx.fillStyle = "#141414";
      ctx.beginPath();
      ctx.ellipse(cx - 35, eyeY, 12, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + 35, eyeY, 12, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // Neutral mouth
      ctx.strokeStyle = "#141414";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, mouthY + 10, 30, 0, Math.PI, false);
      ctx.stroke();
      break;
  }

  // Blinking animation (deterministic - using frame-based randomness)
  const blinkSeed = Math.sin(frame * 0.1 + emotion.length * 100) * 10000;
  const blinkValue = (blinkSeed - Math.floor(blinkSeed)) * 10000;
  if (blinkValue < 50) { // ~0.5% chance per frame
    ctx.fillStyle = headR === 90 ? "#f0f0ff" : "#FFD700";
    ctx.beginPath();
    ctx.ellipse(cx - 35, eyeY, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 35, eyeY, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTopHat(ctx: CanvasRenderingContext2D, cx: number, headTop: number) {
  ctx.fillStyle = "#1a1a1a";
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 3;

  // Brim
  ctx.beginPath();
  ctx.ellipse(cx, headTop + 10, 110, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crown
  ctx.beginPath();
  ctx.moveTo(cx - 70, headTop + 10);
  ctx.lineTo(cx - 60, headTop - 100);
  ctx.lineTo(cx + 60, headTop - 100);
  ctx.lineTo(cx + 70, headTop + 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hat band
  ctx.fillStyle = "#FFD700";
  ctx.fillRect(cx - 70, headTop - 15, 140, 10);
}

function drawMonocle(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, 30, 0, Math.PI * 2);
  ctx.stroke();

  // Chain
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 30, y);
  ctx.lineTo(x + 60, y - 20);
  ctx.stroke();
}