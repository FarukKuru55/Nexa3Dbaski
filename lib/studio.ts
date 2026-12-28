/** Alt sayfaların zemin ışıkları. Renkler globals.css içindeki --spot-* değişkenlerinden gelir. */
export type Spot = "bust" | "tablo" | "raf" | "atolye";

export const spotImage = (spot: Spot) => `var(--spot-${spot})`;
