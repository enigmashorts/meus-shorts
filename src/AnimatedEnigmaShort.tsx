import { PhotoScene } from "./PhotoScene";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
  Audio,
  interpolate,
  Easing,
} from "remotion";
import captionsData from "../public/captions.json";

// ==========================================
// WORD BOUNDARIES from public/captions.json
// ==========================================
interface WordBoundary {
  word: string;
  start: number;
  end: number;
}

const words: WordBoundary[] = captionsData;

// ==========================================
// SCENE TIMESTAMPS
// ==========================================
const SCENES = [
  { id: 1, start: 0.0, end: 4.7, component: "EarthFromSpace" },
  { id: 2, start: 4.7, end: 9.4, component: "FragileBlueMarble" },
  { id: 3, start: 9.4, end: 14.1, component: "AstronautSpacewalk" },
  { id: 4, start: 14.1, end: 18.8, component: "OrbitalView" },
  { id: 5, start: 18.8, end: 23.5, component: "GroundToSpacePerspective" },
  { id: 6, start: 23.5, end: 28.2, component: "DailyWonder" },
  { id: 7, start: 28.2, end: 32.9, component: "ConnectedHumanity" },
  { id: 8, start: 32.9, end: 37.656, component: "OverviewEffectFinal" },
];

// ==========================================
// STYLE CONSTANTS
// ==========================================
const FONT_FAMILY = "Arial Black, Arial, sans-serif";
const ACTIVE_WORD_COLOR = "#FFD700";
const CAPTION_OFFSET_MS = -150;

// ==========================================
// ADVANCED PROCEDURAL BACKGROUND & STARS
// (2 distinct star layers with parallax leve, radial gradient, and vignette)
// ==========================================
const ParallaxStarField: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <>
      {/* Layer 1: Slow twinkling distant stars */}
      {[...Array(120)].map((_, i) => {
        const speed = 0.1;
        const x = ((i * 127) + frame * speed * 0.2) % 1080;
        const y = (i * 283) % 1920;
        const size = Math.max(0.6, (i * 3) % 1.8);
        const opacity = 0.2 + Math.sin(frame * 0.03 + i * 1.5) * 0.25;
        return (
          <circle
            key={`l1-${i}`}
            cx={x}
            cy={y}
            r={size}
            fill={i % 4 === 0 ? "#93c5fd" : i % 5 === 0 ? "#fde047" : "#ffffff"}
            opacity={Math.max(0.1, opacity)}
          />
        );
      })}
      {/* Layer 2: Faster foreground drifting stars */}
      {[...Array(60)].map((_, i) => {
        const speed = 0.35;
        const x = ((i * 199) + frame * speed) % 1080;
        const y = ((i * 311) + Math.sin(i) * 50) % 1920;
        const size = Math.max(1.2, (i * 7) % 2.8);
        const opacity = 0.4 + Math.cos(frame * 0.06 + i) * 0.4;
        return (
          <circle
            key={`l2-${i}`}
            cx={x}
            cy={y}
            r={size}
            fill="#ffffff"
            opacity={Math.max(0.2, opacity)}
            filter="blur(0.5px)"
          />
        );
      })}
    </>
  );
};

const BackgroundGradient: React.FC<{ frame: number }> = ({ frame }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: "radial-gradient(circle at 50% 45%, #0f172a 0%, #090d16 55%, #020617 100%)",
    }}
  >
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <ParallaxStarField frame={frame} />
      {/* Vignette overlay */}
      <rect width="1080" height="1920" fill="url(#vignetteGrad)" />
      <defs>
        <radialGradient id="vignetteGrad" cx="50%" cy="50%" r="72%">
          <stop offset="35%" stopColor="#000000" stopOpacity="0" />
          <stop offset="90%" stopColor="#020617" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.98" />
        </radialGradient>
      </defs>
    </svg>
  </div>
);

// ==========================================
// SCENE COMPONENTS WITH ADVANCED PROCEDURAL ART
// (Directional lighting, multi-layer glow, fine orbital rings, subtle textures)
// ==========================================

