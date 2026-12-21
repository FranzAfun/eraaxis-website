const accraDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Accra",
  month: "numeric",
  day: "numeric",
});

export function resolveSeason({ setting, now = new Date(), override } = {}) {
  if (override === "off" || override === "christmas") {
    return override === "christmas" ? "christmas" : null;
  }
  if (setting === "off" || setting === "christmas") {
    return setting === "christmas" ? "christmas" : null;
  }

  const parts = accraDate.formatToParts(new Date(now));
  const month = Number(parts.find((part) => part.type === "month").value);
  const day = Number(parts.find((part) => part.type === "day").value);
  return month === 12 || (month === 1 && day <= 2) ? "christmas" : null;
}
