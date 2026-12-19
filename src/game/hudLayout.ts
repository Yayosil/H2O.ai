// Shared scale for DOM panels, the raster minimap and its occupied corner.
// Do not scale the playfield, pointer coordinates, modal windows or dialogue.
export const HUD_SCALE=.8;
export const MAP_W=92, MAP_H=54;

export function visibleDock(rect:DOMRect|undefined){
  return rect&&rect.width>0&&rect.height>0?rect:undefined;
}
