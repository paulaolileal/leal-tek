// Maps the public-style paths used by data and translations ('/images/x.png')
// to the files under src/assets/images, so Astro can optimize them.
import type { ImageMetadata } from 'astro';

const images = import.meta.glob<ImageMetadata>('../assets/images/**/*.{png,jpg,jpeg}', {
  eager: true,
  import: 'default',
});

const videos = import.meta.glob<string>('../assets/images/**/*.mp4', {
  eager: true,
  import: 'default',
  query: '?url',
});

const toAssetKey = (path: string) => `../assets${path}`;

export interface VideoAsset {
  url: string;
  poster: ImageMetadata;
}

export const isVideoPath = (path: string) => path.endsWith('.mp4');

export function resolveImage(path: string): ImageMetadata {
  const image = images[toAssetKey(path)];
  if (!image) throw new Error(`Image not found in src/assets: ${path}`);
  return image;
}

/** A video always ships with a `<name>-poster.jpg` next to it. */
export function resolveVideo(path: string): VideoAsset {
  const url = videos[toAssetKey(path)];
  if (!url) throw new Error(`Video not found in src/assets: ${path}`);
  return { url, poster: resolveImage(path.replace(/\.mp4$/, '-poster.jpg')) };
}
