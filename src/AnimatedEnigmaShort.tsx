import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
  Audio,
  interpolate,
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
// ENHANCED PROCEDURAL BACKGROUND & STARS
// ==========================================
const ParallaxStarField: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <>
      {[...Array(90)].map((_, i) => {
        const speed = 0.2 + (i % 5) * 0.15;
        const x = ((i * 137) + frame * speed * 0.3) % 1080;
        const y = (i * 271) % 1920;
        const size = Math.max(0.8, (i * 3) % 2.5);
        const opacity = 0.2 + Math.sin(frame * 0.05 + i) * 0.3;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={size}
            fill={i % 3 === 0 ? "#60a5fa" : i % 7 === 0 ? "#fde047" : "#ffffff"}
            opacity={Math.max(0.1, opacity)}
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
      background: "radial-gradient(circle at 50% 45%, #1e293b 0%, #0f172a 50%, #020617 100%)",
    }}
  >
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <ParallaxStarField frame={frame} />
      {/* Vignette overlay */}
      <rect width="1080" height="1920" fill="url(#vignetteGrad)" />
      <defs>
        <radialGradient id="vignetteGrad" cx="50%" cy="50%" r="70%">
          <stop offset="40%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0.85" />
        </radialGradient>
      </defs>
    </svg>
  </div>
);

// ==========================================
// SCENE COMPONENTS WITH ENHANCED PROCEDURAL ART
// ==========================================

const EarthFromSpace: React.FC<{ frame: number; fps: number; sceneProgress: number }> = ({ frame, sceneProgress }) => {
  const scale = interpolate(sceneProgress, [0, 1], [1, 1.08], { extrapolateRight: "clamp" });
  const rot = frame * 0.15;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <BackgroundGradient frame={frame} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, transform: `scale(${scale})` }}>
        <defs>
          <radialGradient id="earthGrad" cx="40%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="40%" stopColor="#0284c7" />
            <stop offset="80%" stopColor="#0369a1" />
            <stop offset="100%" stopColor="#0c4a6e" />
          </radialGradient>
          <radialGradient id="atmosphereGlow" cx="50%" cy="50%" r="50%">
            <stop offset="70%" stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="92%" stopColor="#38bdf8" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.8" />
          </radialGradient>
          <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="18" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Multi-layered planet glow */}
        <circle cx="540" cy="960" r="465" fill="none" stroke="#38bdf8" strokeWidth="8" opacity="0.3" filter="url(#glowFilter)" />
        <circle cx="540" cy="960" r="455" fill="none" stroke="#7dd3fc" strokeWidth="3" opacity="0.6" />

        {/* Orbital rings */}
        <g transform={`rotate(${rot * 0.5}, 540, 960)`}>
          <ellipse cx="540" cy="960" rx="580" ry="190" fill="none" stroke="#38bdf8" strokeWidth="2.5" opacity="0.4" strokeDasharray="12 8" />
          <ellipse cx="540" cy="960" rx="640" ry="210" fill="none" stroke="#fde047" strokeWidth="1.5" opacity="0.25" />
        </g>

        {/* Base Planet */}
        <circle cx="540" cy="960" r="450" fill="url(#earthGrad)" filter="url(#glowFilter)" />

        {/* Subtle procedural continents */}
        <g transform={`rotate(${rot}, 540, 960)}`} opacity="0.85">
          <path d="M380,800 Q480,720 580,780 Q680,700 760,820 Q730,960 600,1020 Q480,1050 390,920 Z" fill="#15803d" opacity="0.75" />
          <path d="M450,1100 Q550,1050 650,1120 Q620,1280 480,1250 Z" fill="#166534" opacity="0.7" />
          <path d="M680,750 Q750,700 800,800 Q780,900 700,850 Z" fill="#15803d" opacity="0.7" />
        </g>

        {/* Atmosphere Overlay */}
        <circle cx="540" cy="960" r="450" fill="url(#atmosphereGlow)" />
      </svg>
    </div>
  );
};

