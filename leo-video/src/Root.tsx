import { Composition } from "remotion";
import { DUREE as DUREE_LEO, FPS, VideoLeo } from "./leo/Video";
import { DUREE as DUREE_NINA, VideoNina } from "./nina/Video";

// Vidéos verticales 9:16 (1080 × 1920) pour TikTok
export const RemotionRoot = () => (
  <>
    {/* Nina, la fille dont les cheveux changent de couleur selon ses émotions */}
    <Composition id="Nina" component={VideoNina} durationInFrames={DUREE_NINA} fps={FPS} width={1080} height={1920} defaultProps={{ musique: false }} />
    <Composition id="NinaAvecMusique" component={VideoNina} durationInFrames={DUREE_NINA} fps={FPS} width={1080} height={1920} defaultProps={{ musique: true }} />
    {/* Léo, le garçon dont la tête gonfle quand il ment */}
    <Composition id="Leo" component={VideoLeo} durationInFrames={DUREE_LEO} fps={FPS} width={1080} height={1920} defaultProps={{ musique: false }} />
    <Composition id="LeoAvecMusique" component={VideoLeo} durationInFrames={DUREE_LEO} fps={FPS} width={1080} height={1920} defaultProps={{ musique: true }} />
  </>
);
