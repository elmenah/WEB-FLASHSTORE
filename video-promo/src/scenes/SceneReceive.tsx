import { loadFont } from "@remotion/google-fonts/Poppins";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Background } from "../Background";
import { CameraRig } from "../components/CameraRig";
import { StepHeader } from "../components/StepHeader";
import { COLORS } from "../theme";

const { fontFamily } = loadFont();

const BURST = 52;

// Partículas de la explosión del regalo (template controlado).
const SPARKS = new Array(14).fill(0).map((_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  return { angle, dist: 260 + (i % 3) * 60, size: 14 + (i % 4) * 6 };
});

export const SceneReceive: React.FC = () => {
  const frame = useCurrentFrame();

  // Chip de amigo agregado (requisito de la tienda).
  const friendIn = interpolate(frame, [6, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });

  // Caja de regalo: aparece, tiembla, estalla.
  const boxIn = interpolate(frame, [14, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });
  const shake =
    frame > 28 && frame < BURST ? Math.sin(frame * 1.9) * 9 : 0;
  const boxOut = interpolate(frame, [BURST, BURST + 8], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Skin entregada.
  const skinScale = interpolate(frame, [BURST, BURST + 20], [0.3, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });
  const skinOpacity = interpolate(frame, [BURST, BURST + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const skinFloat = Math.sin((frame - BURST) / 16) * 10;

  const textIn = interpolate(frame, [BURST + 12, BURST + 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });

  const sparkProgress = interpolate(frame, [BURST, BURST + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <Background accent={COLORS.green} />
      <CameraRig
        startScale={1.03}
        endScale={1.11}
        originY={58}
        punchAt={BURST}
        punchAmount={0.14}
        shakeAt={BURST}
        shakeDuration={16}
        shakeAmount={26}
      >
        <StepHeader
          step={4}
          title="Recíbelo en el juego"
          accent={COLORS.green}
        />

        {/* Chip: amigo agregado */}
        <div
        style={{
          position: "absolute",
          top: 430,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: friendIn,
          translate: `0px ${interpolate(friendIn, [0, 1], [20, 0])}px`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "16px 30px",
            borderRadius: 999,
            background: COLORS.panelStrong,
            border: `1px solid ${COLORS.green}`,
            fontFamily,
            fontWeight: 600,
            fontSize: 34,
            color: COLORS.white,
          }}
        >
          <span style={{ fontSize: 34 }}>🤝</span>
          <span style={{ color: COLORS.muted }}>Reydelosvbucks</span>
          <span style={{ color: COLORS.greenBright, fontWeight: 700 }}>
            ✓ Amigo
          </span>
        </div>
      </div>

      {/* Centro: regalo → skin */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          paddingTop: 160,
        }}
      >
        <div style={{ position: "relative", width: 560, height: 620 }}>
          {/* Resplandor */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${COLORS.green}55 0%, transparent 60%)`,
              opacity: skinOpacity,
              scale: interpolate(sparkProgress, [0, 1], [0.6, 1.3]),
            }}
          />

          {/* Chispas */}
          {SPARKS.map((s, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: "50%",
                top: "45%",
                width: s.size,
                height: s.size,
                borderRadius: "50%",
                background: i % 2 === 0 ? COLORS.greenBright : COLORS.cyan,
                opacity: interpolate(sparkProgress, [0, 0.7, 1], [1, 1, 0]),
                translate: `${Math.cos(s.angle) * s.dist * sparkProgress}px ${
                  Math.sin(s.angle) * s.dist * sparkProgress
                }px`,
              }}
            />
          ))}

          {/* Caja de regalo */}
          {boxOut > 0 ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 340,
                opacity: boxOut,
                scale: boxIn,
                rotate: `${shake}deg`,
                filter: `drop-shadow(0 0 40px ${COLORS.green}88)`,
              }}
            >
              🎁
            </div>
          ) : null}

          {/* Skin entregada */}
          <Img
            src={staticFile("skins/ghostface.png")}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "contain",
              opacity: skinOpacity,
              scale: skinScale,
              translate: `0px ${skinFloat}px`,
              filter: `drop-shadow(0 20px 40px rgba(0,0,0,0.6)) drop-shadow(0 0 40px ${COLORS.green}66)`,
            }}
          />
        </div>
      </AbsoluteFill>

      {/* Texto final de entrega */}
      <div
        style={{
          position: "absolute",
          bottom: 180,
          left: 80,
          right: 80,
          textAlign: "center",
          opacity: textIn,
          translate: `0px ${interpolate(textIn, [0, 1], [24, 0])}px`,
          fontFamily,
          fontWeight: 800,
          fontSize: 60,
          color: COLORS.white,
        }}
      >
        ¡Regalo recibido en{" "}
        <span style={{ color: COLORS.greenBright }}>Fortnite</span>! 🎉
      </div>
      </CameraRig>

      {/* Flash de impacto al abrir el regalo */}
      <AbsoluteFill
        style={{
          backgroundColor: COLORS.white,
          opacity: interpolate(
            frame,
            [BURST - 2, BURST + 1, BURST + 11],
            [0, 0.9, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          ),
          mixBlendMode: "screen",
        }}
      />
    </AbsoluteFill>
  );
};
