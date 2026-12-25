import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// Rig de cámara: zoom continuo (Ken Burns), drift, "punch" (golpe de zoom),
// motion blur automático según la velocidad del zoom, y shake opcional.
export const CameraRig: React.FC<{
  readonly children: React.ReactNode;
  readonly startScale?: number;
  readonly endScale?: number;
  readonly originX?: number; // %
  readonly originY?: number; // %
  readonly driftX?: number; // px totales
  readonly driftY?: number; // px totales
  readonly punchAt?: number; // frame del golpe
  readonly punchAmount?: number;
  readonly shakeAt?: number; // frame donde empieza el temblor
  readonly shakeDuration?: number;
  readonly shakeAmount?: number; // px
}> = ({
  children,
  startScale = 1.0,
  endScale = 1.08,
  originX = 50,
  originY = 50,
  driftX = 0,
  driftY = 0,
  punchAt,
  punchAmount = 0.06,
  shakeAt,
  shakeDuration = 14,
  shakeAmount = 18,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Escala (zoom base + punch) evaluable en cualquier frame.
  const scaleAt = (f: number) => {
    const base = interpolate(f, [0, durationInFrames], [startScale, endScale], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    });
    const punch =
      punchAt == null
        ? 0
        : interpolate(
            f,
            [punchAt, punchAt + 5, punchAt + 16],
            [0, punchAmount, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );
    return base + punch;
  };

  const scale = scaleAt(frame);

  // Motion blur automático: proporcional a la velocidad del zoom (|Δscale|).
  // Sutil en los zooms lentos, marcado durante los punches.
  const velocity = Math.abs(scale - scaleAt(frame - 1));
  const blur = Math.min(velocity * 550, 7);

  // Drift lineal.
  const tx = interpolate(frame, [0, durationInFrames], [0, driftX], {
    extrapolateRight: "clamp",
  });
  const ty = interpolate(frame, [0, durationInFrames], [0, driftY], {
    extrapolateRight: "clamp",
  });

  // Shake con envolvente que decae.
  let shakeX = 0;
  let shakeY = 0;
  if (shakeAt != null) {
    const env = interpolate(
      frame,
      [shakeAt, shakeAt + shakeDuration],
      [1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    if (env > 0) {
      shakeX =
        (Math.sin(frame * 7.3) * 0.6 + Math.sin(frame * 13.1) * 0.4) *
        shakeAmount *
        env;
      shakeY =
        (Math.cos(frame * 9.7) * 0.6 + Math.cos(frame * 17.3) * 0.4) *
        shakeAmount *
        env;
    }
  }

  return (
    <AbsoluteFill
      style={{
        transformOrigin: `${originX}% ${originY}%`,
        scale: String(scale),
        translate: `${tx + shakeX}px ${ty + shakeY}px`,
        filter: blur > 0.25 ? `blur(${blur}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
