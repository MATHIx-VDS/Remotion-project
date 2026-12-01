import { Composition } from "remotion";
import { DUREE, FPS, VideoLeo } from "./Video";

// Vidéo verticale 9:16 (1080 × 1920) pour TikTok
export const RemotionRoot = () => (
  <Composition id="Leo" component={VideoLeo} durationInFrames={DUREE} fps={FPS} width={1080} height={1920} />
);
