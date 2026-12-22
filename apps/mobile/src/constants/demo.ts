/** True in the portfolio web demo build (`pnpm demo:build`). */
export const IS_DEMO = process.env.EXPO_PUBLIC_DEMO === '1';

/** The demo deals ready-made decks unless the build points at a live endpoint. */
export const USES_SAMPLE_DECKS = IS_DEMO && !process.env.EXPO_PUBLIC_DECK_API_URL;

export const REPO_URL = 'https://github.com/Arayik19/spark-deck';
