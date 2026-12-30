import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
  Audio,
  interpolate,
  seq,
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
// SCENE TIMESTAMPS from overview-effect.json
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
// SUBTITLE GROUPING: 2-3 words per block
// ==========================================
interface WordGroup {
  words: WordBoundary[];
  start: number;
  end: number;
}

const wordGroups: WordGroup[] = (() => {
  const groups: WordGroup[] = [];
  for (let i = 0; i < words.length; i += 2) {
    const groupWords = words.slice(i, i + 2);
    // If the next word is very short or it's the last word, add it to this group
    if (words[i + 2] && (words[i + 2].word.length <= 3 || i + 3 === words.length)) {
      groupWords.push(words[i + 2]);
      i++;
    }
    groups.push({
      words: groupWords,
      start: groupWords[0].start,
      end: groupWords[groupWords.length - 1].end,
    });
  }
  return groups;
})();

// ==========================================
// STYLE CONSTANTS
// ==========================================
const FONT_FAMILY = "Arial Black, Arial, sans-serif";
const ACTIVE_WORD_COLOR = "#FFD700"; // Bright yellow for active words
const INACTIVE_WORD_COLOR = "#FFFFFF"; // Bold white
const OUTLINE_COLOR = "#000000";
const SHADOW_COLOR = "rgba(0, 0, 0, 0.95)";

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

// ==========================================
// SVG COMPONENTS
// ==========================================

// EarthFromSpace - Rotating blue marble Earth against starry deep space with atmospheric glow
const EarthFromSpace: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const progress = frame / fps / SCENES[0].end; // 0 to 1 over scene duration
  const rotation = progress * 360; // Full rotation over scene

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", background: "#030712" }}>
      {/* Starfield */}
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="earthGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1e3a5f" stopOpacity="0.6" />
            <stop offset="70%" stopColor="#0c1d2e" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="atmosphereGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#4a9eff" stopOpacity="0.4" />
            <stop offset="60%" stopColor="#1e5aa0" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#0c1d2e" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Stars */}
        {[...Array(200)].map((_, i) => (
          <circle
            key={i}
            cx={(i * 73) % 1080}
            cy={(i * 127) % 1920}
            r={Math.max(0.5, (i * 3) % 2.5)}
            fill="white"
            opacity={(i * 17) % 100 / 100}
            style={{
              animation: `twinkle ${2 + (i % 4)}s ease-in-out infinite`,
              animationDelay: `${(i * 13) % 5}s`,
            }}
          />
        ))}
        <style dangerouslySetInnerHTML={{
          __html: `
            @keyframes twinkle {
              0%, 100% { opacity: 0.3; }
              50% { opacity: 1; }
            }
          `
        }} />
        {/* Atmospheric glow */}
        <circle cx="540" cy="960" r="520" fill="url(#atmosphereGlow)" />
        {/* Earth */}
        <g style={{ transform: `rotate(${rotation}deg)`, transformOrigin: "540px 960px" }}>
          {/* Earth base */}
          <circle cx="540" cy="960" r="450" fill="#0d2d4a" />
          {/* Oceans */}
          <ellipse cx="540" cy="960" rx="420" ry="400" fill="#0c3d6b" />
          {/* Continents - simplified */}
          <path d="M300,800 Q350,750 420,780 Q480,740 520,790 Q580,730 620,785 Q680,740 720,800 Q750,850 700,920 Q650,980 600,950 Q550,1000 500,970 Q450,1020 400,980 Q350,1030 300,960 Q250,900 280,840 Z" fill="#1a5c2e" opacity="0.9" />
          <path d="M580,850 Q620,820 670,840 Q700,800 720,830 Q740,860 710,900 Q680,940 640,910 Q600,960 580,920 Z" fill="#1a5c2e" opacity="0.8" />
          <path d="M400,1100 Q450,1080 500,1100 Q540,1060 560,1110 Q580,1140 550,1180 Q500,1200 460,1170 Q420,1210 390,1150 Z" fill="#1a5c2e" opacity="0.7" />
          {/* Clouds */}
          <ellipse cx="400" cy="750" rx="120" ry="40" fill="white" opacity="0.3" filter="blur(8px)" />
          <ellipse cx="650" cy="1050" rx="150" ry="50" fill="white" opacity="0.25" filter="blur(10px)" />
          <ellipse cx="300" cy="1100" rx="100" ry="35" fill="white" opacity="0.2" filter="blur(6px)" />
        </g>
        {/* Rim light */}
        <circle cx="540" cy="960" r="455" fill="none" stroke="#4a9eff" strokeWidth="3" opacity="0.5" filter="blur(4px)" />
      </svg>
    </div>
  );
};