const FragileBlueMarble: React.FC<{ frame: number; fps: number; sceneProgress: number }> = ({ frame, sceneProgress }) => {
  const yShift = interpolate(sceneProgress, [0, 1], [-30, 30], { extrapolateRight: "clamp" });
  const rot = frame * 0.2;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <BackgroundGradient frame={frame} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, transform: `translateY(${yShift}px)` }}>
        <defs>
          <radialGradient id="marbleGrad" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="50%" stopColor="#2563eb" />
            <stop offset="90%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </radialGradient>
          <radialGradient id="amberGlow" cx="50%" cy="50%" r="50%">
            <stop offset="60%" stopColor="#f59e0b" stopOpacity="0" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.35" />
          </radialGradient>
        </defs>

        {/* Orbital rings */}
        <ellipse cx="540" cy="960" rx="560" ry="180" fill="none" stroke="#60a5fa" strokeWidth="2" opacity="0.35" transform="rotate(-15, 540, 960)" />

        <circle cx="540" cy="960" r="480" fill="url(#marbleGrad)" />
        <g transform={`rotate(${rot}, 540, 960)}`} opacity="0.8">
          <path d="M250,700 Q400,650 520,710 Q650,680 750,780 Q720,950 550,1020 Q380,1050 280,900 Z" fill="#15803d" opacity="0.65" />
          <ellipse cx="420" cy="720" rx="160" ry="50" fill="#ffffff" opacity="0.25" />
          <ellipse cx="650" cy="1100" rx="120" ry="40" fill="#ffffff" opacity="0.2" />
        </g>
        <circle cx="540" cy="960" r="480" fill="url(#amberGlow)" />
        <circle cx="540" cy="960" r="480" stroke="#93c5fd" strokeWidth="3" fill="none" opacity="0.4" />
      </svg>
    </div>
  );
};

const AstronautSpacewalk: React.FC<{ frame: number; fps: number; sceneProgress: number }> = ({ frame, sceneProgress }) => {
  const float = Math.sin(sceneProgress * Math.PI * 2) * 25;
  const rot = Math.sin(sceneProgress * Math.PI) * 4;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <BackgroundGradient frame={frame} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        {/* Distant Earth curvature */}
        <path d="M-200,2100 Q540,1400 1280,2100 Z" fill="#0369a1" opacity="0.4" />
        <path d="M-200,2100 Q540,1400 1280,2100 Z" fill="none" stroke="#38bdf8" strokeWidth="4" opacity="0.6" />

        {/* Astronaut and HUD elements */}
        <g transform={`translate(720, ${750 + float}) rotate(${rot})`}>
          {/* Backpack & tether */}
          <rect x="-45" y="70" width="90" height="130" rx="15" fill="#334155" stroke="#64748b" strokeWidth="2" />
          <rect x="-25" y="100" width="50" height="70" rx="8" fill="#1e293b" />

          {/* Suit body */}
          <path d="M-40,60 L40,60 L55,190 L-55,190 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />

          {/* Helmet */}
          <ellipse cx="0" cy="10" rx="55" ry="60" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="2" />
          <ellipse cx="0" cy="10" rx="42" ry="46" fill="#0f172a" />
          {/* Gold visor reflection */}
          <ellipse cx="-8" cy="5" rx="32" ry="36" fill="url(#visorGrad)" opacity="0.9" />
          <ellipse cx="10" cy="-5" rx="12" ry="18" fill="#ffffff" opacity="0.4" filter="blur(4px)" />
        </g>

        <defs>
          <linearGradient id="visorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="50%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};

