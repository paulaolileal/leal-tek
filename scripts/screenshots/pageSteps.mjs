// Shared page-interaction helpers used by both capture.mjs (static
// screenshots) and video.mjs (scrolling videos) — kept in one place so the
// `steps` vocabulary documented in targets.mjs behaves identically for
// both capture modes.

// All the lab apps use shadcn/ui's Sonner for toasts (PWA "works offline"
// notices, save confirmations, etc.) — transient UI that has no business in
// a documentation screenshot/video. Hidden via CSS (not dismissed) so it
// doesn't matter whether a toast fires before or after this runs.
const HIDE_TOASTS_CSS = '[data-sonner-toaster] { display: none !important; }';

export async function hideToasts(page) {
  await page.addStyleTag({ content: HIDE_TOASTS_CSS }).catch(() => {});
}

export async function runStep(page, target, step) {
  if (step.goto) {
    await page.goto(target.baseUrl + step.goto, { waitUntil: 'networkidle' });
    await hideToasts(page);
  } else if (step.click) {
    await page.click(step.click);
  } else if (step.clickRole) {
    await page.getByRole(step.clickRole.role, { name: step.clickRole.name }).click();
  } else if (step.fill) {
    await page.fill(step.fill.selector, step.fill.text);
  } else if (step.press) {
    await page.press(step.press.selector, step.press.key);
  } else if (step.waitForSelector) {
    await page.waitForSelector(step.waitForSelector);
  } else if (step.waitForTimeout) {
    await page.waitForTimeout(step.waitForTimeout);
  } else {
    throw new Error(`Unknown step: ${JSON.stringify(step)}`);
  }
}
