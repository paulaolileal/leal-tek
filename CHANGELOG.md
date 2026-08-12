# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- Add Splitout lab (group expense splitting app) with a full documentation page, following the same detail-page pattern as Home Stock: hero, concept, features, screenshots, architecture, and tech stack, in both pt and en locales, using the app's real logo and screenshots. Includes a dedicated mobile screenshots section (phone-shaped thumbnails) alongside the desktop grid.

### Changed
- Turn the shared image lightbox into a carousel: screenshots inside the same gallery (`.screenshots-grid`, `.mobile-grid`, `.featured-screenshot-wrap`, or any `data-lightbox-group` wrapper) now navigate as a group via prev/next arrows, arrow-key shortcuts, a position counter, and touch swipe, instead of requiring the user to close and reopen the lightbox for every image.
