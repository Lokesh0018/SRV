import type { ImgHTMLAttributes, Ref } from 'react';

type PictureProps = ImgHTMLAttributes<HTMLImageElement> & {
  /** AVIF candidates (same widths as srcSet); browsers without AVIF use the <img>'s WebP */
  avifSrcSet?: string;
  ref?: Ref<HTMLImageElement>;
};

/*
 * An <img> with an AVIF <source> in front of it. AVIF files are about a
 * fifth smaller than the WebPs at the same quality (scripts/encode-avif.mjs).
 * The <picture> is display: contents (index.css), so the <img> keeps its place
 * in flex/grid layouts and every existing style still applies to it.
 */
export default function Picture({ avifSrcSet, sizes, ref, ...img }: PictureProps) {
  if (!avifSrcSet) return <img ref={ref} sizes={sizes} {...img} />;
  return (
    <picture className="pic">
      <source type="image/avif" srcSet={avifSrcSet} sizes={sizes} />
      <img ref={ref} sizes={sizes} {...img} />
    </picture>
  );
}
