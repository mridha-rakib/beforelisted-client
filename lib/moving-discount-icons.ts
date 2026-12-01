export function categoryDefaultIcon(title: string): "truck" | "wifi" | "tag" {
  const normalized = title.trim().toLowerCase();
  if (normalized === "moving companies") return "truck";
  if (normalized === "internet & tv") return "wifi";
  return "tag";
}

export function safeCategoryIconUrl(value?: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}
