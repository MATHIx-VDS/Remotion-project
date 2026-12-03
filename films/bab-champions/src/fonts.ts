/* Polices Google Fonts, hébergées dans public/fonts (fichiers woff2 d'origine de Google Fonts).
   Le navigateur de rendu de Remotion ne passe pas par le magasin de certificats de cette machine :
   @remotion/google-fonts ne peut pas télécharger les fichiers au rendu, d'où ce chargement local.
   Titres : Big Shoulders Black 900 (ex-« Big Shoulders Display »). Textes : Inter Tight Medium 500. */
import { continueRender, delayRender, staticFile } from 'remotion';

const LATIN = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const LATIN_EXT = 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF';

const FACES = [
  ['Big Shoulders', '900', 'BigShoulders-latin.woff2', LATIN],
  ['Big Shoulders', '900', 'BigShoulders-latin-ext.woff2', LATIN_EXT],
  ['Inter Tight', '500', 'InterTight-latin.woff2', LATIN],
  ['Inter Tight', '500', 'InterTight-latin-ext.woff2', LATIN_EXT],
] as const;

if (typeof document !== 'undefined') {
  const handle = delayRender('Chargement des polices');
  Promise.all(
    FACES.map(([family, weight, file, range]) => {
      const face = new FontFace(family, `url(${staticFile(`fonts/${file}`)}) format('woff2')`, { weight, unicodeRange: range, display: 'block' });
      (document.fonts as unknown as { add: (f: FontFace) => void }).add(face);
      return face.load();
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
}
