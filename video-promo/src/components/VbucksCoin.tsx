import { loadFont } from "@remotion/google-fonts/Poppins";
import { COLORS } from "../theme";

const { fontFamily } = loadFont();

// Moneda estilizada de pavos (V-Bucks). SVG propio (no es asset de Epic).
export const VbucksCoin: React.FC<{
  readonly size?: number;
  readonly style?: React.CSSProperties;
}> = ({ size = 64, style }) => {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle at 35% 30%, #7ee9f7 0%, ${COLORS.cyan} 45%, ${COLORS.blue} 100%)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: `0 0 ${size * 0.4}px ${COLORS.cyan}88, inset 0 -4px 10px rgba(0,0,0,0.25)`,
        border: "3px solid rgba(255,255,255,0.65)",
        fontFamily,
        fontWeight: 800,
        fontSize: size * 0.5,
        color: COLORS.white,
        textShadow: "0 2px 4px rgba(0,0,0,0.3)",
        ...style,
      }}
    >
      V
    </div>
  );
};
