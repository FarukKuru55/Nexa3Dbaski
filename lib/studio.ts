/** Stüdyo spot ışıkları: ana sayfa bölümleri ve alt sayfalar aynı ışık setini kullanır. */
export const SPOTS = {
  bust: "radial-gradient(58% 62% at 68% 40%, rgb(74 112 166 / 0.4), transparent 72%), radial-gradient(34% 42% at 90% 18%, rgb(214 160 104 / 0.13), transparent 74%)",
  baski: "radial-gradient(60% 60% at 26% 48%, rgb(188 146 104 / 0.2), transparent 72%), radial-gradient(44% 50% at 88% 62%, rgb(74 112 166 / 0.26), transparent 72%)",
  tablo: "radial-gradient(52% 60% at 70% 50%, rgb(166 44 48 / 0.27), transparent 72%), radial-gradient(46% 54% at 12% 40%, rgb(74 112 166 / 0.24), transparent 72%)",
  raf: "radial-gradient(56% 58% at 50% 52%, rgb(96 138 192 / 0.36), transparent 72%)",
  atolye: "radial-gradient(60% 52% at 50% 60%, rgb(70 128 146 / 0.27), transparent 72%), radial-gradient(40% 44% at 92% 20%, rgb(74 112 166 / 0.24), transparent 72%)",
} as const;

export type Spot = keyof typeof SPOTS;
