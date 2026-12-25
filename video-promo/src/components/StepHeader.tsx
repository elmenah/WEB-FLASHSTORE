import { loadFont } from "@remotion/google-fonts/Poppins";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_GRADIENT, COLORS } from "../theme";

const { fontFamily } = loadFont();

// Encabezado de paso: chip "PASO N" + título grande. Entra con fade + slide.
export const StepHeader: React.FC<{
  readonly step: number;
  readonly title: string;
  readonly accent?: string;
}> = ({ step, title, accent = COLORS.cyan }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = (delay: number) =>
    interpolate(frame, [delay, delay + 0.33 * fps], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.34, 1.56, 0.64, 1),
    });

  return (
    <div
      style={{
        position: "absolute",
        top: 150,
        left: 80,
        right: 80,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 28,
      }}
    >
      <div
        style={{
          opacity: enter(0),
          translate: `0px ${interpolate(enter(0), [0, 1], [30, 0])}px`,
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "14px 30px",
          borderRadius: 999,
          backgroundImage: BRAND_GRADIENT,
          fontFamily,
          fontWeight: 700,
          fontSize: 34,
          letterSpacing: 4,
          color: COLORS.white,
          boxShadow: `0 10px 40px ${accent}55`,
        }}
      >
        PASO {step}
      </div>
      <div
        style={{
          opacity: enter(0.08 * fps),
          translate: `0px ${interpolate(enter(0.08 * fps), [0, 1], [30, 0])}px`,
          fontFamily,
          fontWeight: 800,
          fontSize: 76,
          lineHeight: 1.05,
          textAlign: "center",
          color: COLORS.white,
          textShadow: "0 6px 30px rgba(0,0,0,0.5)",
        }}
      >
        {title}
      </div>
    </div>
  );
};