// FragileBlueMarble - Close-up of Earth showing continents and swirling clouds
const FragileBlueMarble: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const progress = (frame / fps - SCENES[1].start) / (SCENES[1].end - SCENES[1].start);
  const cloudOffset = progress * 50;

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", background: "#020617" }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="marbleGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1e4d7a" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Close-up Earth */}
        <circle cx="540" cy="960" r="500" fill="url(#marbleGlow)" />
        <circle cx="540" cy="960" r="480" fill="#08305a" />
        {/* Detailed continents */}
        <g style={{ transform: `translate(0, ${Math.sin(progress * Math.PI * 2) * 5}px)` }}>
          {/* Americas */}
          <path d="M200,600 Q280,550 350,580 Q400,540 440,600 Q480,550 520,620 Q560,560 580,650 Q620,600 650,700 Q700,750 650,850 Q600,920 550,900 Q500,960 450,920 Q400,980 360,940 Q300,960 260,880 Q220,820 200,750 Q180,680 200,600 Z" fill="#1a6b2e" />
          <path d="M200,600 Q280,550 350,580 Q400,540 440,600 Q480,550 520,620 Q560,560 580,650 Q620,600 650,700 Q700,750 650,850 Q600,920 550,900 Q500,960 450,920 Q400,980 360,940 Q300,960 260,880 Q220,820 200,750 Q180,680 200,600 Z" fill="#2d8a3e" opacity="0.4" />
          {/* Clouds with parallax */}
          <ellipse cx={400 + cloudOffset * 0.3} cy="650" rx="140" ry="45" fill="white" opacity="0.35" filter="blur(12px)" />
          <ellipse cx={680 - cloudOffset * 0.2} cy="880" rx="160" ry="55" fill="white" opacity="0.3" filter="blur(15px)" />
          <ellipse cx={300 + cloudOffset * 0.1} cy="1050" rx="110" ry="40" fill="white" opacity="0.25" filter="blur(10px)" />
        </g>
        {/* Thin atmospheric rim */}
        <circle cx="540" cy="960" r="485" fill="none" stroke="#4a9eff" strokeWidth="2" opacity="0.7" filter="blur(2px)" />
      </svg>
    </div>
  );
};

