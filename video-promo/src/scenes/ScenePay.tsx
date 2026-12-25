import { loadFont } from "@remotion/google-fonts/Poppins";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Background } from "../Background";
import { CameraRig } from "../components/CameraRig";
import { StepHeader } from "../components/StepHeader";
import { COLORS } from "../theme";

const { fontFamily } = loadFont();

const METHODS = [
  { label: "Mercado Pago", color: "#00b1ea", icon: "💳", appearAt: 8 },
  { label: "PayPal", color: "#0070ba", icon: "🅿️", appearAt: 15 },
  { label: "Criptomonedas", color: COLORS.gold, icon: "₿", appearAt: 22 },
];

export const ScenePay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stampStart = 46;
  const stampScale = interpolate(frame, [stampStart, stampStart + 16], [2.2, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });
  const stampOpacity = interpolate(frame, [stampStart, stampStart + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stampRotate = interpolate(frame, [stampStart, stampStart + 16], [-18, -8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <Background accent={COLORS.green} />
      <CameraRig
        startScale={1.06}
        endScale={1.0}
        originY={55}
        punchAt={stampStart}
        punchAmount={0.09}
      >
        <StepHeader step={3} title="Paga 100% seguro" accent={COLORS.green} />

        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 34,
            paddingTop: 140,
          }}
        >
        {METHODS.map((m) => {
          const pop = interpolate(
            frame,
            [m.appearAt, m.appearAt + 0.33 * fps],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.34, 1.56, 0.64, 1),
            },
          );
          return (
            <div
              key={m.label}
              style={{
                opacity: pop,
                translate: `${interpolate(pop, [0, 1], [-60, 0])}px 0px`,
                width: 720,
                height: 120,
                borderRadius: 24,
                background: COLORS.panelStrong,
                border: `2px solid ${m.color}`,
                boxShadow: `0 10px 40px ${m.color}44`,
                display: "flex",
                alignItems: "center",
                gap: 28,
                padding: "0 40px",
              }}
            >
              <div
                style={{
                  width: 76,
                  height: 76,
                  borderRadius: 18,
                  background: m.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 42,
                }}
              >
                {m.icon}
              </div>
              <div
                style={{
                  fontFamily,
                  fontWeight: 700,
                  fontSize: 46,
                  color: COLORS.white,
                }}
              >
                {m.label}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>

      {/* Sello PAGADO */}
      <div
        style={{
          position: "absolute",
          bottom: 240,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            opacity: stampOpacity,
            scale: stampScale,
            rotate: `${stampRotate}deg`,
            padding: "22px 54px",
            borderRadius: 20,
            border: `6px solid ${COLORS.greenBright}`,
            color: COLORS.greenBright,
            fontFamily,
            fontWeight: 800,
            fontSize: 72,
            letterSpacing: 4,
            background: "rgba(34,197,94,0.12)",
            boxShadow: `0 0 50px ${COLORS.green}66`,
            textShadow: `0 0 20px ${COLORS.green}aa`,
          }}
        >
          PAGADO ✓
        </div>
      </div>
      </CameraRig>
    </AbsoluteFill>
  );
};
