// Shared viewport presets, matching the desktop/mobile crop used by the
// screenshot grids in src/components/pages/*Content.astro (object-fit: cover,
// object-position: top center — so exact pixel size matters less than
// aspect ratio; these just need to be wide enough to look native).
export const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 }, // iPhone 12/13/14 logical size
};
