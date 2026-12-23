// BotArena bidding strategy (deterministic value bidding).
// Note: pass when no valid bid exists (order larger than the capacity
// left, or ceiling not above the cost of 3 points per capacity unit).
// Otherwise bid cost+1 plus a share of the room up to the ceiling.
// The share grows when capacity is scarce against the orders left
// (protecting scarce units by demanding a higher price) and when
// winning would leave almost no capacity for later orders; it shrinks
// for high-margin orders (ceiling far above cost per unit), which are
// worth winning cheaply, and when capacity is plentiful late in the
// duel, when unused units are worth nothing. Seat 2 bids one lower
// because seat 1 wins equal bids. The result is clamped into
// [cost+1, ceiling], so every bid is valid, and the computation uses
// only the five numbers on the line: no randomness, no clock.
const fs = require("node:fs");
const path = require("node:path");

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
// Sorted so the choice is deterministic even if the directory
// listing order is not; the rules guarantee exactly one .in file.
const name = fs
  .readdirSync(inDir)
  .filter((f) => f.endsWith(".in"))
  .sort()[0];
const text = fs.readFileSync(path.join(inDir, name), "utf8");
const nums = text.split(/\s+/).filter(Boolean).map(Number);
const n = nums[0] || 0;
const out = [];

for (let i = 0; i < n; i++) {
  const order = nums[1 + i * 5];
  const size = nums[2 + i * 5];
  const ceiling = nums[3 + i * 5];
  const capacity = nums[4 + i * 5];
  const seat = nums[5 + i * 5];
  const cost = 3 * size;
  const low = cost + 1;
  if (size > capacity || low > ceiling) {
    out.push("pass");
    continue;
  }
  const room = ceiling - low;
  const ordersLeft = 31 - order; // including this order, 1..30
  // Expected remaining demand at average size 3; ratio >= 1 means
  // capacity covers it, ratio near 0 means capacity is very scarce.
  const ratio = capacity / (3 * ordersLeft);
  const scarcity = 1 - Math.min(1, ratio);
  // Margin per capacity unit above cost, scaled to 0..1 (max ~25).
  const margin = Math.min(1, (ceiling - cost) / size / 8);
  let share = 0.12 + 0.58 * scarcity - 0.18 * margin;
  // Winning would nearly empty the bot while many orders remain:
  // demand more for the last units, especially on small orders.
  if (capacity - size < 3 && ordersLeft > 4) share += 0.15;
  // A large order spends a big slice of what is left; when capacity
  // is already scarce it must pay a premium for those units.
  if (size >= 4 && scarcity > 0.5) share += 0.08;
  // Late with capacity to spare: unused units expire worthless.
  if (ordersLeft <= 3 && capacity >= 2 * size) share -= 0.1;
  if (share < 0) share = 0;
  if (share > 0.85) share = 0.85;
  let bid = low + Math.floor(room * share);
  if (seat === 2) bid -= 1;
  if (bid < low) bid = low;
  if (bid > ceiling) bid = ceiling;
  out.push(String(bid));
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, name.replace(/\.in$/, ".out")),
  out.join("\n") + "\n"
);
