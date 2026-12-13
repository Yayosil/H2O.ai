import type {GameState} from './types';

export const price = 1999;
export const tracks = [
  'Afternoon_Slump', 'Beneath_The_Cooling_Vents', 'Beyond_the_Velvet_Sky',
  'Everything_Was_Cooler_Yesterday', 'Slow_Afternoon_Routine',
  'The_Sunday_Ledger', 'Water_Under_The_Floor',
];
export type Onda = {equipped:boolean; index:number; paused:boolean};
export type Action = 'buy'|'equip'|'pause'|'play'|'next'|'prev';

export function restoreOnda(value?:Onda):Onda|undefined {
  if(typeof value?.equipped !== 'boolean')return undefined;
  const index=Number.isInteger(value.index)&&tracks[value.index]?value.index:0;
  return {equipped:value.equipped,index,paused:value.paused===true};
}

export function changeOnda(state:GameState, action:Action):GameState {
  const player=state.onda;
  if(action==='buy'){
    if(player||!(state.money>=price))return state;
    return {...state,money:state.money-price,onda:{equipped:false,index:0,paused:false}};
  }
  if(!player)return state;
  if(action==='equip')return {...state,onda:{...player,equipped:!player.equipped,paused:false}};
  if(!player.equipped)return state;
  if(action==='play'||action==='pause')return {...state,onda:{...player,paused:action==='pause'}};
  const index=(player.index+tracks.length+(action==='next'?1:-1))%tracks.length;
  return {...state,onda:{...player,index}};
}
