import React, { type RefObject } from 'react';
import { prefersLightData } from '../../../lib/network';
import heroWebm1920 from '../../../assets/video/hero-1920.webm';
import heroWebm1280 from '../../../assets/video/hero-1280.webm';

interface HeroVideoProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  /** attach the video sources; until then only the poster shows */
  load: boolean;
}

// The hero is encoded for quality (see README): full 1080p on larger screens,
// 720p on phones, WebM (VP9) only. Its colour grade is baked into the
// encode and the posters, so the browser draws the frames as they are. A browser that can't play WebM (Safari
// before macOS Big Sur / iOS 17.4) keeps showing the poster, which is the
// video's first frame.
// The posters live in public/ so index.html can preload them before the
// bundle arrives; they are the video's first frame, so the swap is seamless.
const MOBILE = '(max-width: 800px)';
const isMobile = typeof window !== 'undefined' && window.matchMedia(MOBILE).matches;
const poster = isMobile ? '/media/hero-poster-1280.webp' : '/media/hero-poster-1920.webp';
// On Data Saver, 2G/3G or a reduced-data preference only the poster is shown.
const lightData = typeof window !== 'undefined' && prefersLightData();

/**
 * Full-bleed construction time-lapse. Decorative (the story is repeated in
 * the chapter bar), so it is hidden from assistive tech and never focusable.
 */
const HeroVideo: React.FC<HeroVideoProps> = ({ videoRef, load }) => (
  <div className="srv-video-wrap" aria-hidden="true">
    <video
      ref={videoRef}
      className="srv-video"
      poster={poster}
      autoPlay={load && !lightData}
      muted
      loop
      playsInline
      preload="metadata"
      disablePictureInPicture
      disableRemotePlayback
      tabIndex={-1}
    >
      {load && !lightData && (
        <>
          <source src={heroWebm1280} type="video/webm" media={MOBILE} />
          <source src={heroWebm1920} type="video/webm" />
        </>
      )}
    </video>
  </div>
);

export default HeroVideo;
