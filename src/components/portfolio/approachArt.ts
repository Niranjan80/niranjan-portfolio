/* GENERATED from the original approach-*.webp artwork (see the intro notes in Process.tsx).
 * Each illustration is cut into the pieces that move; positions are in the artwork's own pixels,
 * so every piece sits exactly where it was in the flat picture. */
import uBase from "@/assets/approach/understand-base.webp";
import uMag from "@/assets/approach/understand-magnifier.webp";
import dBase from "@/assets/approach/design-base.webp";
import dImage from "@/assets/approach/design-image.webp";
import dBar1 from "@/assets/approach/design-bar1.webp";
import dBar2 from "@/assets/approach/design-bar2.webp";
import dBar3 from "@/assets/approach/design-bar3.webp";
import dBar4 from "@/assets/approach/design-bar4.webp";
import dToggle from "@/assets/approach/design-toggle.webp";
import dCursor from "@/assets/approach/design-cursor.webp";
import dButton from "@/assets/approach/design-button.webp";
import dRedline from "@/assets/approach/design-redline.webp";
import dPencil from "@/assets/approach/design-pencil.webp";
import bBase from "@/assets/approach/build-base.webp";
import bBar00 from "@/assets/approach/build-bar0_0.webp";
import bBar01 from "@/assets/approach/build-bar0_1.webp";
import bBar10 from "@/assets/approach/build-bar1_0.webp";
import bBar11 from "@/assets/approach/build-bar1_1.webp";
import bBar12 from "@/assets/approach/build-bar1_2.webp";
import bBar20 from "@/assets/approach/build-bar2_0.webp";
import bBar30 from "@/assets/approach/build-bar3_0.webp";
import bBar31 from "@/assets/approach/build-bar3_1.webp";
import bBar40 from "@/assets/approach/build-bar4_0.webp";
import bBar41 from "@/assets/approach/build-bar4_1.webp";
import bBar50 from "@/assets/approach/build-bar5_0.webp";
import bBar51 from "@/assets/approach/build-bar5_1.webp";
import bSymL from "@/assets/approach/build-syml.webp";
import bSymSlash from "@/assets/approach/build-symslash.webp";
import bSymR from "@/assets/approach/build-symr.webp";
import bWline1 from "@/assets/approach/build-wline1.webp";
import bWline2 from "@/assets/approach/build-wline2.webp";
import bWbtn from "@/assets/approach/build-wbtn.webp";
import bWindow from "@/assets/approach/build-window.webp";

export type Piece = { src: string; x: number; y: number; w: number; h: number };

export const UNDERSTAND = { w: 1034, h: 624, base: uBase, center: [439.5, 327.5] as const, magnifier: { src: uMag, x: 274, y: 26, w: 540, h: 463 } };

export const DESIGN = { w: 1068, h: 765, base: dBase, pieces: {
  image: { src: dImage, x: 139, y: 293, w: 261, h: 198 },
  bar1: { src: dBar1, x: 439, y: 302, w: 176, h: 34 },
  bar2: { src: dBar2, x: 441, y: 355, w: 163, h: 18 },
  bar3: { src: dBar3, x: 443, y: 382, w: 135, h: 19 },
  bar4: { src: dBar4, x: 443, y: 408, w: 95, h: 19 },
  toggle: { src: dToggle, x: 451, y: 528, w: 86, h: 42 },
  cursor: { src: dCursor, x: 287, y: 535, w: 50, h: 65 },
  button: { src: dButton, x: 160, y: 524, w: 172, h: 69 },
  redline: { src: dRedline, x: 405, y: 230, w: 28, h: 508 },
  pencil: { src: dPencil, x: 671, y: 26, w: 389, h: 314 },
} };

export const BUILD = { w: 1053, h: 705, base: bBase, rows: [["bar0_0", "bar0_1"], ["bar1_0", "bar1_1", "bar1_2"], ["bar2_0"], ["bar3_0", "bar3_1"], ["bar4_0", "bar4_1"], ["bar5_0", "bar5_1"]] as string[][], pieces: {
  bar0_0: { src: bBar00, x: 196, y: 270, w: 77, h: 24 },
  bar0_1: { src: bBar01, x: 280, y: 269, w: 161, h: 24 },
  bar1_0: { src: bBar10, x: 231, y: 320, w: 74, h: 23 },
  bar1_1: { src: bBar11, x: 311, y: 318, w: 112, h: 22 },
  bar1_2: { src: bBar12, x: 434, y: 319, w: 60, h: 23 },
  bar2_0: { src: bBar20, x: 263, y: 365, w: 197, h: 23 },
  bar3_0: { src: bBar30, x: 264, y: 412, w: 97, h: 24 },
  bar3_1: { src: bBar31, x: 374, y: 416, w: 81, h: 23 },
  bar4_0: { src: bBar40, x: 231, y: 463, w: 56, h: 23 },
  bar4_1: { src: bBar41, x: 294, y: 461, w: 157, h: 23 },
  bar5_0: { src: bBar50, x: 191, y: 509, w: 66, h: 24 },
  bar5_1: { src: bBar51, x: 271, y: 504, w: 24, h: 38 },
  symL: { src: bSymL, x: 507, y: 357, w: 55, h: 110 },
  symSlash: { src: bSymSlash, x: 586, y: 353, w: 38, h: 124 },
  symR: { src: bSymR, x: 645, y: 358, w: 55, h: 109 },
  wline1: { src: bWline1, x: 735, y: 117, w: 221, h: 28 },
  wline2: { src: bWline2, x: 734, y: 149, w: 165, h: 21 },
  wbtn: { src: bWbtn, x: 733, y: 192, w: 117, h: 49 },
  window: { src: bWindow, x: 682, y: 25, w: 347, h: 252 },
} as Record<string, Piece> };
