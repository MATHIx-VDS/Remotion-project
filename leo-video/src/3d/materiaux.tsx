/** Matériau « plastique de jouet » : couleurs vives, léger brillant.
 *  `lumiere` ajoute un peu d'auto-éclairage (utile pour la peau, qui sinon paraît terne). */
export const Plastique = ({ color, rugosite = 0.38, lumiere = 0 }: { color: string; rugosite?: number; lumiere?: number }) => (
  <meshStandardMaterial color={color} roughness={rugosite} metalness={0.02} emissive={color} emissiveIntensity={lumiere} />
);
