// Configuration du rendu Remotion
import { Config } from "@remotion/cli/config";

// WebGL logiciel (« swangle ») : fonctionne sur n'importe quel serveur ou Codespace,
// même sans carte graphique. Plus lent qu'un GPU, mais fiable.
Config.setChromiumOpenGlRenderer("swangle");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setCrf(19);
