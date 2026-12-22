/** "22 Dec", with the year only when it isn't this one. */
export const formatDay = (iso: string) => {
  const date = new Date(iso);
  const isThisYear = date.getFullYear() === new Date().getFullYear();

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: isThisYear ? undefined : 'numeric',
  });
};
