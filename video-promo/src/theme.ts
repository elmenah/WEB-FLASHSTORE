// Paleta y tokens de marca para el video promocional de Tio Flashstore.
// Estética gaming: fondo azul muy oscuro, degradados cian→azul, acentos morados,
// verde para precios/éxito. Mantener estos valores centralizados.

export const COLORS = {
  bgDeep: "#060a14",
  bgMid: "#0b1424",
  panel: "rgba(255,255,255,0.05)",
  panelStrong: "rgba(255,255,255,0.08)",
  border: "rgba(255,255,255,0.14)",
  cyan: "#22d3ee",
  blue: "#3b82f6",
  purple: "#a855f7",
  pink: "#ec4899",
  green: "#22c55e",
  greenBright: "#4ade80",
  white: "#ffffff",
  muted: "#9aa6bd",
  gold: "#fbbf24",
} as const;

// Degradado principal de marca (botón "Finalizar Pedido" de la tienda).
export const BRAND_GRADIENT = `linear-gradient(135deg, ${COLORS.cyan} 0%, ${COLORS.blue} 60%, ${COLORS.purple} 100%)`;

// Helper para texto con relleno degradado.
export const gradientText = (gradient: string = BRAND_GRADIENT) =>
  ({
    backgroundImage: gradient,
    backgroundClip: "text",
    WebkitBackgroundClip: "text",
    color: "transparent",
    WebkitTextFillColor: "transparent",
  }) as const;