// AstronautSpacewalk - Stylized astronaut silhouette looking at Earth curvature
const AstronautSpacewalk: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const progress = (frame / fps - SCENES[2].start) / (SCENES[2].end - SCENES[2].start);
  const floatY = Math.sin(progress * Math.PI * 2) * 15;
  const headTurn = progress * 20 - 10; // -10 to 10 degrees

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", background: "#030712" }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="earthBG" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0c2d4a" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#030712" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="visorGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e3a5f" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#0c2d4a" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#1e3a5f" stopOpacity="0.8" />
          </linearGradient>
        </defs>
        {/* Earth curvature in background */}
        <ellipse cx="540" cy="1600" rx="800" ry="400" fill="url(#earthBG)" />
        <ellipse cx="540" cy="1580" rx="750" ry="380" fill="#08305a" />
        <path d="M100,1580 Q300,1400 540,1380 Q780,1400 980,1580" fill="none" stroke="#4a9eff" strokeWidth="3" opacity="0.4" />
        {/* Stars */}
        {[...Array(100)].map((_, i) => (
          <circle
            key={i}
            cx={(i * 97) % 1080}
            cy={(i * 43) % 800}
            r={Math.max(0.5, (i * 5) % 2)}
            fill="white"
            opacity={(i * 11) % 100 / 150 + 0.3}
          />
        ))}
        {/* Astronaut silhouette - positioned on right side looking at Earth */}
        <g transform={`translate(750, ${800 + floatY}) rotate(${headTurn * 0.3})`}>
          {/* Backpack/EMU */}
          <rect x="-35" y="80" width="70" height="120" rx="10" fill="#1a1a2e" stroke="#333" strokeWidth="2" />
          <rect x="-25" y="90" width="50" height="40" rx="5" fill="#2a2a4a" />
          {/* Helmet */}
          <ellipse cx="0" cy="30" rx="55" ry="60" fill="#0f1a2a" stroke="#2a3a4a" strokeWidth="3" />
          {/* Visor */}
          <ellipse cx="0" cy="25" rx="40" ry="45" fill="url(#visorGradient)" />
          <ellipse cx="-10" cy="10" rx="12" ry="18" fill="white" opacity="0.2" />
          {/* Helmet details */}
          <rect x="-50" y="-35" width="100" height="12" rx="6" fill="#1a1a2e" />
          <circle cx="0" cy="-29" r="8" fill="#3a3a5a" />
          {/* Body */}
          <path d="M-45,200 Q-45,140 -20,110 Q0,100 20,110 Q45,140 45,200" fill="#1a1a2e" stroke="#333" strokeWidth="2" />
          {/* Arms */}
          <path d="M-45,130 Q-80,150 -90,180 Q-85,200 -45,200" fill="none" stroke="#1a1a2e" strokeWidth="35" strokeLinecap="round" />
          <path d="M45,130 Q80,150 90,180 Q85,200 45,200" fill="none" stroke="#1a1a2e" strokeWidth="35" strokeLinecap="round" />
          {/* Gloves */}
          <circle cx="-90" cy="180" r="20" fill="#1a1a2e" stroke="#333" strokeWidth="2" />
          <circle cx="90" cy="180" r="20" fill="#1a1a2e" stroke="#333" strokeWidth="2" />
          {/* Legs */}
          <path d="M-20,200 Q-20,280 -10,320 Q0,340 10,320 Q20,280 20,200" fill="#1a1a2e" stroke="#333" strokeWidth="2" />
          <path d="M-30,200 Q-30,280 -15,320 Q-5,340 10,320 Q25,280 25,200" fill="none" stroke="#1a1a2e" strokeWidth="25" strokeLinecap="round" />
          <path d="M30,200 Q30,280 15,320 Q5,340 -10,320 Q-25,280 -25,200" fill="none" stroke="#1a1a2e" strokeWidth="25" strokeLinecap="round" />
          {/* Boots */}
          <ellipse cx="-15" cy="320" rx="22" ry="15" fill="#0a0a1a" stroke="#222" strokeWidth="2" />
          <ellipse cx="15" cy="320" rx="22" ry="15" fill="#0a0a1a" stroke="#222" strokeWidth="2" />
          {/* Tether */}
          <path d="M0,80 Q100,150 200,200" fill="none" stroke="#444" strokeWidth="3" strokeDasharray="10,5" opacity="0.5" />
        </g>
        {/* Reflection in visor - Earth */}
        <g transform="translate(750, 830) scale(0.3)">
          <circle cx="0" cy="0" r="40" fill="#0c2d4a" />
          <ellipse cx="-5" cy="-5" rx="25" ry="20" fill="#1a5c2e" opacity="0.6" />
        </g>
      </svg>
    </div>
  );
};