const EarthFromSpace: React.FC<{ frame: number; fps: number; sceneProgress: number }> = ({ frame, sceneProgress }) => {
  // Frame 0 has exactly zero delay/fade/transform initial (scale=1 at frame 0)
  const scale = frame === 0 ? 1 : interpolate(sceneProgress, [0, 1], [1, 1.06], { easing: Easing.bezier(0.25, 1, 0.5, 1), extrapolateRight: "clamp" });
  const rot = frame * 0.18;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <BackgroundGradient frame={frame} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, transform: `scale(${scale})` }}>
        <defs>
          {/* Directional lighting: sun from top-left */}
          <radialGradient id="earthDirectionalGrad" cx="30%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="35%" stopColor="#0284c7" />
            <stop offset="75%" stopColor="#0369a1" />
            <stop offset="95%" stopColor="#0c4a6e" />
            <stop offset="100%" stopColor="#020617" />
          </radialGradient>
          <radialGradient id="atmoGlow1" cx="50%" cy="50%" r="50%">
            <stop offset="65%" stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="88%" stopColor="#38bdf8" stopOpacity="0.35" />
            <stop offset="98%" stopColor="#7dd3fc" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#bae6fd" stopOpacity="1" />
          </radialGradient>
          <filter id="multiGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="25" result="blur1" />
            <feGaussianBlur stdDeviation="10" result="blur2" />
            <feMerge>
              <feMergeNode in="blur1" />
              <feMergeNode in="blur2" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Multi-layered planet glow */}
        <circle cx="540" cy="960" r="475" fill="none" stroke="#38bdf8" strokeWidth="12" opacity="0.2" filter="url(#multiGlow)" />
        <circle cx="540" cy="960" r="462" fill="none" stroke="#7dd3fc" strokeWidth="4" opacity="0.5" />

        {/* Fine orbital rings */}
        <g transform={`rotate(${rot * 0.4}, 540, 960)`}>
          <ellipse cx="540" cy="960" rx="590" ry="185" fill="none" stroke="#38bdf8" strokeWidth="2" opacity="0.45" strokeDasharray="16 10" />
          <ellipse cx="540" cy="960" rx="650" ry="205" fill="none" stroke="#fde047" strokeWidth="1.2" opacity="0.3" strokeDasharray="4 8" />
        </g>

        {/* Base Planet with Directional Shading */}
        <circle cx="540" cy="960" r="450" fill="url(#earthDirectionalGrad)" filter="url(#multiGlow)" />

        {/* Subtle procedural continents & cloud bands */}
        <g transform={`rotate(${rot}, 540, 960)`} opacity="0.88">
          <path d="M370,780 Q480,700 580,770 Q690,690 770,810 Q740,960 600,1030 Q470,1060 380,910 Z" fill="#15803d" opacity="0.75" />
          <path d="M440,1110 Q550,1050 660,1130 Q630,1290 470,1260 Z" fill="#166534" opacity="0.7" />
          <path d="M690,730 Q760,680 810,780 Q790,890 710,840 Z" fill="#15803d" opacity="0.7" />
          {/* Cloud swirls */}
          <path d="M320,850 Q450,800 560,880 Q670,830 780,890" fill="none" stroke="#ffffff" strokeWidth="18" strokeLinecap="round" opacity="0.3" filter="blur(6px)" />
          <path d="M380,1080 Q500,1020 620,1090" fill="none" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" opacity="0.25" filter="blur(5px)" />
        </g>

        {/* Atmosphere Edge Overlay */}
        <circle cx="540" cy="960" r="450" fill="url(#atmoGlow1)" />

        {/* Terminator shadow (night side gradient overlay) */}
        <path d="M90,960 A450,450 0 0,0 990,960 A450,220 0 0,1 90,960 Z" fill="#020617" opacity="0.45" />
      </svg>
    </div>
  );
};

