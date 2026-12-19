import { AbsoluteFill } from "remotion";

interface SubtitleWord {
  start: number;
  end: number;
  word: string;
  emoji: string;
}

interface ViralSubtitlesProps {
  words: SubtitleWord[];
  time: number;
}

export const ViralSubtitles: React.FC<ViralSubtitlesProps> = ({ words, time }) => {
  return (
    <AbsoluteFill>
      <canvas
        width={1080}
        height={1920}
        ref={(canvas) => {
          if (!canvas) return;
          const ctx = canvas.getContext("2d");
          if (!ctx) return;
          drawViralSubtitles(ctx, words, time);
        }}
        style={{ width: "100%", height: "100%", position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
      />
    </AbsoluteFill>
  );
};

// Color constants
const COLOR_TEXT = "#FFFFFF";
const COLOR_HIGHLIGHT = "#FFD700"; // Gold
const COLOR_MONEY = "#FFE164"; // Light gold
const COLOR_DANGER = "#FF6464"; // Red

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function getSemanticColor(word: string): string {
  const lower = word.toLowerCase();

  // Danger words (negative concepts)
  if (["pobre", "gastar", "ignorância", "escondem", "falha", "problema"].some(kw => lower.includes(kw))) {
    return COLOR_DANGER;
  }

  // Money/success words (positive financial concepts)
  if (["rico", "dinheiro", "salário", "bancos", "lucram", "segredo", "conta", "mudou", "sucesso", "melhor", "ganhar", "jogo", "progresso"].some(kw => lower.includes(kw))) {
    return COLOR_MONEY;
  }

  // Brain/system/knowledge words
  if (["cérebro", "programado", "sistema", "sobrevivência", "descobri", "financeiro", "apenas", "cento", "dias", "ano", "vezes", "longo", "prazo"].some(kw => lower.includes(kw))) {
    return COLOR_HIGHLIGHT;
  }

  return COLOR_TEXT;
}

function drawViralSubtitles(
  ctx: CanvasRenderingContext2D,
  words: SubtitleWord[],
  time: number
) {
  const w = 1080;
  const h = 1920;

  // Find active word
  let activeWord: SubtitleWord | null = null;
  for (const word of words) {
    if (word.start <= time && time < word.end) {
      activeWord = word;
      break;
    }
  }

  if (!activeWord) return;

  const { start, end, word, emoji } = activeWord;
  const duration = end - start;
  const progress = duration > 0 ? (time - start) / duration : 1;

  // Pop-in animation (first 15% of word duration)
  const popProgress = progress < 0.15 ? progress / 0.15 : 1;
  const scale = easeOutBack(popProgress);

  // Font settings
  const baseFontSize = 72;
  const fontSize = Math.round(baseFontSize * scale);

  // Use bold font for main text, emoji font for emoji
  const fontFamily = "Arial";
  ctx.font = `bold ${fontSize}px "${fontFamily}"`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Full text with emoji
  const fullText = emoji ? `${word} ${emoji}` : word;

  // Measure text
  const metrics = ctx.measureText(fullText);
  const textWidth = metrics.width;
  const textHeight = fontSize * 1.2; // Approximate height

  // Position - centered horizontally, elevated to avoid bottom crop
  const x = w / 2;
  const y = h - 500; // Higher up on screen

  // Glassmorphism box dimensions
  const paddingX = 30;
  const paddingY = 15;
  const boxX = x - textWidth / 2 - paddingX;
  const boxY = y - textHeight / 2 - paddingY;
  const boxWidth = textWidth + paddingX * 2;
  const boxHeight = textHeight + paddingY * 2;
  const borderRadius = 25;

  // Get semantic color for the word
  const wordColor = getSemanticColor(word);

  // Pulsing glow intensity
  const glowIntensity = 50 + 30 * Math.sin(time * 12);
  const glowColor = adjustColorBrightness(wordColor, glowIntensity);

  // Draw glassmorphism box (multiple layers for depth)
  drawGlassmorphismBox(ctx, boxX, boxY, boxWidth, boxHeight, borderRadius, time);

  // Draw text with thick black outline
  drawTextWithOutline(ctx, fullText, x, y, fontSize, glowColor);

  // Animated underline
  const lineY = y + textHeight / 2 + 15;
  const lineWidth = textWidth * progress;
  ctx.strokeStyle = glowColor;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - textWidth / 2, lineY);
  ctx.lineTo(x - textWidth / 2 + lineWidth, lineY);
  ctx.stroke();
}

function drawGlassmorphismBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  time: number
) {
  // Multiple layers for glass effect
  for (let i = 0; i < 5; i++) {
    const alpha = 0.12 * (1 - i * 0.15);
    const layerRadius = radius + i * 3;
    const inset = i;

    // Background layer
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    drawRoundedRect(ctx, x - inset, y - inset, width + inset * 2, height + inset * 2, layerRadius);
    ctx.fill();

    // Border layer
    const borderAlpha = 0.3 * (1 - i * 0.15);
    ctx.strokeStyle = `rgba(255, 255, 255, ${borderAlpha})`;
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, x - inset, y - inset, width + inset * 2, height + inset * 2, layerRadius);
    ctx.stroke();
  }

  // Animated bright border
  const borderAlpha = 0.6 + 0.4 * Math.sin(time * 8);
  ctx.strokeStyle = `rgba(255, 255, 255, ${borderAlpha})`;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, x, y, width, height, radius);
  ctx.stroke();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawTextWithOutline(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontSize: number,
  color: string
) {
  const outlineWidth = 4;

  // Draw outline (multiple passes for thickness)
  ctx.fillStyle = "#000000";
  ctx.font = `bold ${fontSize}px "Arial"`;

  for (let dx = -outlineWidth; dx <= outlineWidth; dx++) {
    for (let dy = -outlineWidth; dy <= outlineWidth; dy++) {
      if (dx !== 0 || dy !== 0) {
        ctx.fillText(text, x + dx, y + dy);
      }
    }
  }

  // Draw main text
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function adjustColorBrightness(hexColor: string, amount: number): string {
  // Convert hex to RGB
  const hex = hexColor.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  // Adjust brightness
  const newR = Math.min(255, Math.max(0, r + amount));
  const newG = Math.min(255, Math.max(0, g + amount));
  const newB = Math.min(255, Math.max(0, b + amount));

  // Convert back to hex
  return `#${newR.toString(16).padStart(2, "0")}${newG.toString(16).padStart(2, "0")}${newB.toString(16).padStart(2, "0")}`;
}