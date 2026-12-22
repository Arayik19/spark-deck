# Spark Deck

A card-based creativity app: draw prompt cards to spark ideas, keep the ones that click, then play them head-to-head to make a choice.

**Flow:** Spark → Hand → Decide → Pick + gut check

## Stack

- React Native + Expo SDK 58 (Expo Router), TypeScript
- `packages/shared`: Zod schemas shared by the app and the AI backend
- EAS Build / Submit for iOS (no Mac needed)
- Design in Claude Design

## Repo layout

```
apps/mobile        Expo app (routes in src/app, everything else in src/)
packages/shared    @spark-deck/shared: schemas and pure logic, unit tested
roadmap/           backlog source and GitHub seeding script
```

## Getting started

Needs Node 22+ and pnpm (`corepack enable` sets up the pinned version).

```bash
pnpm install
pnpm dev            # starts Expo; scan the QR code with Expo Go on your iPhone
```

| Command          | What it does                    |
| ---------------- | ------------------------------- |
| `pnpm lint`      | ESLint in every package         |
| `pnpm typecheck` | `tsc --noEmit` in every package |
| `pnpm test`      | Vitest for `packages/shared`    |
| `pnpm format`    | Prettier over the repo          |

Add Expo libraries from `apps/mobile` with `npx expo install <package>` so versions match the SDK. CI runs format, lint, typecheck and tests on every pull request.

## Web demo

The portfolio demo is a static web build of the app, published to [arayik19.github.io/spark-deck](https://arayik19.github.io/spark-deck/) on every push to `main` (`.github/workflows/demo.yml`). It makes no AI calls: "Make a deck with AI" deals a ready-made sample deck. Set `EXPO_PUBLIC_DECK_API_URL` for the build to use a live endpoint instead.

```bash
pnpm --filter mobile demo:build   # writes apps/mobile/dist, served under /spark-deck
```

## Roadmap

Tracked on the **Spark Deck** GitHub Projects board.

| Milestone      | Goal                                                                   |
| -------------- | ---------------------------------------------------------------------- |
| M1 Foundation  | Repo, app shell, navigation, design tokens, CI, first TestFlight build |
| M2 Core loop   | Spark screen, swipe keep/discard, local persistence                    |
| M3 Decide mode | Hand, head-to-head rounds, result + gut check                          |
| M4 AI decks    | Create-deck screen, generation endpoint, streaming cards               |
| M5 Launch prep | Onboarding, paid pack, App Store assets, beta testers                  |

The backlog source lives in `roadmap/backlog.json`; `roadmap/bootstrap-github.sh` seeds labels, milestones, issues and the board from it.

## Weekly rhythm

1. Monday: move 3–5 tickets into **This cycle**.
2. Build; new ideas go to **Backlog** with the `idea` label.
3. Friday: ship a TestFlight build, however small.
