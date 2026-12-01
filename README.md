# Spark Deck

A card-based creativity app: draw prompt cards to spark ideas, keep the ones that click, then play them head-to-head to make a choice.

**Flow:** Spark → Hand → Decide → Pick + gut check

## Stack (planned)

- React Native + Expo (Expo Router), TypeScript
- `packages/shared`: Zod schemas shared by the app and the AI backend
- EAS Build / Submit for iOS (no Mac needed)
- Design in Claude Design

## Roadmap

Tracked on the **Spark Deck** GitHub Projects board.

| Milestone | Goal |
|---|---|
| M1 Foundation | Repo, app shell, navigation, design tokens, CI, first TestFlight build |
| M2 Core loop | Spark screen, swipe keep/discard, local persistence |
| M3 Decide mode | Hand, head-to-head rounds, result + gut check |
| M4 AI decks | Create-deck screen, generation endpoint, streaming cards |
| M5 Launch prep | Onboarding, paid pack, App Store assets, beta testers |

The backlog source lives in `roadmap/backlog.json`; `roadmap/bootstrap-github.sh` seeds labels, milestones, issues and the board from it.

## Weekly rhythm

1. Monday: move 3–5 tickets into **This cycle**.
2. Build; new ideas go to **Backlog** with the `idea` label.
3. Friday: ship a TestFlight build, however small.
