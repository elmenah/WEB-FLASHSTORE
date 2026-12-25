import { loadFont } from "@remotion/google-fonts/Poppins";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { Background } from "../Background";
import { CameraRig } from "../components/CameraRig";
import { SkinCard } from "../components/SkinCard";
import { StepHeader } from "../components/StepHeader";
import { BRAND_GRADIENT, COLORS } from "../theme";

const { fontFamily } = loadFont();

const SKINS = [
  {
    image: "skins/ghostface.png",
    name: "Ghost Face",
    vbucks: "2.000",
    clp: "$9.200",
    rarity: "Épico",
    accent: COLORS.purple,
    appearAt: 8,
  },
  {
    image: "skins/glitch.png",
    name: "Glitch",
    vbucks: "2.100",
    clp: "$9.700",
    rarity: "Épico",
    accent: COLORS.pink,
    appearAt: 15,
  },
  {
    image: "skins/yuno.png",
    name: "Yuno",
    vbucks: "1.600",
    clp: "$7.400",
    rarity: "Épico",
    accent: COLORS.cyan,
    appearAt: 22,
  },
];

export const SceneChoose: React.FC = () => {
  const frame = useCurrentFrame();

  // El contador del carrito sube a medida que cada tarjeta aparece (+un pequeño retraso).
  const added = SKINS.filter((s) => frame >= s.appearAt + 7).length;
  // Rebote del carrito cuando cambia la cuenta.
  const lastAdd = SKINS.reduce(
    (acc, s) => (frame >= s.appearAt + 7 ? s.appearAt + 7 : acc),
    0,
  );
  const bump = interpolate(frame, [lastAdd, lastAdd + 5, lastAdd + 12], [1, 1.28, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cartOpacity = interpolate(frame, [6, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <Background accent={COLORS.purple} />
      <CameraRig
        startScale={1.18}
        endScale={1.0}
        originY={62}
        punchAt={22}
        punchAmount={0.05}
      >
        <StepHeader
          step={1}
          title="Elige tu skin o lote"
          accent={COLORS.purple}
        />

        {/* Fila de tarjetas */}
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            gap: 25,
            paddingTop: 120,
          }}
        >
          {SKINS.map((s) => (
            <SkinCard key={s.name} {...s} />
          ))}
        </AbsoluteFill>

        {/* Carrito */}
        <div
          style={{
            position: "absolute",
            bottom: 170,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            opacity: cartOpacity,
          }}
        >
        <div
          style={{
            scale: bump,
            display: "flex",
            alignItems: "center",
            gap: 20,
            padding: "22px 44px",
            borderRadius: 999,
            backgroundImage: BRAND_GRADIENT,
            boxShadow: `0 16px 50px ${COLORS.blue}66`,
            fontFamily,
            fontWeight: 800,
            fontSize: 44,
            color: COLORS.white,
          }}
        >
          <svg width="52" height="52" viewBox="0 0 24 24" fill="none">
            <path
              d="M3 3h2l.4 2M7 13h10l3-8H6.4M7 13L5.4 5M7 13l-2 4h12"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="9" cy="20" r="1.6" fill="white" />
            <circle cx="17" cy="20" r="1.6" fill="white" />
          </svg>
          Carrito
          <div
            style={{
              minWidth: 56,
              height: 56,
              padding: "0 10px",
              borderRadius: 999,
              background: COLORS.white,
              color: COLORS.blue,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 40,
            }}
          >
            {added}
          </div>
        </div>
        </div>
      </CameraRig>
    </AbsoluteFill>
  );
};
