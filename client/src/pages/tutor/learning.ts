export type Review = {topic:string; front:string; back:string; due:number; level:number};
export type Score = {topic:string; percent:number; at:number; kind:'Interview'|'Quiz'; detail:string};
export function review(card:Review, remembered:boolean, now:number):Review {
  const level = remembered ? Math.min(5,card.level+1) : 0;
  return {...card,level,due:now+[10,1440,4320,10080,20160,43200][level]*60000};
}
export function weakTopics(scores:Score[]) {
  const totals = new Map<string,number[]>();
  for(const {topic,percent} of scores) {
    const key = topic.trim().toLowerCase();
    const values = totals.get(key) || [];
    if(values.length < 5) values.push(percent);
    totals.set(key,values);
  }
  return [...totals].map(([topic,values])=>({topic,average:Math.round(values.reduce((a,b)=>a+b,0)/values.length)}))
    .filter(item=>item.average<70).sort((a,b)=>a.average-b.average);
}
