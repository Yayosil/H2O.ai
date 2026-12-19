import type {GameState} from './types';
import type {Topic} from './phone';
import type {Mood} from './expressions';
import {isSolis} from './phone';
import {callMood} from './expressions';
import {translator,type Language,type MessageKey} from './i18n';
import {missingFare,fareText} from './closeout';

type Line = [speaker:'hero'|'solis'|'lucas', mood:Mood, key:MessageKey];
const scripts:Partial<Record<Topic,Line[]>>={
  opinion:[['solis','worried','phone.opinion'],['hero','happy','phone.spin'],['solis','skeptical','phone.protocol'],['hero','happy','phone.spinEnd']],
  power:[['lucas','happy','phone.power'],['hero','happy','phone.powerEnd']],
  outCampaign:[['hero','happy','phone.outCampaign'],['solis','skeptical','phone.campaignReply'],['hero','shocked','phone.campaignEnd']],
  outTears:[['hero','worried','phone.outTears'],['solis','neutral','phone.tearsReply'],['hero','happy','phone.tearsEnd']],
  outGreenwash:[['hero','neutral','phone.outGreenwash'],['solis','skeptical','phone.greenReply'],['hero','happy','phone.greenEnd']],
  outSubsidy:[['hero','happy','phone.outSubsidy'],['solis','skeptical','phone.subsidyReply'],['hero','happy','phone.subsidyEnd']],
};
export function callLines(id:Topic,s:GameState):Line[]{
  if(id==='empty')return [
    ['lucas','shocked',s.course?.lastRain?'phone.lastRain':'phone.empty'],
    ['hero','happy','phone.emptyReply'],
    ['lucas','worried',missingFare(s)?'phone.short':'phone.funded']
  ];
  if(id==='escape')return [['lucas','worried',s.riverWaterPct<19.5?'story.late':'phone.escape'],
    ['hero','happy','story.order'],['lucas','shocked','story.stare']];
  return scripts[id]??[[isSolis(id)?'solis':'lucas',callMood(id,0),`phone.${id}`]];
}
export function closeLines(s:GameState,language:Language) {
  const t=translator(language);
  const amount=s.course?.sale?.amount??missingFare(s);
  const cost=fareText(amount,language);
  const lines:Line[]=[];
  if(s.course?.closing==='lucas') {
    lines.push(['hero','shocked','close.when']);
    if(amount)lines.push(['lucas','worried','close.missing'],['lucas','skeptical','close.extra'],
      ['hero','shocked','close.sell'],['lucas','shocked','close.river'],['hero','happy','close.view']);
    else lines.push(['lucas','happy','close.enough']);
  }else{
    if(amount)lines.push(['lucas','happy','close.paid'],['hero','happy','close.reassure']);
    lines.push(['lucas','worried','close.board'],['hero','happy','close.punch']);
  }
  return {lines:lines.map(([speaker,mood,key])=>({speaker,mood,text:t(key,{cost})})),cost};
}
