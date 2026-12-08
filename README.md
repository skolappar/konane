# Kōnane

The Hawaiian jumping game as a school app in the series **Världens spel**. Swedish text, for åk 4–9,
6 × 6 or 8 × 8. Plain HTML/CSS/JS, no build step, no requests at run time, works offline (`sw.js`).
Meant for `https://konane.skolappar.org/`.

Names are written with kahakō and ʻokina (Kōnane, papamū, Hawaiʻi). The text has not been reviewed by
a Hawaiian institution; the teacher page points to Bishop Museum and Kamehameha Schools material.

## Rules as the app plays them

- The board starts full, black and white in a checkerboard pattern.
- Black removes one of its stones from the middle (the two black centre squares) or a black corner;
  white then removes one of its stones orthogonally next to that hole.
- Every later move is a jump over an opponent's stone, orthogonally, into an empty hole; the stone
  jumped over is taken. Several jumps in one move are allowed in the same direction only; the player
  may stop after any of them.
- The player who cannot jump loses. No draws.

## Test hook

```js
__kn.start('kotten', { mig: 0, niva: 'snall', alt: { n: 8 } })  // mig 0 = black, 1 = white
__kn.state(), __kn.drag(), __kn.gor('*>14'), __kn.forslag('klurig'), __kn.tryck(cell),
__kn.lektionsDrag(), __kn.nasta()
```

## AI levels

Negamax with alpha-beta (`ram.js`); evaluation in `spel.js`: the difference in available jumps and in
stones that can jump. Snäll: depth 1 with half its moves at random. Klurig: 3 plies. Mästare: iterative
deepening to 10 plies within 1.3 s.

## AI

The texts, rules and structure were written with AI (Claude) when the game was built, from the sources
on the teacher page, and ship ready in the app. Kotten's play is a plain game-tree search in the
browser; no AI service is called while a child plays and no child's data leaves the device.
