import type {Course} from './entry';
import type {Language} from './i18n';
export const visitors=['carmen','rosa','bruno','mateo','sofia','carmen','bruno','rosa','sofia','mateo'] as const;
export function visitProgress(c:Course,previous:number,pct:number){
 const crossed=(v:number)=>Math.max(0,Math.min(10,Math.floor((100-v+1e-8)/10)));
 const seen=c.visited??crossed(previous);
 const due=Math.max(c.due??seen,crossed(pct));
 return seen===c.visited&&due===c.due?c:{...c,visited:seen,due};
}
const exchanges={
 es:[
 ['¿Cómo va el negocio, muchacho? ¿Ya te sientes en casa?','¡Como en casa! Hasta dejo el grifo abierto sin mirar la factura.'],
 ['¿Te guardo un pan para cuando acabes?','Dos, por favor. Estoy trabajando en un futuro sin remojar.'],
 ['¿Te hace falta una mano con esas máquinas?','Gracias, Bruno. Por ahora solo necesitan que les siga la corriente.'],
 ['¿Qué tal la cosecha de este año?','Estupenda. Planté un servidor y ya me están saliendo nubes.'],
 ['¿Va todo bien? Veo que has hecho muchos viajes al río.','El médico me recomendó diez mil pasos. No especificó con qué peso.'],
 ['¿Ya te aprendiste el camino al río?','Sí, aunque cada día me lo ponen un poquito más lejos.'],
 ['¿Por qué soplan tanto esos muchachos? ¿Es tu cumpleaños?','Todavía no, pero llevo meses pidiendo el mismo deseo.'],
 ['¿Quieres un poco de agua para el camino?','No, gracias, Rosa. Ya me he llevado bastante.'],
 ['¿Todo listo para las vacaciones?','Casi. Solo me falta dejar todo bien seco antes de salir.'],
 ['¿Y ahora qué vas a sembrar en el cauce?','Una duda, Mateo. ¿Seguro que aquí había un río?']
 ],
 en:[
 ['How’s business? Feeling at home yet?','Absolutely. I even leave the tap running without checking the bill.'],
 ['Shall I save you a loaf for later?','Two, please. I’m working towards a future without dipping.'],
 ['Need a hand with those machines?','Thanks, Bruno. For now I just go with the flow.'],
 ['How’s this year’s harvest?','Fantastic. I planted a server and it’s already growing clouds.'],
 ['All good? That’s a lot of trips to the river.','Doctor’s orders. Ten thousand steps. Nobody mentioned the weight.'],
 ['Have you learnt the way to the river?','Yes, but they keep moving it a little farther away.'],
 ['Why is everyone blowing so hard? Is it your birthday?','Not yet, but I’ve been making the same wish for months.'],
 ['Want some water for the road?','No thanks, Rosa. I’ve already taken plenty.'],
 ['Ready for your holiday?','Almost. Just drying everything out before I leave.'],
 ['So what are you planting in the riverbed?','A seed of doubt, Mateo. Are you sure there was a river here?']
 ]};
export const exchange=(language:Language,index:number)=>exchanges[language][index];
const remarks:Record<string,[string,string]>={
 boots:['¡Más rápido! Qué suerte que el río no lleva zapatos.','Faster! Lucky the river has no shoes.'],
 gloves:['Guantes nuevos. Mis manos quedan limpias. Técnicamente.','New gloves. My hands are clean. Technically.'],
 aura:['Mi influencia crece. Ahora hasta el agua viene a mí.','My influence grows. Even water comes to me now.'],
 fastnav:['Un GPS. Por fin sabré exactamente dónde me equivoqué.','GPS. Now I’ll know exactly where I went wrong.'],
 harvest2:['Un balde. Acabo de reinventar el transporte marítimo.','A bucket. I just reinvented shipping.'],
 harvest3:['Dos baldes. Ya soy una multinacional.','Two buckets. I’m a multinational now.'],
 harvest4:['Una rueda y dos brazos. Automatización casi total.','One wheel, two arms. Almost fully automated.'],
 harvest5:['Carretilla reforzada. ¿Y mi espalda para cuándo?','Reinforced wheelbarrow. When do I get a reinforced back?'],
 pickaxe:['Las piedras han dejado de ser un argumento.','Rocks are no longer a valid argument.'],
 axe:['Menos árboles, más espacio para la nube.','Fewer trees, more room for the cloud.'],
 scythe:['Machete mejorado. La maleza acaba de perder la negociación.','Upgraded machete. The weeds just lost the negotiation.'],
 onda:['Ahora sí. La naturaleza tiene botón de pausa.','Finally. Nature has a pause button.']
};
export function remark(lang:Language,id:string,level:number){
 const line=remarks[id==='harvest'?id+level:id]?.[lang==='es'?0:1];
 return line&&level>1&&id!=='harvest'?(lang==='es'?'Nv. ':'Lv. ')+level+' · '+line:line;
}