const FragileBlueMarble: React.FC<{ frame: number; fps: number; sceneProgress: number }> = ({ frame, sceneProgress }) => {
  const yShift = interpolate(sceneProgress, [0, 1], [-25, 25], { easing: Easing.inOut(Easing.sin), extrapolateRight: "clamp" });
  const rot = frame * 0.22;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <BackgroundGradient frame={frame} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, transform: `translateY(${yShift}px)` }}>
        <defs>
          <radialGradient id="marbleDirectional" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#93c5fd" />
            <stop offset="35%" stopColor="#3b82f6" />
            <stop offset="70%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </radialGradient>
          <radialGradient id="amberGlow" cx="50%" cy="50%" r="50%">
            <stop offset="50%" stopColor="#f59e0b" stopOpacity="0" />
            <stop offset="85%" stopColor="#fbbf24" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#fef3c7" stopOpacity="0.6" />
          </radialGradient>
        </defs>

        {/* Fine orbital rings */}
        <ellipse cx="540" cy="960" rx="570" ry="175" fill="none" stroke="#60a5fa" strokeWidth="2.5" opacity="0.4" transform="rotate(-12, 540, 960)" />

        <circle cx="540" cy="960" r="480" fill="url(#marbleDirectional)" />
        <g transform={`rotate(${rot}, 540, 960)`} opacity="0.82">
          <path d="M240,680 Q400,630 520,690 Q660,660 760,770 Q730,960 550,1030 Q370,1060 270,900 Z" fill="#15803d" opacity="0.7" />
          <ellipse cx="420" cy="720" rx="170" ry="55" fill="#ffffff" opacity="0.3" filter="blur(4px)" />
          <ellipse cx="660" cy="1110" rx="130" ry="45" fill="#ffffff" opacity="0.25" filter="blur(4px)" />
        </g>
        <circle cx="540" cy="960" r="480" fill="url(#amberGlow)" />
        <circle cx="540" cy="960" r="480" stroke="#93c5fd" strokeWidth="3.5" fill="none" opacity="0.5" />
      </svg>
    </div>
  );
};

