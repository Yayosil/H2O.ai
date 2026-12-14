/** Approved panel art is enabled by default; retain the classic comparison. */
const query = import.meta.env?.MODE!=='demo' && typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
export const approvedPanelArt = query?.get('paneles') !== 'clasico';
/** Unapproved audio, notification and cinematic refinements remain opt-in. */
export const interfacePilot = query?.get('paneles') === 'piloto';