const OrbitalView: React.FC<{ frame: number; fps: number; sceneProgress: number }> = ({ frame, sceneProgress }) => {
  const sunPos = interpolate(sceneProgress, [0, 1], [-100, 300], { extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <BackgroundGradient frame={frame} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="1" />
            <stop offset="30%" stopColor="#fbbf24" stopOpacity="0.8" />
            <stop offset="70%" stopColor="#f59e0b" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Sun flare */}
        <circle cx={240 + sunPos} cy="450" r="180" fill="url(#sunGlow)" filter="blur(15px)" />
        <circle cx={240 + sunPos} cy="450" r="60" fill="#ffffff" />

        {/* Planetary Horizon */}
        <circle cx="540" cy="1300" r="600" fill="#0284c7" />
        <path d="M-100,850 Q540,750 1180,850" stroke="#38bdf8" strokeWidth="6" fill="none" opacity="0.8" />
        <path d="M-100,850 Q540,750 1180,850 L1180,1920 L-100,1920 Z" fill="#0f172a" opacity="0.9" />

        {/* Orbital Grid Lines */}
        <g stroke="#38bdf8" strokeWidth="1" opacity="0.25">
          <line x1="540" y1="200" x2="540" y2="1200" strokeDasharray="10 10" />
          <ellipse cx="540" cy="850" rx="350" ry="120" fill="none" />
          <ellipse cx="540" cy="850" rx="500" ry="180" fill="none" />
        </g>
      </svg>
    </div>
  );
};

const GroundToSpacePerspective: React.FC<{ frame: number; fps: number; sceneProgress: number }> = ({ frame, sceneProgress }) => {
  const scale = interpolate(sceneProgress, [0, 1], [1, 1.15], { extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <BackgroundGradient frame={frame} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, transform: `scale(${scale})` }}>
        <defs>
          <linearGradient id="atmoTransition" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#020617" />
            <stop offset="40%" stopColor="#0f172a" />
            <stop offset="75%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>

        <rect width="1080" height="1920" fill="url(#atmoTransition)" opacity="0.75" />

        {/* Horizon silhouette */}
        <path d="M0,1650 Q270,1620 540,1640 Q810,1610 1080,1630 L1080,1920 L0,1920 Z" fill="#020617" />

        {/* City/Ground lights */}
        {[...Array(30)].map((_, i) => (
          <circle
            key={i}
            cx={50 + (i * 34)}
            cy={1680 + (i * 3) % 15}
            r={1.5}
            fill="#fbbf24"
            opacity={0.6 + (i % 3) * 0.2}
          />
        ))}

        {/* Beam into space */}
        <polygon points="500,1640 580,1640 640,200 440,200" fill="#38bdf8" opacity="0.15" />
      </svg>
    </div>
  );
};

const DailyWonder: React.FC<{ frame: number; fps: number; sceneProgress: number }> = ({ frame, sceneProgress }) => {
  const sunY = interpolate(sceneProgress, [0, 1], [1100, 750], { extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, #0f172a 0%, #1e1b4b 40%, #c2410c 80%, #f59e0b 100%)",
        }}
      />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="sunsetGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#f97316" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="540" cy={sunY} r="180" fill="url(#sunsetGlow)" filter="blur(25px)" />
        <circle cx="540" cy={sunY} r="90" fill="#fef08a" />

        {/* Atmospheric rings */}
        <ellipse cx="540" cy={sunY} rx="300" ry="90" fill="none" stroke="#fed7aa" strokeWidth="2" opacity="0.5" />
        <ellipse cx="540" cy={sunY} rx="420" ry="130" fill="none" stroke="#f97316" strokeWidth="1.5" opacity="0.3" />
      </svg>
    </div>
  );
};