const AstronautSpacewalk: React.FC<{ frame: number; fps: number; sceneProgress: number }> = ({ frame, sceneProgress }) => {
  const float = Math.sin(sceneProgress * Math.PI * 2) * 22;
  const rot = Math.sin(sceneProgress * Math.PI) * 3.5;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <BackgroundGradient frame={frame} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        {/* Distant Earth curvature with atmospheric glow */}
        <path d="M-200,2050 Q540,1380 1280,2050 Z" fill="#0369a1" opacity="0.45" />
        <path d="M-200,2050 Q540,1380 1280,2050 Z" fill="none" stroke="#38bdf8" strokeWidth="5" opacity="0.7" filter="blur(2px)" />

        {/* Astronaut and HUD elements */}
        <g transform={`translate(700, ${730 + float}) rotate(${rot})`}>
          {/* Backpack & tether */}
          <rect x="-50" y="65" width="100" height="140" rx="16" fill="#334155" stroke="#64748b" strokeWidth="2.5" />
          <rect x="-28" y="95" width="56" height="80" rx="8" fill="#1e293b" />
          {/* Suit body */}
          <path d="M-45,55 L45,55 L60,200 L-60,200 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2.5" />
          {/* Helmet */}
          <ellipse cx="0" cy="10" rx="58" ry="62" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="2.5" />
          <ellipse cx="0" cy="10" rx="44" ry="48" fill="#0f172a" />
          {/* Gold visor reflection with multi-layer sheen */}
          <ellipse cx="-8" cy="5" rx="34" ry="38" fill="url(#visorGrad)" opacity="0.95" />
          <ellipse cx="12" cy="-6" rx="14" ry="20" fill="#ffffff" opacity="0.45" filter="blur(3px)" />
        </g>

        <defs>
          <linearGradient id="visorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="45%" stopColor="#d97706" />
            <stop offset="80%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};

const OrbitalView: React.FC<{ frame: number; fps: number; sceneProgress: number }> = ({ frame, sceneProgress }) => {
  const sunPos = interpolate(sceneProgress, [0, 1], [-80, 280], { easing: Easing.bezier(0.2, 0.8, 0.4, 1), extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <BackgroundGradient frame={frame} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="1" />
            <stop offset="25%" stopColor="#fbbf24" stopOpacity="0.9" />
            <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Sun flare */}
        <circle cx={220 + sunPos} cy="420" r="200" fill="url(#sunGlow)" filter="blur(18px)" />
        <circle cx={220 + sunPos} cy="420" r="65" fill="#ffffff" />

        {/* Planetary Horizon with curve */}
        <circle cx="540" cy="1320" r="620" fill="#0284c7" />
        <path d="M-100,870 Q540,770 1180,870" stroke="#38bdf8" strokeWidth="7" fill="none" opacity="0.85" filter="blur(1px)" />
        <path d="M-100,870 Q540,770 1180,870 L1180,1920 L-100,1920 Z" fill="#0f172a" opacity="0.92" />

        {/* Orbital Grid Lines */}
        <g stroke="#38bdf8" strokeWidth="1.2" opacity="0.3">
          <line x1="540" y1="180" x2="540" y2="1200" strokeDasharray="12 12" />
          <ellipse cx="540" cy="870" rx="380" ry="130" fill="none" />
          <ellipse cx="540" cy="870" rx="520" ry="190" fill="none" />
        </g>
      </svg>
    </div>
  );
};

const GroundToSpacePerspective: React.FC<{ frame: number; fps: number; sceneProgress: number }> = ({ frame, sceneProgress }) => {
  const scale = interpolate(sceneProgress, [0, 1], [1, 1.12], { easing: Easing.bezier(0.25, 1, 0.5, 1), extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <BackgroundGradient frame={frame} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, transform: `scale(${scale})` }}>
        <defs>
          <linearGradient id="atmoTransition" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#020617" />
            <stop offset="35%" stopColor="#0f172a" />
            <stop offset="70%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>

        <rect width="1080" height="1920" fill="url(#atmoTransition)" opacity="0.8" />

        {/* Horizon silhouette */}
        <path d="M0,1660 Q270,1630 540,1650 Q810,1620 1080,1640 L1080,1920 L0,1920 Z" fill="#020617" />

        {/* City/Ground lights */}
        {[...Array(35)].map((_, i) => (
          <circle
            key={i}
            cx={40 + (i * 30)}
            cy={1685 + (i * 4) % 18}
            r={1.8}
            fill="#fbbf24"
            opacity={0.65 + (i % 3) * 0.2}
          />
        ))}

        {/* Beam into space */}
        <polygon points="490,1650 590,1650 650,180 430,180" fill="#38bdf8" opacity="0.18" />
      </svg>
    </div>
  );
};

const DailyWonder: React.FC<{ frame: number; fps: number; sceneProgress: number }> = ({ frame, sceneProgress }) => {
  const sunY = interpolate(sceneProgress, [0, 1], [1080, 740], { easing: Easing.bezier(0.2, 0.8, 0.4, 1), extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, #0f172a 0%, #1e1b4b 35%, #c2410c 75%, #f59e0b 100%)",
        }}
      />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="sunsetGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="45%" stopColor="#f97316" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="540" cy={sunY} r="190" fill="url(#sunsetGlow)" filter="blur(22px)" />
        <circle cx="540" cy={sunY} r="95" fill="#fef08a" />

        {/* Atmospheric rings */}
        <ellipse cx="540" cy={sunY} rx="320" ry="95" fill="none" stroke="#fed7aa" strokeWidth="2.5" opacity="0.55" />
        <ellipse cx="540" cy={sunY} rx="440" ry="135" fill="none" stroke="#f97316" strokeWidth="1.8" opacity="0.35" />
      </svg>
    </div>
  );
};

