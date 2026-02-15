import { WidgetEntry } from "./types";

const MAX_WIDGETS = 8;

/**
 * Adds a widget to the stack. Deduplicates by id (replaces existing).
 * Evicts oldest when limit is reached.
 */
export function pushWidget(stack: WidgetEntry[], entry: WidgetEntry): WidgetEntry[] {
  // Remove existing widget with the same id (dedup)
  const filtered = stack.filter((w) => w.id !== entry.id);
  // Add the new entry at the end
  const updated = [...filtered, entry];
  // Evict oldest if over max
  if (updated.length > MAX_WIDGETS) {
    return updated.slice(updated.length - MAX_WIDGETS);
  }
  return updated;
}

/**
 * Removes a widget by id.
 */
export function removeWidget(stack: WidgetEntry[], id: string): WidgetEntry[] {
  return stack.filter((w) => w.id !== id);
}

/**
 * Generates a deterministic widget id from type and key data.
 */
export function generateWidgetId(type: string, key: string): string {
  return `${type}-${key.toLowerCase().replace(/\s+/g, "-")}`;
}

/**
 * Widget types that benefit from full-width (col-span-2) in multi-widget layouts.
 */
const WIDE_WIDGET_TYPES = new Set(["standings", "roster", "news", "league-info"]);

export function isWideWidget(type: string): boolean {
  return WIDE_WIDGET_TYPES.has(type);
}
