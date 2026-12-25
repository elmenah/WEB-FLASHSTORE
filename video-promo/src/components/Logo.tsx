import { loadFont } from "@remotion/google-fonts/Poppins";
import { COLORS, gradientText } from "../theme";

const { fontFamily } = loadFont();

// Wordmark de la marca "TIO FLASHSTORE".
export const Logo: React.FC<{
  readonly size?: number;
  readonly style?: React.CSSProperties;
}> = ({ size = 92, style }) => {
  return (
    <div
      style={{
        fontFamily,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: -2,
        lineHeight: 1,
        display: "flex",
        whiteSpace: "nowrap",
        filter: "drop-shadow(0 8px 30px rgba(34,211,238,0.35))",
        ...style,
      }}
    >
      <span style={{ color: COLORS.white }}>TIO&nbsp;</span>
      <span style={gradientText()}>FLASH</span>
      <span style={{ color: COLORS.purple }}>STORE</span>
    </div>
  );
};