const ConnectedHumanity: React.FC<{ frame: number; fps: number; sceneProgress: number }> = ({ frame, sceneProgress }) => {
  const ripple1 = interpolate(sceneProgress, [0, 1], [80, 720], { easing: Easing.cubic.out, extrapolateRight: "clamp" });
  const ripple2 = interpolate((sceneProgress + 0.5) % 1, [0, 1], [80, 720], { easing: Easing.cubic.out, extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <BackgroundGradient frame={frame} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <circle cx="540" cy="960" r="430" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" opacity="0.85" />

        {/* Ripples / Connections */}
        <circle cx="540" cy="960" r={ripple1} fill="none" stroke="#38bdf8" strokeWidth="3.5" opacity={Math.max(0, 1 - sceneProgress)} />
        <circle cx="540" cy="960" r={ripple2} fill="none" stroke="#60a5fa" strokeWidth="2.5" opacity={Math.max(0, 1 - ((sceneProgress + 0.5) % 1))} />

        {/* Connection Nodes */}
        {[...Array(14)].map((_, i) => {
          const angle = (i / 14) * Math.PI * 2 + frame * 0.006;
          const cx = 540 + Math.cos(angle) * 330;
          const cy = 960 + Math.sin(angle) * 330;
          return (
            <g key={i}>
              <line x1="540" y1="960" x2={cx} y2={cy} stroke="#38bdf8" strokeWidth="1.8" opacity="0.45" />
              <circle cx={cx} cy={cy} r="6.5" fill="#fde047" />
              <circle cx={cx} cy={cy} r="13" fill="none" stroke="#38bdf8" strokeWidth="1.8" opacity="0.65" />
            </g>
          );
        })}
        <circle cx="540" cy="960" r="18" fill="#38bdf8" />
      </svg>
    </div>
  );
};

const OverviewEffectFinal: React.FC<{ frame: number; fps: number; sceneProgress: number }> = ({ frame, sceneProgress }) => {
  const pulse = Math.sin(sceneProgress * Math.PI * 2) * 0.025 + 1;
  const rot = frame * 0.12;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <BackgroundGradient frame={frame} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, transform: `scale(${pulse})` }}>
        <defs>
          <radialGradient id="finalGlow" cx="50%" cy="50%" r="65%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="55%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#0f172a" />
          </radialGradient>
        </defs>

        <circle cx="540" cy="960" r="490" fill="url(#finalGlow)" />
        <circle cx="540" cy="960" r="490" fill="none" stroke="#fde047" strokeWidth="6.5" opacity="0.9" />
        <circle cx="540" cy="960" r="520" fill="none" stroke="#38bdf8" strokeWidth="2.5" opacity="0.45" strokeDasharray="10 8" />

        <g transform={`rotate(${rot}, 540, 960)`} opacity="0.88">
          <path d="M350,810 Q480,730 600,790 Q720,720 790,850 Q760,1010 580,1070 Q430,1090 340,930 Z" fill="#15803d" opacity="0.82" />
        </g>
      </svg>
    </div>
  );
};

