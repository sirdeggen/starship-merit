// Earth, Moon and Sun. Top-down view, angles in degrees counter-clockwise, the Sun is at angle 0.
// phi = where the pin's zenith points (0 noon, 90 sunset, 180 midnight, 270 sunrise). mu = where the Moon is (0 new, 90 first quarter, 180 full, 270 last quarter).
export const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
export const dist = (a, b) => Math.abs(wrap(a - b));
export const illum = (mu) => (1 - Math.cos((mu * Math.PI) / 180)) / 2;
/** Which side of the Moon the Sun lights, as we see it facing south: 'right' while waxing (mu 0..180), 'left' waning. */
export const litSide = (mu) => (Math.sin((mu * Math.PI) / 180) >= 0 ? 'right' : 'left');
/** Altitude in degrees above the horizon of something at angle theta, seen from a pin whose zenith is phi (equator, equinox model). */
export const altitude = (theta, phi) => 90 - dist(theta, phi);
/** 'east' (left, still to climb) or 'west' (right, already passed). */
export const side = (theta, phi) => (wrap(theta - phi) >= 0 ? 'east' : 'west');
export const clockHour = (phi) => ((12 + phi / 15) % 24); // noon 12:00, sunset 18:00, midnight 0:00, sunrise 6:00
export function skyPicture(phi, mu) {
  const sunAlt = altitude(0, phi); const moonAlt = altitude(mu, phi);
  return { sunAlt, sunSide: side(0, phi), moonAlt, moonSide: side(mu, phi), illum: illum(mu), lit: litSide(mu) };
}
