/* Oswald (titres) et Inter (interface), fichiers woff2 d'origine de Google Fonts hébergés dans public/fonts.
   Le navigateur de rendu de Remotion ne peut pas les télécharger dans cet environnement (certificat du proxy),
   d'où ce chargement local plutôt que @remotion/google-fonts. Liste des fichiers : public/fonts/faces.json. */
import { continueRender, delayRender, staticFile } from 'remotion';
import faces from '../public/fonts/faces.json';

type Face = { family: string; weight: string; file: string; range: string };

if (typeof document !== 'undefined') {
  const handle = delayRender('Chargement des polices');
  Promise.all(
    (faces as Face[]).map((f) => {
      const face = new FontFace(f.family, `url(${staticFile(`fonts/${f.file}`)}) format('woff2')`, {
        weight: f.weight, unicodeRange: f.range, display: 'block',
      });
      (document.fonts as unknown as { add: (x: FontFace) => void }).add(face);
      return face.load();
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
}
