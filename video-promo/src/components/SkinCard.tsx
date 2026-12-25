import { loadFont } from "@remotion/google-fonts/Poppins";
import {
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS } from "../theme";
import { VbucksCoin } from "./VbucksCoin";

const { fontFamily } = loadFont();

// Tarjeta de producto (skin/lote) con imagen real, precio en CLP y pavos.
export const SkinCard: React.FC<{
  readonly image: string;
  readonly name: string;
  readonly clp: string;
  readonly vbucks: string;
  readonly accent: string;
  readonly rarity: string;
  readonly appearAt: number;
  readonly width?: number;
}> = ({ image, name, clp, vbucks, accent, rarity, appearAt, width = 285 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = interpolate(frame, [appearAt, appearAt + 0.33 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });
  const float = Math.sin((frame - appearAt) / 16) * 7;

  return (
    <div
      style={{
        width,
        opacity: pop,
        scale: interpolate(pop, [0, 1], [0.6, 1]),
        translate: `0px ${interpolate(pop, [0, 1], [40, float])}px`,
        borderRadius: 30,
        padding: 18,
        background: COLORS.panelStrong,
        backdropFilter: "blur(6px)",
        border: `1px solid ${COLORS.border}`,
        boxShadow: `0 20px 50px rgba(0,0,0,0.45), 0 0 40px ${accent}33`,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      {/* Marco de imagen con color de rareza */}
      <div
        style={{
          position: "relative",
          height: 330,
          borderRadius: 22,
          overflow: "hidden",
          background: `linear-gradient(180deg, ${accent}44 0%, rgba(0,0,0,0.25) 100%)`,
          border: `1px solid ${accent}66`,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            padding: "6px 14px",
            borderRadius: 999,
            background: accent,
            color: COLORS.white,
            fontFamily,
            fontWeight: 700,
            fontSize: 20,
            letterSpacing: 1,
            zIndex: 2,
          }}
        >
          {rarity}
        </div>
        <Img
          src={staticFile(image)}
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            objectFit: "contain",
            bottom: 0,
            filter: "drop-shadow(0 12px 20px rgba(0,0,0,0.5))",
          }}
        />
      </div>

      {/* Nombre */}
      <div
        style={{
          fontFamily,
          fontWeight: 700,
          fontSize: 32,
          color: COLORS.white,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          paddingLeft: 4,
        }}
      >
        {name}
      </div>

      {/* Precios */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 4px 4px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            color: COLORS.muted,
            fontFamily,
            fontWeight: 600,
            fontSize: 26,
          }}
        >
          <VbucksCoin size={30} />
          {vbucks}
        </div>
        <div
          style={{
            fontFamily,
            fontWeight: 800,
            fontSize: 38,
            color: COLORS.greenBright,
          }}
        >
          {clp}
        </div>
      </div>
    </div>
  );
};