// OrbitalView - Wide orbital shot of Earth lit by sunrise
const OrbitalView: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const progress = (frame / fps - SCENES[3].start) / (SCENES[3].end - SCENES[3].start);
  const sunAngle = progress * Math.PI * 0.5; // 0 to 90 degrees

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", background: "#020617" }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="sunGradient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd700" stopOpacity="1" />
            <stop offset="30%" stopColor="#ff8c00" stopOpacity="0.8" />
            <stop offset="70%" stopColor="#ff4500" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#8b0000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="terminatorGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1a3a5c" stopOpacity="1" />
            <stop offset="50%" stopColor="#4a9eff" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#1a3a5c" stopOpacity="1" />
          </linearGradient>
        </defs>
        {/* Deep space */}
        <rect width="1080" height="1920" fill="#020617" />
        {/* Stars */}
        {[...Array(150)].map((_, i) => (
          <circle
            key={i}
            cx={(i * 103) % 1080}
            cy={(i * 71) % 1920}
            r={Math.max(0.5, (i * 7) % 2.5)}
            fill="white"
            opacity={(i * 19) % 100 / 120 + 0.2}
          />
        ))}
        {/* Sun rising */}
        <circle cx={540 + Math.cos(sunAngle) * 600} cy={960 + Math.sin(sunAngle) * 600} r="80" fill="url(#sunGradient)" filter="blur(20px)" />
        <circle cx={540 + Math.cos(sunAngle) * 600} cy={960 + Math.sin(sunAngle) * 600} r="40" fill="#fff8dc" filter="blur(10px)" />
        {/* Earth from orbit */}
        <g transform="translate(540, 960)">
          {/* Night side */}
          <circle cx="0" cy="0" r="480" fill="#061a30" />
          {/* Day side */}
          <circle cx="0" cy="0" r="480" fill="#0c3d6b" />
          {/* Continents - day side */}
          <g clipPath="url(#dayClip)">
            <path d="M-300,-200 Q-200,-250 -100,-220 Q0,-260 100,-210 Q200,-250 280,-180 Q350,-100 300,-50 Q250,0 200,50 Q150,100 100,50 Q50,150 0,100 Q-50,180 -150,150 Q-250,120 -300,0 Z" fill="#1a6b2e" />
            <path d="M100,-200 Q180,-230 250,-180 Q300,-100 280,-20 Q250,50 200,80 Q150,120 100,80 Z" fill="#1a6b2e" />
          </g>
          {/* Night lights */}
          <g clipPath="url(#nightClip)" opacity="0.6">
            <circle cx="-200" cy="-100" r="8" fill="#ffeb3b" filter="blur(2px)" />
            <circle cx="-150" cy="-80" r="5" fill="#ffeb3b" filter="blur(1px)" />
            <circle cx="-100" cy="-50" r="4" fill="#ffeb3b" filter="blur(1px)" />
            <circle cx="180" cy="50" r="6" fill="#ffeb3b" filter="blur(2px)" />
            <circle cx="220" cy="80" r="4" fill="#ffeb3b" filter="blur(1px)" />
          </g>
          <defs>
            <clipPath id="dayClip">
              <circle cx="0" cy="0" r="480" />
            </clipPath>
            <clipPath id="nightClip">
              <circle cx="0" cy="0" r="480" />
            </clipPath>
          </defs>
          {/* Terminator line */}
          <line x1="0" y1="-480" x2="0" y2="480" stroke="url(#terminatorGradient)" strokeWidth="8" opacity="0.5" />
          {/* Atmospheric rim - day */}
          <path d="M-480,0 A480,480 0 0 1 480,0" fill="none" stroke="#4a9eff" strokeWidth="3" opacity="0.7" filter="blur(3px)" />
          {/* Atmospheric rim - night */}
          <path d="M480,0 A480,480 0 0 1 -480,0" fill="none" stroke="#1e3a5f" strokeWidth="2" opacity="0.4" filter="blur(2px)" />
        </g>
      </svg>
    </div>
  );
};