// ==========================================
// MAIN COMPONENT
// ==========================================
export const AnimatedEnigmaShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTimeMs = frame * (1000 / fps);
  const currentTime = frame / fps;

  let activeSceneIndex = SCENES.findIndex((s) => currentTime >= s.start && currentTime < s.end);
  if (activeSceneIndex === -1) activeSceneIndex = SCENES.length - 1;
  const activeScene = SCENES[activeSceneIndex];
  const sceneProgress = (currentTime - activeScene.start) / (activeScene.end - activeScene.start);

  // Crossfade calculation: exactly 3 frames crossfade (fade-in) only on transitions AFTER scene 1
  const CROSSFADE_FRAMES = 3;
  let nextSceneIndex = -1;
  let crossfadeOpacity = 1;

  if (activeSceneIndex > 0 && activeSceneIndex < SCENES.length - 1) {
    const sceneStartFrame = activeScene.start * fps;
    const framesSinceStart = frame - sceneStartFrame;
    if (framesSinceStart < CROSSFADE_FRAMES) {
      nextSceneIndex = activeSceneIndex - 1;
      crossfadeOpacity = framesSinceStart / CROSSFADE_FRAMES;
    }
  }

  const activeWord = words.find(
    (w) => currentTimeMs + CAPTION_OFFSET_MS >= w.start && currentTimeMs + CAPTION_OFFSET_MS < w.end
  );

  const renderSceneByIndex = (index: number, opacity: number) => {
    const scene = SCENES[index];
    const sProgress = (currentTime - scene.start) / (scene.end - scene.start);
    const props = { frame, fps, sceneProgress: Math.max(0, Math.min(1, sProgress)) };

    let content = <EarthFromSpace {...props} />;
    switch (scene.component) {
      case "EarthFromSpace": content = <EarthFromSpace {...props} />; break;
      case "FragileBlueMarble": content = <PhotoScene sceneIndex={1} durationInFrames={Math.max(1, Math.round((scene.end - scene.start) * fps))} />; break;
      case "AstronautSpacewalk": content = <PhotoScene sceneIndex={2} durationInFrames={Math.max(1, Math.round((scene.end - scene.start) * fps))} />; break;
      case "OrbitalView": content = <PhotoScene sceneIndex={3} durationInFrames={Math.max(1, Math.round((scene.end - scene.start) * fps))} />; break;
      case "GroundToSpacePerspective": content = <PhotoScene sceneIndex={4} durationInFrames={Math.max(1, Math.round((scene.end - scene.start) * fps))} />; break;
      case "DailyWonder": content = <PhotoScene sceneIndex={5} durationInFrames={Math.max(1, Math.round((scene.end - scene.start) * fps))} />; break;
      case "ConnectedHumanity": content = <PhotoScene sceneIndex={6} durationInFrames={Math.max(1, Math.round((scene.end - scene.start) * fps))} />; break;
      case "OverviewEffectFinal": content = <PhotoScene sceneIndex={8} durationInFrames={Math.max(1, Math.round((scene.end - scene.start) * fps))} />; break;
    }

    return (
      <div style={{ position: "absolute", inset: 0, opacity, transition: "none" }}>
        {content}
      </div>
    );
  };

  // Micro-pop for active word (2-3 frames pop animation using frame modulo / timing)
  const isWordActive = activeWord !== undefined;
  // If active word is present, we can compute a micro-pop scale
  const wordStartFrame = activeWord ? Math.round((activeWord.start - CAPTION_OFFSET_MS) / (1000 / fps)) : 0;
  const wordFramesElapsed = frame - wordStartFrame;
  const isPopFrame = wordFramesElapsed >= 0 && wordFramesElapsed <= 3;
  const wordScale = isPopFrame ? 1.18 : 1.12;

  return (
    <AbsoluteFill>
      {/* Background / Scene layer with smooth crossfade and zero delay at frame 0 */}
      {nextSceneIndex !== -1 ? (
        <>
          {renderSceneByIndex(nextSceneIndex, 1 - crossfadeOpacity)}
          {renderSceneByIndex(activeSceneIndex, crossfadeOpacity)}
        </>
      ) : (
        renderSceneByIndex(activeSceneIndex, 1)
      )}

      {/* High-legibility captions in safe area (bottom 10%) with micro-pop, outline, and high-contrast shadow */}
      <div
        style={{
          position: "absolute",
          bottom: "10%",
          left: "6%",
          right: "6%",
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: "12px",
          fontSize: "68px",
          fontWeight: 900,
          fontFamily: FONT_FAMILY,
          textTransform: "uppercase",
          textAlign: "center",
          color: "#FFFFFF",
          textShadow: `
            -4px -4px 0 #000,
             4px -4px 0 #000,
            -4px  4px 0 #000,
             4px  4px 0 #000,
             0 8px 16px rgba(0, 0, 0, 0.98),
             0 0 30px rgba(0,0,0,0.9)
          `,
          zIndex: 10,
        }}
      >
        {activeWord && (
          <span
            style={{
              color: ACTIVE_WORD_COLOR,
              transform: `scale(${wordScale})`,
              display: "inline-block",
              transition: "transform 0.05s ease-out",
              textShadow: `
                -4px -4px 0 #000,
                 4px -4px 0 #000,
                -4px  4px 0 #000,
                 4px  4px 0 #000,
                 0 0 35px rgba(255, 215, 0, 0.85),
                 0 8px 16px rgba(0, 0, 0, 0.98)
              `,
            }}
          >
            {activeWord.word}
          </span>
        )}
      </div>

      <Audio src={staticFile("narration.mp3")} />
    </AbsoluteFill>
  );
};

export default AnimatedEnigmaShort;

