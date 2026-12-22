import type {ExpoConfig, ConfigContext} from 'expo/config';

// app.json holds the config. This only changes it for the portfolio web demo
// (`pnpm demo:build`): one static page that runs under a sub-path, because
// GitHub Pages serves the repo at /spark-deck and can't run a server.
const appConfig = ({config}: ConfigContext): ExpoConfig => {
  const base = config as ExpoConfig;

  if (process.env.EXPO_PUBLIC_DEMO !== '1') return base;

  return {
    ...base,
    web: {...base.web, output: 'single'},
    experiments: {...base.experiments, baseUrl: process.env.DEMO_BASE_URL ?? '/spark-deck'},
  };
};

export default appConfig;
