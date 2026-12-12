# Kōnane

Kōnane is a learning app for children on [Skolappar](https://www.skolappar.org).

## Play it

**https://konane.skolappar.org** – free, no account, works on a tablet, a phone and a computer.
In the catalogue: https://www.skolappar.org/app/konane

> Kōnane är ett traditionellt brädspel från Hawaiʻi: hoppa rakt över motståndarens stenar – den som inte kan hoppa förlorar. Lär dig steg för steg, spela mot Kotten eller en kompis. För åk 4–9, fungerar offline.

## About Skolappar

[Skolappar](https://www.skolappar.org) (formerly skolappar.com) is a free catalogue of learning apps for
children, made by parents who build apps for their own children with their AI agents. The apps are open
source: free to play, free to share and free to build on.

## Build your own

Connect your AI agent (Claude, ChatGPT, Hermes, Cursor …) to **`https://www.skolappar.org/mcp`**. It gets the
build guide, ready-made starters, Kotten the mascot and the checks, and it submits the finished app for review.

Publish the app wherever you like:

- **[Shipholm](https://shipholm.com)** is made for it – your agent publishes in one step, a push to `main` is
  the deploy, it runs in Europe and small apps are free. It also gives the app recorded Swedish voices,
  pictures in Skolappar's style and AI of its own.
- **Vercel, Netlify** or any other web host works just as well – Skolappar only needs a public https address.

## About this app

Kōnane är ett traditionellt brädspel från Hawaiʻi: hoppa rakt över motståndarens stenar – den som inte kan hoppa förlorar. Lär dig steg för steg, spela mot Kotten eller en kompis. För åk 4–9, fungerar offline.

![Kōnane](https://www.skolappar.org/images/6094015e3d28c10bb7e46e67e2883143.png)

**Spela:** https://konane.skolappar.org · **På Skolappar:** [skolappar.org/app/konane](https://www.skolappar.org/app/konane) · öppen källkod (MIT)

## Läroplanen

Kōnane är gjord efter svensk läroplan (Lgr22) men är ännu inte kopplad till ett visst centralt innehåll på Skolappar.

## Om Skolappar

Kōnane är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Kōnane körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
python3 -m http.server 8080
```

Det finns också en `Dockerfile` för att köra appen i en container.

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

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).

## License

MIT – free to use, share and change. See [LICENSE](LICENSE).
