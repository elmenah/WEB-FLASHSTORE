import { loadFont } from "@remotion/google-fonts/Poppins";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { Background } from "../Background";
import { CameraRig } from "../components/CameraRig";
import { Logo } from "../components/Logo";
import { BRAND_GRADIENT, COLORS } from "../theme";

const { fontFamily } = loadFont();

export const Outro: React.FC = () => {
  const frame = useCurrentFrame();

  const logoIn = interpolate(frame, [2, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });
  const tagIn = interpolate(frame, [10, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const urlIn = interpolate(frame, [20, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });
  const pulse = 1 + Math.sin(frame / 8) * 0.025;

  return (
    <AbsoluteFill>
      <Background accent={COLORS.purple} />
      <CameraRig startScale={1.12} endScale={1.0} punchAt={20} punchAmount={0.06}>
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 50,
          }}
        >
        <div style={{ opacity: logoIn, scale: interpolate(logoIn, [0, 1], [0.8, 1]) }}>
          <Logo size={118} />
        </div>

        <div
          style={{
            opacity: tagIn,
            translate: `0px ${interpolate(tagIn, [0, 1], [20, 0])}px`,
            fontFamily,
            fontWeight: 600,
            fontSize: 50,
            textAlign: "center",
            color: COLORS.muted,
          }}
        >
          Tus skins favoritas, <span style={{ color: COLORS.white }}>en minutos</span>
        </div>

        <div
          style={{
            opacity: urlIn,
            scale: pulse,
            marginTop: 20,
            padding: "26px 56px",
            borderRadius: 999,
            backgroundImage: BRAND_GRADIENT,
            boxShadow: `0 18px 60px ${COLORS.purple}66`,
            fontFamily,
            fontWeight: 800,
            fontSize: 48,
            color: COLORS.white,
            letterSpacing: 0.5,
          }}
        >
          tioflashstore.netlify.app
        </div>

        <div
          style={{
            opacity: urlIn,
            fontFamily,
            fontWeight: 600,
            fontSize: 34,
            color: COLORS.muted,
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <span style={{ fontSize: 36 }}>📸</span> Síguenos en Instagram
        </div>
        </AbsoluteFill>
      </CameraRig>
    </AbsoluteFill>
  );
};
