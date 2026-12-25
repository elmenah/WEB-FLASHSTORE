import { loadFont } from "@remotion/google-fonts/Poppins";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { Background } from "../Background";
import { CameraRig } from "../components/CameraRig";
import { StepHeader } from "../components/StepHeader";
import { COLORS } from "../theme";

const { fontFamily } = loadFont();

const USERNAME = "igscioykz";

export const SceneEpic: React.FC = () => {
  const frame = useCurrentFrame();

  // Aparición de la tarjeta del formulario.
  const cardIn = interpolate(frame, [4, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });

  // Efecto de tipeo del usuario.
  const typeStart = 16;
  const charsVisible = Math.floor(
    interpolate(frame, [typeStart, typeStart + 26], [0, USERNAME.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const typed = USERNAME.slice(0, charsVisible);
  const doneTyping = charsVisible >= USERNAME.length;
  const cursorOn = Math.floor(frame / 8) % 2 === 0;

  // Check verde al terminar.
  const checkScale = interpolate(frame, [typeStart + 26, typeStart + 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });

  return (
    <AbsoluteFill>
      <Background accent={COLORS.blue} />
      <CameraRig
        startScale={1.0}
        endScale={1.12}
        originY={58}
        punchAt={typeStart + 26}
        punchAmount={0.07}
      >
        <StepHeader
          step={2}
          title="Ingresa tu usuario de Epic"
          accent={COLORS.blue}
        />

        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            paddingTop: 120,
          }}
        >
        <div
          style={{
            opacity: cardIn,
            scale: interpolate(cardIn, [0, 1], [0.85, 1]),
            width: 820,
            borderRadius: 34,
            padding: 56,
            background: COLORS.panelStrong,
            border: `1px solid ${COLORS.border}`,
            boxShadow: "0 30px 70px rgba(0,0,0,0.5)",
            display: "flex",
            flexDirection: "column",
            gap: 26,
          }}
        >
          <div
            style={{
              fontFamily,
              fontWeight: 600,
              fontSize: 34,
              color: COLORS.muted,
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <span style={{ fontSize: 40 }}>🎮</span> Usuario de Fortnite
          </div>

          {/* Input */}
          <div
            style={{
              height: 110,
              borderRadius: 20,
              background: "rgba(0,0,0,0.35)",
              border: `2px solid ${doneTyping ? COLORS.green : COLORS.blue}`,
              boxShadow: `0 0 30px ${doneTyping ? COLORS.green : COLORS.blue}55`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 30px",
              transition: "none",
            }}
          >
            <div
              style={{
                fontFamily,
                fontWeight: 700,
                fontSize: 52,
                color: COLORS.white,
                display: "flex",
                alignItems: "center",
              }}
            >
              {typed}
              {!doneTyping && cursorOn ? (
                <span style={{ color: COLORS.cyan, marginLeft: 2 }}>|</span>
              ) : null}
            </div>
            <div
              style={{
                scale: checkScale,
                width: 64,
                height: 64,
                borderRadius: "50%",
                background: COLORS.green,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="38" height="38" viewBox="0 0 24 24" fill="none">
                <path
                  d="M20 6L9 17l-5-5"
                  stroke="white"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          <div
            style={{
              opacity: checkScale,
              fontFamily,
              fontWeight: 600,
              fontSize: 30,
              color: COLORS.greenBright,
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            ✓ Usuario verificado correctamente
          </div>
          </div>
        </AbsoluteFill>
      </CameraRig>
    </AbsoluteFill>
  );
};
