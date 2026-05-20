# Game logic reference (read from code)

This doc is a **map**, not a spec. Authoritative behavior is always **`script.js`**.

## Constants (typical)

Look for definitions such as:

- `DECKS_IN_SHOE`, `RESHUFFLE_THRESHOLD`
- `DEALER_HITS_SOFT_17`
- Trainer batch sizes, survival timers (practice vs survival)

## Flow (high level)

1. **Shoe**: built and shuffled; cards drawn from the end; reshuffle when below threshold.
2. **Round**: bet deducted, four cards dealt, hole card hidden until resolve; running count updated as cards are “revealed” for counting.
3. **Player**: hit / stand / double / split with standard constraints (double on two cards with bankroll, split rules encoded in `canSplit` / engine).
4. **Dealer**: draws per house rule until stand; then outcomes and payouts.
5. **Strategy display**: `getBookMove` + `getCountAwareMove` compared to player actions for accuracy stats.

## Trainer

Separate state machine: reveals random ranks at a speed, updates internal running count, asks user for RC; survival mode tightens time and increases batch size on success.

When porting or refactoring, keep **one** implementation of Hi‑Lo tags (`getCardTag`) to avoid drift between main game and trainer.
