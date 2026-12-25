import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

// Pseudo-aleatorio determinista por semilla (misma salida en cada frame/render).
const rand = (seed: number) => {
  const x = Math.sin(seed * 99.137) * 43758.5453;
  return x - Math.floor(x);
};

// Campo de partículas que ascienden lentamente y hacen loop. Puro motion graphics.
export const Particles: React.FC<{
  readonly count?: number;
  readonly color?: string;
  readonly accent?: string;
}> = ({ count = 46, color = "#ffffff", accent = "#22d3ee" }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(count).fill(0).map((_, i) => {
        const x = rand(i + 1) * width;
        const size = 2 + rand(i + 2) * 8;
        const speed = 0.4 + rand(i + 3) * 1.6;
        const sway = 20 + rand(i + 4) * 40;
        const phase = rand(i + 5) * Math.PI * 2;
        // Posición vertical con loop continuo.
        const travel = (frame * speed + rand(i + 6) * height) % (height + 100);
        const y = height + 50 - travel;
        const dx = Math.sin(frame / 30 + phase) * sway;
        const twinkle =
          0.25 + 0.55 * (0.5 + 0.5 * Math.sin(frame / 10 + phase * 3));
        const isAccent = i % 3 === 0;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              translate: `${dx}px 0px`,
              background: isAccent ? accent : color,
              opacity: twinkle * (isAccent ? 0.8 : 0.45),
              boxShadow: isAccent ? `0 0 ${size * 2}px ${accent}` : "none",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