// GroundToSpacePerspective - Looking up at night sky with constellations
const GroundToSpacePerspective: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const progress = (frame / fps - SCENES[4].start) / (SCENES[4].end - SCENES[4].start);

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", background: "#030712" }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="skyGradient" cx="50%" cy="0%" r="100%">
            <stop offset="0%" stopColor="#0a1a3a" stopOpacity="1" />
            <stop offset="50%" stopColor="#051020" stopOpacity="1" />
            <stop offset="100%" stopColor="#020617" stopOpacity="1" />
          </radialGradient>
          <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1080" height="1920" fill="url(#skyGradient)" />
        {/* Constellation lines */}
        <g stroke="#4a9eff" strokeWidth="1" opacity="0.3" strokeDasharray="5,5">
          <path d="M200,300 L350,200 L450,280 L400,400 L250,350 Z" />
          <path d="M600,150 L700,100 L800,180 L750,250" />
          <path d="M400,600 L500,550 L580,650 L480,700" />
          <path d="M800,400 L900,350 L950,450 L880,500" />
        </g>
        {/* Stars with twinkle */}
        {[...Array(300)].map((_, i) => {
          const x = (i * 127) % 1080;
          const y = (i * 197) % 1920;
          const size = Math.max(0.8, (i * 11) % 3.5);
          const delay = (i * 17) % 100 / 100;
          const duration = 2 + (i % 4);
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={size}
              fill="white"
              style={{
                animation: `twinkle ${duration}s ease-in-out infinite`,
                animationDelay: `${delay}s`,
                transformOrigin: `${x}px ${y}px`,
              }}
            />
        )})}
        <style dangerouslySetInnerHTML={{
          __html: `
            @keyframes twinkle {
              0%, 100% { opacity: 0.2; transform: scale(1); }
              50% { opacity: 1; transform: scale(1.3); }
            }
          `
        }} />
        {/* Milky way band */}
        <ellipse cx="540" cy="960" rx="800" ry="150" fill="none" stroke="#3a6b9e" strokeWidth="200" opacity="0.08" filter="blur(80px)" />
        {/* Silhouette of ground/trees at bottom */}
        <path d="M0,1700 Q200,1600 400,1650 Q600,1580 800,1650 Q1000,1720 1080,1680 L1080,1920 L0,1920 Z" fill="#01040a" />
      </svg>
    </div>
  );
};

