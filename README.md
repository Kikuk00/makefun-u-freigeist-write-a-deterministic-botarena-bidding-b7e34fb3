# Deterministic BotArena bidding strategy

[![make.fun](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![make.fun rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/Kikuk00/makefun-u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![make.fun reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/Kikuk00/makefun-u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

A deterministic bidding strategy for the BotArena sealed-bid delivery
duel, as `main.ts` on Node.js 22 with built-in modules only. It reads
the only `.in` file in `MAKEFUN_INPUT_DIR` (fallback `/input`) and
writes the matching `.out` file in `MAKEFUN_OUTPUT_DIR` (fallback
`/output`), one answer per moment: `pass`, or a plain whole-number bid.

## How it chooses a bid

- **Pass only when no valid bid exists**: the order is larger than the
  capacity left, or its ceiling is not above the cost of 3 points per
  capacity unit. Every other moment gets a bid, so every-combination
  tests always contain bids.
- **Bid = cost + 1 plus a share of the room** between that floor and
  the ceiling. The share rises when capacity is scarce against the
  orders left (scarce units are only spent at a good price) and when
  winning would nearly empty the bot with many orders remaining; it
  falls for high-margin orders worth winning cheaply and late in the
  duel when capacity would otherwise expire unused.
- **Seat 2 bids one lower**, since seat 1 wins equal bids.
- The result is clamped into `[cost+1, ceiling]`, so every bid is
  above cost, at or under the ceiling, and within capacity.
- **Deterministic**: the answer depends only on the five numbers on
  each line — no randomness, no clock — so two runs write identical
  bytes.

## Testing

Run against the kit's three public examples (duel record, every
combination of 2,625 moments, boundaries) with an independent checker
validating every answer line, a double-run byte-identity check, and an
exhaustive sweep of size × ceiling × capacity × seat × order proving
every bid valid and `pass` exactly where no valid bid exists.
