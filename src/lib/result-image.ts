import type { PlayerMood } from "@/lib/player-mood";
import type { MatchOutcome } from "@/generated/prisma/enums";

export type ResultImageData = {
  title: string;
  tournamentName: string;
  players: { name: string; score: number; result: MatchOutcome | null; mood: PlayerMood }[];
};

const SIZE = 1080;
const PAD = 72;
const INK = "#1c1c1f";
const GREY = "#6b6b70";
const LINE = "#e5e5e5";
const ACCENT = "#4f46e5";

/** Browser only. Draws the square result post: same background, card and type as the site. */
export async function drawResultImage({ title, tournamentName, players }: ResultImageData): Promise<Blob> {
  const family = getComputedStyle(document.body).fontFamily;
  const font = (weight: number, size: number) => `${weight} ${size}px ${family}`;
  const allText = [title, tournamentName, "ชนะเสมอทุกแมตช์ลงตัว0123456789-", ...players.map((p) => p.name)].join("");

  const [logo, avatars] = await Promise.all([
    loadImage("/amatch-logo.svg"),
    Promise.all(players.map((p) => loadImage(`/players/${p.mood}.svg`))),
    // Canvas doesn't wait for web fonts: without this the first picture falls back to a system font.
    Promise.all([400, 500, 600].map((weight) => document.fonts.load(font(weight, 48), allText))),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");

  drawBackground(ctx);

  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = INK;
  ctx.fillText(fitText(ctx, title, SIZE - PAD * 2, (s) => font(600, s), 60, 40), PAD, 142);
  ctx.fillStyle = GREY;
  ctx.fillText(fitText(ctx, tournamentName, SIZE - PAD * 2, (s) => font(400, s), 32, 26), PAD, 200);

  const cardTop = 262;
  const rowHeight = 300;
  ctx.beginPath();
  ctx.roundRect(PAD, cardTop, SIZE - PAD * 2, rowHeight * players.length, 32);
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = LINE;
  ctx.stroke();

  players.forEach((p, i) => {
    const top = cardTop + rowHeight * i;
    const middle = top + rowHeight / 2;
    const lost = p.result === "LOSS";

    if (i > 0) {
      ctx.beginPath();
      ctx.moveTo(PAD, top);
      ctx.lineTo(SIZE - PAD, top);
      ctx.stroke();
    }

    const radius = 106;
    const cx = PAD + 44 + radius;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, middle, radius, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.clip();
    ctx.drawImage(avatars[i], cx - radius, middle - radius, radius * 2, radius * 2);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx, middle, radius, 0, Math.PI * 2);
    ctx.stroke();

    const right = SIZE - PAD - 48;
    ctx.fillStyle = lost ? GREY : INK;
    ctx.textAlign = "right";
    ctx.font = font(lost ? 400 : 600, 124);
    ctx.fillText(String(p.score), right, middle + 44);
    const scoreWidth = ctx.measureText(String(p.score)).width;

    ctx.textAlign = "left";
    const left = cx + radius + 34;
    const label = p.result === "WIN" ? "ชนะ" : p.result === "TIE" ? "เสมอ" : null;
    const name = fitText(ctx, p.name, right - scoreWidth - 28 - left, (s) => font(lost ? 400 : 600, s), 48, 32);
    ctx.fillText(name, left, middle + (label ? 2 : 16));
    if (label) {
      ctx.fillStyle = ACCENT;
      ctx.font = font(500, 32);
      ctx.fillText(label, left, middle + 56);
    }
  });

  const logoWidth = 290;
  const logoHeight = (logoWidth * logo.naturalHeight) / logo.naturalWidth;
  ctx.drawImage(logo, PAD, 1004 - logoHeight, logoWidth, logoHeight);
  ctx.fillStyle = GREY;
  ctx.font = font(400, 30);
  ctx.textAlign = "right";
  ctx.fillText("ทุกแมตช์ลงตัว", SIZE - PAD, 1000);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not create the image"))), "image/png")
  );
}

/** Sets the largest font that fits and returns the text, cut with "…" if even the smallest doesn't. */
function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  font: (size: number) => string,
  size: number,
  minSize: number
): string {
  ctx.font = font(size);
  while (size > minSize && ctx.measureText(text).width > maxWidth) ctx.font = font((size -= 2));
  if (ctx.measureText(text).width <= maxWidth) return text;
  // By grapheme, so a Thai vowel or tone mark never loses the letter it sits on.
  const letters = Array.from(new Intl.Segmenter("th", { granularity: "grapheme" }).segment(text), (g) => g.segment);
  while (letters.length > 1 && ctx.measureText(`${letters.join("")}…`).width > maxWidth) letters.pop();
  return `${letters.join("")}…`;
}

function drawBackground(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#f4f5f7";
  ctx.fillRect(0, 0, SIZE, SIZE);
  const glows: [number, number, number, string][] = [
    [0.12, 0.08, 0.53, "79,70,229,0.08"],
    [0.88, 0.04, 0.49, "5,150,105,0.06"],
    [0.5, 1, 0.5, "217,119,6,0.05"],
  ];
  for (const [x, y, r, color] of glows) {
    const glow = ctx.createRadialGradient(x * SIZE, y * SIZE, 0, x * SIZE, y * SIZE, r * SIZE);
    glow.addColorStop(0, `rgba(${color})`);
    glow.addColorStop(1, `rgba(${color.slice(0, color.lastIndexOf(","))},0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, SIZE, SIZE);
  }
  ctx.fillStyle = "rgba(28,28,31,0.16)";
  for (let x = 15; x < SIZE; x += 30) {
    for (let y = 15; y < SIZE; y += 30) {
      ctx.beginPath();
      ctx.arc(x, y, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
}
