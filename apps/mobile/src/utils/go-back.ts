import {router} from 'expo-router';

/**
 * Back for screen headers. A screen opened by its address, or refreshed in
 * the browser, has nothing under it on the stack, so it goes Home instead.
 */
export const goBack = () => {
  if (router.canGoBack()) router.back();
  else router.replace('/');
};