// DailyWonder - Vibrant sunrise gradient
const DailyWonder: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const progress = (frame / fps - SCENES[5].start) / (SCENES[5].end - SCENES[5].start);
  const hueShift = progress * 60; // 0 to 60 degrees

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center" }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="sunriseGradient" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#1a1a3a" />
            <stop offset="30%" stopColor="#3a2a5a" />
            <stop offset="50%" stopColor="#5a3a7a" />
            <stop offset="65%" stopColor="#8b4a9a" />
            <stop offset="75%" stopColor="#c05a8a" />
            <stop offset="85%" stopColor="#f07a6a" />
            <stop offset="95%" stopColor="#ffaa5a" />
            <stop offset="100%" stopColor="#ffd700" />
          </linearGradient>
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffeb3b" stopOpacity="1" />
            <stop offset="40%" stopColor="#ff9800" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#e65100" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1080" height="1920" fill="url(#sunriseGradient)" />
        {/* Sun */}
        <circle cx="540" cy={1200 - progress * 400} r="120" fill="url(#sunGlow)" filter="blur(30px)" />
        <circle cx="540" cy={1200 - progress * 400} r="50" fill="#fff8dc" filter="blur(15px)" />
        {/* Light rays */}
        <g stroke="#ffeb3b" strokeWidth="2" opacity="0.3">
          {[...Array(12)].map((_, i) => (
            <line
              key={i}
              x1={540}
              y1={1200 - progress * 400}
              x2={540 + Math.cos(i * Math.PI / 6) * 800}
              y2={1200 - progress * 400 + Math.sin(i * Math.PI / 6) * 800}
              style={{ animation: `rayFade ${2 + i * 0.3}s ease-in-out infinite`, animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </g>
        <style dangerouslySetInnerHTML={{
          __html: `
            @keyframes rayFade {
              0%, 100% { opacity: 0.1; }
              50% { opacity: 0.4; }
            }
          `
        }} />
        {/* Clouds catching light */}
        <ellipse cx="300" cy="900" rx="250" ry="80" fill="#ffeb3b" opacity="0.15" filter="blur(30px)" />
        <ellipse cx="800" cy="1000" rx="300" ry="100" fill="#ff9800" opacity="0.12" filter="blur(40px)" />
        <ellipse cx="540" cy="1400" rx="400" ry="120" fill="#c05a8a" opacity="0.1" filter="blur(50px)" />
      </svg>
    </div>
  );
};

// ConnectedHumanity - Glowing interconnected network over globe silhouette
const ConnectedHumanity: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const progress = (frame / fps - SCENES[6].start) / (SCENES[6].end - SCENES[6].start);
  const pulsePhase = progress * Math.PI * 4;

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", background: "#030712" }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="networkGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#0099cc" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#004466" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00ffff" stopOpacity="1" />
            <stop offset="70%" stopColor="#0088ff" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#004488" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Globe silhouette */}
        <circle cx="540" cy="960" r="400" fill="#0a1a2a" stroke="#1a3a5a" strokeWidth="2" opacity="0.5" />
        {/* Continents hint */}
        <path d="M250,800 Q320,750 380,780 Q430,740 480,790 Q530,730 580,790 Q630,740 680,800 Q720,860 680,930 Q640,1000 580,980 Q530,1050 480,1020 Q430,1100 380,1050 Q320,1080 250,1000 Q200,920 220,860 Z" fill="#0a2a1a" opacity="0.4" />
        {/* Network nodes */}
        {[
          { x: 300, y: 800 }, { x: 450, y: 720 }, { x: 600, y: 780 }, { x: 700, y: 880 },
          { x: 550, y: 980 }, { x: 400, y: 1020 }, { x: 280, y: 920 }, { x: 380, y: 880 },
          { x: 520, y: 920 }, { x: 480, y: 820 }, { x: 620, y: 950 }, { x: 350, y: 950 },
        ].map((node, i) => (
          <g key={i}>
            {/* Pulsing node */}
            <circle
              cx={node.x}
              cy={node.y}
              r={4 + Math.sin(pulsePhase + i) * 2}
              fill="url(#nodeGlow)"
              filter="blur(4px)"
            />
            <circle cx={node.x} cy={node.y} r={3} fill="#00ffff" />
          </g>
        ))}
        {/* Connections */}
        <g stroke="#00d4ff" strokeWidth="1.5" opacity="0.4" filter="blur(1px)">
          <line x1={300} y1={800} x2={450} y2={720} />
          <line x1={450} y1={720} x2={600} y2={780} />
          <line x1={600} y1={780} x2={700} y2={880} />
          <line x1={700} y1={880} x2={550} y2={980} />
          <line x1={550} y1={980} x2={400} y2={1020} />
          <line x1={400} y1={1020} x2={280} y2={920} />
          <line x1={280} y1={920} x2={300} y2={800} />
          <line x1={380} y1={880} x2={520} y2={920} />
          <line x1={520} y1={920} x2={480} y2={820} />
          <line x1={480} y1={820} x2={450} y2={720} />
          <line x1={620} y1={950} x2={550} y2={980} />
          <line x1={350} y1={950} x2={400} y2={1020} />
        </g>
        {/* Expanding ripple */}
        <circle
          cx="540"
          cy="960"
          r={200 + progress * 300}
          fill="none"
          stroke="#00d4ff"
          strokeWidth={2}
          opacity={1 - progress}
          filter="blur(2px)"
        />
        <circle
          cx="540"
          cy="960"
          r={100 + progress * 500}
          fill="none"
          stroke="#0099cc"
          strokeWidth={1.5}
          opacity={0.8 - progress}
          filter="blur(1px)"
        />
      </svg>
    </div>
  );
};

// OverviewEffectFinal - Majestic glowing Earth centered in full view
const OverviewEffectFinal: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const progress = (frame / fps - SCENES[7].start) / (SCENES[7].end - SCENES[7].start);
  const finalPulse = Math.sin(progress * Math.PI * 2) * 0.05 + 1;

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", background: "#020617" }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, transform: `scale(${finalPulse})`, transformOrigin: "540px 960px" }}>
        <defs>
          <radialGradient id="finalEarthGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1e5aa0" stopOpacity="0.8" />
            <stop offset="40%" stopColor="#0c2d4a" stopOpacity="0.4" />
            <stop offset="80%" stopColor="#030712" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="finalAtmosphere" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#4a9eff" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#1e5aa0" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#0c1d2e" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="coronaGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd700" stopOpacity="0.3" />
            <stop offset="50%" stopColor="#ff8c00" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#8b0000" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Cosmic background */}
        <rect width="1080" height="1920" fill="#020617" />
        {/* Distant stars */}
        {[...Array(200)].map((_, i) => (
          <circle
            key={i}
            cx={(i * 109) % 1080}
            cy={(i * 163) % 1920}
            r={Math.max(0.5, (i * 5) % 2)}
            fill="white"
            opacity={(i * 23) % 100 / 150 + 0.2}
          />
        ))}
        {/* Milky way */}
        <ellipse cx="540" cy="960" rx="1000" ry="200" fill="none" stroke="#2a5a8e" strokeWidth="300" opacity="0.05" filter="blur(100px)" />
        {/* Corona glow */}
        <circle cx="540" cy="960" r="600" fill="url(#coronaGlow)" filter="blur(60px)" />
        {/* Atmospheric glow */}
        <circle cx="540" cy="960" r="520" fill="url(#finalAtmosphere)" filter="blur(20px)" />
        {/* Earth glow */}
        <circle cx="540" cy="960" r="480" fill="url(#finalEarthGlow)" />
        {/* Earth surface */}
        <circle cx="540" cy="960" r="450" fill="#08305a" />
        {/* Continents - detailed */}
        <path d="M150,800 Q220,750 300,780 Q370,730 420,785 Q480,720 530,780 Q590,725 630,785 Q680,730 720,800 Q760,850 710,920 Q660,990 600,960 Q550,1020 500,990 Q450,1050 390,1000 Q330,1060 260,1000 Q200,940 170,870 Q140,800 150,800 Z" fill="#1a6b2e" />
        <path d="M560,850 Q610,820 670,840 Q700,790 720,820 Q740,860 710,900 Q680,940 640,910 Q600,970 580,930 Z" fill="#1a6b2e" />
        <path d="M380,1100 Q430,1080 480,1100 Q520,1060 540,1110 Q560,1140 530,1180 Q480,1200 440,1170 Q400,1210 370,1150 Z" fill="#1a6b2e" />
        {/* Clouds */}
        <ellipse cx="380" cy="720" rx="130" ry="45" fill="white" opacity="0.35" filter="blur(10px)" />
        <ellipse cx="680" cy="980" rx="160" ry="55" fill="white" opacity="0.3" filter="blur(12px)" />
        <ellipse cx="280" cy="1080" rx="110" ry="40" fill="white" opacity="0.25" filter="blur(8px)" />
        <ellipse cx="540" cy="600" rx="100" ry="35" fill="white" opacity="0.2" filter="blur(6px)" />
        {/* Bright atmospheric rim */}
        <circle cx="540" cy="960" r="455" fill="none" stroke="#4a9eff" strokeWidth="4" opacity="0.8" filter="blur(4px)" />
        {/* Outer glow ring */}
        <circle cx="540" cy="960" r="500" fill="none" stroke="#ffd700" strokeWidth="2" opacity={0.3 + Math.sin(progress * Math.PI * 4) * 0.2} filter="blur(3px)" />
        {/* Particles */}
        {[...Array(30)].map((_, i) => (
          <circle
            key={i}
            cx={540 + Math.cos(i * Math.PI * 2 / 30) * (480 + progress * 50)}
            cy={960 + Math.sin(i * Math.PI * 2 / 30) * (480 + progress * 50)}
            r={2}
            fill="#ffd700"
            opacity={0.5 + Math.sin(progress * Math.PI * 6 + i) * 0.3}
          />
        ))}
      </svg>
    </div>
  );
};

