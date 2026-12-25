import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Particles } from "./components/Particles";
import { COLORS } from "./theme";

// Fondo animado compartido por todas las escenas: degradado base oscuro,
// dos "blobs" de luz que derivan y pulsan, rejilla sutil, partículas y viñeta.
export const Background: React.FC<{
  readonly accent?: string;
  readonly particles?: boolean;
}> = ({ accent = COLORS.blue, particles = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Pulso de intensidad de los focos de luz.
  const pulse = 0.85 + 0.15 * Math.sin(frame / 12);

  // Deriva lenta y continua de los focos de luz (determinista por frame).
  const t = frame / 30;
  const blobA = {
    x: width * (0.3 + 0.08 * Math.sin(t * 0.6)),
    y: height * (0.28 + 0.05 * Math.cos(t * 0.5)),
  };
  const blobB = {
    x: width * (0.72 + 0.07 * Math.cos(t * 0.45)),
    y: height * (0.72 + 0.06 * Math.sin(t * 0.55)),
  };

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDeep }}>
      {/* Base vertical */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(180deg, ${COLORS.bgMid} 0%, ${COLORS.bgDeep} 55%, #04070f 100%)`,
        }}
      />
      {/* Foco de acento */}
      <AbsoluteFill
        style={{
          opacity: pulse,
          backgroundImage: `radial-gradient(circle at ${blobA.x}px ${blobA.y}px, ${accent}66 0%, transparent 38%)`,
        }}
      />
      {/* Foco morado */}
      <AbsoluteFill
        style={{
          opacity: 1.7 - pulse,
          backgroundImage: `radial-gradient(circle at ${blobB.x}px ${blobB.y}px, ${COLORS.purple}40 0%, transparent 40%)`,
        }}
      />
      {/* Partículas */}
      {particles ? <Particles accent={accent} /> : null}
      {/* Rejilla sutil */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${COLORS.border} 1px, transparent 1px), linear-gradient(90deg, ${COLORS.border} 1px, transparent 1px)`,
          backgroundSize: "120px 120px",
          opacity: 0.12,
          maskImage:
            "radial-gradient(circle at 50% 42%, black 0%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(circle at 50% 42%, black 0%, transparent 80%)",
        }}
      />
      {/* Viñeta */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
