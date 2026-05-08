export function parseMaybeDate(value?: string | null) {
  if (!value) {
    return null;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed;
}

export function formatDateTime(value?: string | null, fallback = "Not set") {
  const parsed = parseMaybeDate(value);
  if (!parsed) {
    return fallback;
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(parsed);
}

export function formatDate(value?: string | null, fallback = "Not scheduled") {
  const parsed = parseMaybeDate(value);
  if (!parsed) {
    return fallback;
  }

  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric"
  }).format(parsed);
}

export function isOverdue(value?: string | null) {
  const parsed = parseMaybeDate(value);
  if (!parsed) {
    return false;
  }

  return parsed.getTime() < Date.now();
}

export function relativeWindow(value?: string | null) {
  const parsed = parseMaybeDate(value);
  if (!parsed) {
    return "No time set";
  }

  const diffMs = parsed.getTime() - Date.now();
  const diffMinutes = Math.round(diffMs / 60000);
  const diffHours = Math.round(diffMinutes / 60);
  const diffDays = Math.round(diffHours / 24);

  if (Math.abs(diffMinutes) < 60) {
    return diffMinutes >= 0 ? `in ${diffMinutes} min` : `${Math.abs(diffMinutes)} min ago`;
  }

  if (Math.abs(diffHours) < 36) {
    return diffHours >= 0 ? `in ${diffHours} hr` : `${Math.abs(diffHours)} hr ago`;
  }

  return diffDays >= 0 ? `in ${diffDays} days` : `${Math.abs(diffDays)} days ago`;
}
