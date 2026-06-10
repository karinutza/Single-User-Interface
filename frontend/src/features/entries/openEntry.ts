import { trackEntryOpen } from '../entryUsageLogs/api';

/**
 * Open an entry's target.
 * - Web URLs (http/https): caller's <a target="_blank"> opens a new tab as normal.
 * - Custom URI schemes (e.g. payrollapp://): handed to the OS via the current window
 *   so the registered Windows app launches without leaving a blank about:blank tab.
 * Usage is logged either way (anonymous-friendly; errors are swallowed).
 */
export function openEntry(
  targetUrl: string,
  entryId: number,
  e?: { preventDefault: () => void },
): void {
  void trackEntryOpen(entryId).catch(() => {});

  let isWeb: boolean;
  try {
    const protocol = new URL(targetUrl, window.location.href).protocol;
    isWeb = protocol === 'http:' || protocol === 'https:';
  } catch {
    isWeb = false;
  }

  // Web link: let the anchor's target="_blank" proceed normally.
  if (isWeb) return;

  // Custom scheme: hand off to the OS without opening a blank tab.
  e?.preventDefault();
  window.location.href = targetUrl;
}