// ==========================================
// MAIN COMPONENT
// ==========================================
export const AnimatedEnigmaShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Current time in milliseconds for subtitle sync
  const currentTimeMs = frame * (1000 / fps);
  const currentTime = frame / fps;

  // Find active scene - clamp to last scene at exact end
  let activeSceneIndex = 0;
  const lastSceneIndex = SCENES.length - 1;
  const lastEndSec = SCENES[lastSceneIndex].end;

  if (currentTime >= lastEndSec) {
    // At or past the very end — stay on last scene
    activeSceneIndex = lastSceneIndex;
  } else {
    for (let i = 0; i < SCENES.length; i++) {
      const scene = SCENES[i];
      if (currentTime >= scene.start && currentTime < scene.end) {
        activeSceneIndex = i;
        break;
      }
    }
  }

  const activeScene = SCENES[activeSceneIndex];

  // Find active word group and word for subtitles
  const activeGroup = wordGroups.find(
    (g) => currentTimeMs >= g.start && currentTimeMs < g.end
  );
  const activeWord = words.find(
    (w) => currentTimeMs >= w.start && currentTimeMs < w.end
  );

  // Scene progress for internal animations
  const sceneProgress = (currentTime - activeScene.start) / (activeScene.end - activeScene.start);

  const captionContainerStyle = {
    position: "absolute",
    bottom: "20%",
    left: "0",
    right: "0",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "0 12%",
    pointerEvents: "none",
    zIndex: 10,
  };

  // Render the appropriate SVG component for the active scene
  const renderScene = () => {
    const sceneProps = { frame, fps };

    switch (activeScene.component) {
      case "EarthFromSpace":
        return <EarthFromSpace {...sceneProps} />;
      case "FragileBlueMarble":
        return <FragileBlueMarble {...sceneProps} />;
      case "AstronautSpacewalk":
        return <AstronautSpacewalk {...sceneProps} />;
      case "OrbitalView":
        return <OrbitalView {...sceneProps} />;
      case "GroundToSpacePerspective":
        return <GroundToSpacePerspective {...sceneProps} />;
      case "DailyWonder":
        return <DailyWonder {...sceneProps} />;
      case "ConnectedHumanity":
        return <ConnectedHumanity {...sceneProps} />;
      case "OverviewEffectFinal":
        return <OverviewEffectFinal {...sceneProps} />;
      default:
        return <EarthFromSpace {...sceneProps} />;
    }
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#020617" }}>
      {/* Scene */}
      {renderScene()}

      {/* Subtitles - SEPARATE container outside scene so scene transitions NEVER affect caption visibility */}
      <div style={captionContainerStyle}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "12px",
            textAlign: "center",
            fontFamily: FONT_FAMILY,
            fontSize: "58px",
            fontWeight: 900,
            lineHeight: "1.15",
            textTransform: "uppercase",
            background: "rgba(0, 0, 0, 0.55)",
            borderRadius: "14px",
            padding: "10px 20px",
            textShadow: `
              -2px -2px 0px ${OUTLINE_COLOR},
               2px -2px 0px ${OUTLINE_COLOR},
              -2px  2px 0px ${OUTLINE_COLOR},
               2px  2px 0px ${OUTLINE_COLOR},
               0px  4px 12px ${SHADOW_COLOR}
            `,
          }}
        >
          {activeGroup?.words.map((w, i) => {
            const isActive =
              activeWord?.word === w.word && activeWord?.start === w.start;

            // Pop-in animation for active word
            let scale = 1;
            if (isActive) {
              const progress = Math.min((currentTimeMs - (w.start - 150)) / 150, 1);
              scale = easeOutBack(progress);
            }

            return (
              <span
                key={`${w.word}-${i}`}
                style={{
                  color: isActive ? ACTIVE_WORD_COLOR : INACTIVE_WORD_COLOR,
                  display: "inline-block",
                  transform: `scale(${scale})`,
                  fontSize: "64px",
                  margin: "0 10px",
                  textShadow: `0px 4px 12px rgba(0,0,0,0.95)`,
                  filter: isActive
                    ? "drop-shadow(0 0 15px rgba(255, 215, 0, 0.6))"
                    : "none",
                }}
              >
                {w.word}
              </span>
            );
          })}
        </div>
      </div>

      {/* Subtle vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, transparent 70%, rgba(0,0,0,0.6) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Narration Audio */}
      <Audio src={staticFile("narration.mp3")} />
    </AbsoluteFill>
  );
};

export default AnimatedEnigmaShort;