const ConnectedHumanity: React.FC<{ frame: number; fps: number; sceneProgress: number }> = ({ frame, sceneProgress }) => {
  const ripple1 = interpolate(sceneProgress, [0, 1], [100, 700], { extrapolateRight: "clamp" });
  const ripple2 = interpolate((sceneProgress + 0.5) % 1, [0, 1], [100, 700], { extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <BackgroundGradient frame={frame} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <circle cx="540" cy="960" r="420" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" opacity="0.8" />

        {/* Ripples / Connections */}
        <circle cx="540" cy="960" r={ripple1} fill="none" stroke="#38bdf8" strokeWidth="3" opacity={Math.max(0, 1 - sceneProgress)} />
        <circle cx="540" cy="960" r={ripple2} fill="none" stroke="#60a5fa" strokeWidth="2" opacity={Math.max(0, 1 - ((sceneProgress + 0.5) % 1))} />

        {/* Connection Nodes */}
        {[...Array(12)].map((_, i) => {
          const angle = (i / 12) * Math.PI * 2 + frame * 0.005;
          const cx = 540 + Math.cos(angle) * 320;
          const cy = 960 + Math.sin(angle) * 320;
          return (
            <g key={i}>
              <line x1="540" y1="960" x2={cx} y2={cy} stroke="#38bdf8" strokeWidth="1.5" opacity="0.4" />
              <circle cx={cx} cy={cy} r="6" fill="#fde047" />
              <circle cx={cx} cy={cy} r="12" fill="none" stroke="#38bdf8" strokeWidth="1.5" opacity="0.6" />
            </g>
          );
        })}
        <circle cx="540" cy="960" r="16" fill="#38bdf8" />
      </svg>
    </div>
  );
};

const OverviewEffectFinal: React.FC<{ frame: number; fps: number; sceneProgress: number }> = ({ frame, sceneProgress }) => {
  const pulse = Math.sin(sceneProgress * Math.PI * 2) * 0.03 + 1;
  const rot = frame * 0.1;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <BackgroundGradient frame={frame} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, transform: `scale(${pulse})` }}>
        <defs>
          <radialGradient id="finalGlow" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="60%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#0f172a" />
          </radialGradient>
        </defs>

        <circle cx="540" cy="960" r="480" fill="url(#finalGlow)" />
        <circle cx="540" cy="960" r="480" fill="none" stroke="#fde047" strokeWidth="6" opacity="0.85" />
        <circle cx="540" cy="960" r="510" fill="none" stroke="#38bdf8" strokeWidth="2" opacity="0.4" strokeDasharray="8 6" />

        <g transform={`rotate(${rot}, 540, 960)}`} opacity="0.85">
          <path d="M360,820 Q480,740 600,800 Q720,730 780,860 Q750,1000 580,1060 Q440,1080 350,940 Z" fill="#15803d" opacity="0.8" />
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

  // Crossfade calculation (3 frames crossfade between scenes after scene 1)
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
      case "FragileBlueMarble": content = <FragileBlueMarble {...props} />; break;
      case "AstronautSpacewalk": content = <AstronautSpacewalk {...props} />; break;
      case "OrbitalView": content = <OrbitalView {...props} />; break;
      case "GroundToSpacePerspective": content = <GroundToSpacePerspective {...props} />; break;
      case "DailyWonder": content = <DailyWonder {...props} />; break;
      case "ConnectedHumanity": content = <ConnectedHumanity {...props} />; break;
      case "OverviewEffectFinal": content = <OverviewEffectFinal {...props} />; break;
    }

    return (
      <div style={{ position: "absolute", inset: 0, opacity, transition: "none" }}>
        {content}
      </div>
    );
  };

  return (
    <AbsoluteFill>
      {/* Background / Scene layer with smooth crossfade */}
      {nextSceneIndex !== -1 ? (
        <>
          {renderSceneByIndex(nextSceneIndex, 1 - crossfadeOpacity)}
          {renderSceneByIndex(activeSceneIndex, crossfadeOpacity)}
        </>
      ) : (
        renderSceneByIndex(activeSceneIndex, 1)
      )}

      {/* High-legibility captions in safe area (bottom 10%) */}
      <div
        style={{
          position: "absolute",
          bottom: "12%",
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
            -3px -3px 0 #000,
             3px -3px 0 #000,
            -3px  3px 0 #000,
             3px  3px 0 #000,
             0 6px 12px rgba(0, 0, 0, 0.95),
             0 0 25px rgba(0,0,0,0.8)
          `,
          zIndex: 10,
        }}
      >
        {activeWord && (
          <span
            style={{
              color: ACTIVE_WORD_COLOR,
              transform: "scale(1.12)",
              display: "inline-block",
              textShadow: `
                -3px -3px 0 #000,
                 3px -3px 0 #000,
                -3px  3px 0 #000,
                 3px  3px 0 #000,
                 0 0 30px rgba(255, 215, 0, 0.7),
                 0 6px 12px rgba(0, 0, 0, 0.95)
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
