/** A 'YYYY-MM' month as it reads on the page, e.g. '2024-01' → 'Jan 2024'. */
export const formatMonth = (value: string) =>
  new Date(`${value}-01T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

/** Fills `{key}` placeholders in a template. Unknown placeholders are left as they are. */
export const fillTemplate = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
