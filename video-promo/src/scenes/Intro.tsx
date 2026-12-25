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
import { VbucksCoin } from "../components/VbucksCoin";
import { COLORS } from "../theme";

const { fontFamily } = loadFont();

const FLOATERS = [
  { x: 140, y: 420, size: 70, speed: 1.1, delay: 0 },
  { x: 880, y: 360, size: 54, speed: 0.8, delay: 6 },
  { x: 220, y: 1380, size: 90, speed: 0.9, delay: 3 },
  { x: 820, y: 1480, size: 64, speed: 1.2, delay: 9 },
  { x: 540, y: 300, size: 46, speed: 1.0, delay: 12 },
];

export const Intro: React.FC = () => {
  const frame = useCurrentFrame();

  const logoScale = interpolate(frame, [2, 14], [0.55, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });
  const logoOpacity = interpolate(frame, [2, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const taglineOpacity = interpolate(frame, [12, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const taglineY = interpolate(frame, [12, 22], [26, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill>
      <Background accent={COLORS.cyan} />

      <CameraRig startScale={1.0} endScale={1.05} punchAt={2} punchAmount={0.06}>
        {/* Pavos flotando */}
        {FLOATERS.map((f, i) => {
          const float = Math.sin((frame + f.delay * 6) / (18 / f.speed)) * 22;
          return (
            <VbucksCoin
              key={i}
              size={f.size}
              style={{
                position: "absolute",
                left: f.x,
                top: f.y,
                translate: `0px ${float}px`,
                opacity: 0.55,
              }}
            />
          );
        })}

        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 40,
          }}
        >
          <div style={{ opacity: logoOpacity, scale: logoScale }}>
            <Logo size={108} />
          </div>

          <div
            style={{
              opacity: taglineOpacity,
              translate: `0px ${taglineY}px`,
              fontFamily,
              fontWeight: 600,
              fontSize: 48,
              textAlign: "center",
              color: COLORS.muted,
              maxWidth: 820,
            }}
          >
            Tus <span style={{ color: COLORS.white }}>skins favoritas</span> de
            Fortnite,
            <br /> al mejor precio
          </div>
        </AbsoluteFill>
      </CameraRig>
    </AbsoluteFill>
  );
};
