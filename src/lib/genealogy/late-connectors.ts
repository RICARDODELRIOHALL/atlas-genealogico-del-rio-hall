import type { Appearance, LayoutResult } from "./layout";
type Point = { x: number; y: number };
type Wire = { id: string; family: string; points: Point[] };
const mid = (a:number,b:number)=>(a+b)/2;
const inside = (x:number,a:number,b:number,pad=0)=>x>Math.min(a,b)+pad && x<Math.max(a,b)-pad;
const port = (a:Appearance,right=false):Point=>({x:a.x+(right?a.width:0),y:a.y});

/** Give each late family its own rail. Route skip-generation lines around intermediate cards. */
export function routeLateFamilies(cards: Appearance[], unions: LayoutResult["unions"]) {
  const byKey=new Map(cards.map(a=>[a.key,a]));
  const late=unions.filter(u=>u.childKeys.some(k=>(byKey.get(k)?.gen ?? 0)>=23));
  const members=(u:LayoutResult["unions"][number])=>({
    children:u.childKeys.map(k=>byKey.get(k)!),parents:u.parentKeys.map(k=>byKey.get(k)!),
  });
  const requests=new Map<number,{key:string;y:number;incoming:boolean}[]>();
  const request=(g:number,key:string,y:number,incoming:boolean)=>{
    const list=requests.get(g)??[]; list.push({key,y,incoming});requests.set(g,list);
  };
  for(const u of late){
    const {children,parents}=members(u),gen=children[0]!.gen;
    const ys=children.map(a=>a.y).sort((a,b)=>a-b);
    u.y=ys[Math.floor(ys.length/2)]!;
    request(gen,u.key,u.y,false);
    for(const pg of new Set(parents.map(a=>a.gen).filter(g=>g>gen+1))){
      const py=parents.filter(p=>p.gen===pg).map(p=>p.y);
      request(pg-1,u.key+":"+pg,mid(Math.min(...py),Math.max(...py)),true);
    }
  }
  const lanes=new Map<string,number>();
  for(const [g,entries] of requests){
    const a=cards.filter(c=>c.gen===g), b=cards.filter(c=>c.gen===g+1);
    const left=a.length?Math.max(...a.map(c=>c.x+c.width)):Math.min(...b.map(c=>c.x))-500;
    const right=b.length?Math.min(...b.map(c=>c.x)):left+500;
    entries.sort((a,b)=>Number(a.incoming)-Number(b.incoming)||a.y-b.y||a.key.localeCompare(b.key));
    entries.forEach((v,i)=>lanes.set(v.key,left+(right-left)*(i+1)/(entries.length+1)));
  }
  const wires:Wire[]=[];
  const occupied=cards.map(a=>a.y);
  const outerY=Math.min(0,...cards.filter(a=>a.gen>=24).map(a=>a.y-a.height/2));
  for(const u of late){
    const {children,parents}=members(u),gen=children[0]!.gen,rail=lanes.get(u.key);
    if(rail===undefined||parents.some(p=>p.gen<=gen)) continue;
    u.x=rail;
    const junction={x:rail,y:u.y};
    const express=new Map<number,Point>();
    const add=(key:string,points:Point[])=>wires.push({id:"e"+u.key+"-"+key,family:u.key,
      points:points.filter((p,i)=>!i||p.x!==points[i-1]!.x||p.y!==points[i-1]!.y)});
    for(const child of children)add(child.key,[port(child,true),{x:rail,y:child.y},junction]);
    for(const parent of parents){
      if(parent.gen===gen+1){add(parent.key,[junction,{x:rail,y:parent.y},port(parent)]);continue;}
      let bypass=express.get(parent.gen);
      if(!bypass){
        const blockers=cards.filter(a=>a.gen>gen&&a.gen<parent.gen),avg=mid(u.y,parent.y);
        const candidates=[avg,...blockers.flatMap(a=>[a.y-a.height/2-28,a.y+a.height/2+28])];
        const free=(y:number)=>blockers.every(a=>Math.abs(a.y-y)>=a.height/2+20)&&occupied.every(o=>Math.abs(o-y)>=16);
        let y=candidates.filter(free).sort((a,b)=>Math.abs(a-avg)-Math.abs(b-avg))[0];
        if(y===undefined){y=outerY-60;while(!free(y))y-=32;}
        occupied.push(y);bypass={x:lanes.get(u.key+":"+parent.gen)!,y};express.set(parent.gen,bypass);
      }
      add(parent.key,[junction,{x:rail,y:bypass.y},bypass,{x:bypass.x,y:parent.y},port(parent)]);
    }
  }
  const vertical=wires.flatMap(w=>w.points.slice(1).flatMap((b,i)=>{
    const a=w.points[i]!;return a.x===b.x?[{family:w.family,x:a.x,y1:a.y,y2:b.y}]:[];
  }));
  const result:Record<string,{path:string;gaps:number;points:Point[]}>={};
  for(const w of wires){
    const start=w.points[0]!;
    let path="M "+start.x+" "+start.y,gaps=0;
    for(let i=1;i<w.points.length;i++){
      const a=w.points[i-1]!,b=w.points[i]!;
      if(a.y===b.y){
        const direction=Math.sign(b.x-a.x);
        const crossings=[...new Set(vertical.filter(v=>v.family!==w.family&&inside(v.x,a.x,b.x,9)&&
          inside(a.y,v.y1,v.y2,-0.1)).map(v=>v.x))].sort((x,y)=>(x-y)*direction);
        const windows: {first:number;last:number}[]=[];
        for(const x of crossings){
          const latest=windows[windows.length-1];
          if(latest&&Math.abs(x-latest.last)<16) latest.last=x;
          else windows.push({first:x,last:x});
        }
        for(const gap of windows){
          path+=" L "+(gap.first-direction*7)+" "+a.y+" M "+(gap.last+direction*7)+" "+a.y;gaps++;
        }
      }
      path+=" L "+b.x+" "+b.y;
    }
    result[w.id]={path,gaps,points:w.points};
  }
  return result;
}
