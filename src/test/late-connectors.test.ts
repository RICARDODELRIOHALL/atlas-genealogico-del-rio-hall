import { expect, it } from "vitest";
import { seedDataset } from "@/lib/genealogy/store";
import { merge } from "@/lib/genealogy/importer";
import { derive, lancasterHypothesis } from "@/lib/genealogy/derive";
import { computeLayout } from "@/lib/genealogy/layout";
import type { Dataset } from "@/lib/genealogy/types";
import branch from "@/data/familysearch-branch-lhwp-97z2.json";

it("separates late family rails, keeps endpoints and avoids card interiors",async()=>{
  const ds=merge(await seedDataset(),branch as Dataset,"test","branch.json").ds;
  // Match startup's archival of the obsolete Brotherton attribution.
  ds.links=ds.links.filter(l=>l.child!=="FS:LTKH-4FN"||!["FS:LYWX-CBR","FS:9CQX-DXX"].includes(l.parent));
  const d=derive(ds);
  const layout=computeLayout(d,ds.meta.root,lancasterHypothesis(d,ds.meta.appliedUpdates));
  const cards=new Map(layout.apps.map(a=>[a.key,a]));
  const rails=new Map<number,Set<number>>();
  let gaps=0, connectors=0, longLinks=0;
  for(const family of layout.unions){
    const source=cards.get(family.childKeys[0]!)!;
    if(source.gen<23) continue;
    const used=rails.get(source.gen)??new Set();
    expect(used.has(family.x)).toBe(false);
    used.add(family.x);rails.set(source.gen,used);
    for(const [key,isChild] of [...family.childKeys.map(k=>[k,true] as const),...family.parentKeys.map(k=>[k,false] as const)]){
      const w=layout.latePaths["e"+family.key+"-"+key]!;
      expect(w).toBeDefined();
      const card=cards.get(key)!;
      const end={x:card.x+(isChild?card.width:0),y:card.y};
      const joint={x:family.x,y:family.y};
      expect(w.points[0]).toEqual(isChild?end:joint);
      expect(w.points.at(-1)).toEqual(isChild?joint:end);
      for(let i=1;i<w.points.length;i++){
        const a=w.points[i-1]!,b=w.points[i]!;
        expect(a.x===b.x||a.y===b.y).toBe(true);
        for(const candidate of layout.apps.filter(x=>x.gen>=23)){
          const left=candidate.x,right=left+candidate.width,top=candidate.y-candidate.height/2,bottom=candidate.y+candidate.height/2;
          const covers=a.y===b.y ? a.y>top&&a.y<bottom&&Math.max(a.x,b.x)>left+0.1&&Math.min(a.x,b.x)<right-0.1 :
            a.x>left&&a.x<right&&Math.max(a.y,b.y)>top+0.1&&Math.min(a.y,b.y)<bottom-0.1;
          expect(covers, family.key+" intersects "+candidate.personId).toBe(false);
        }
      }
      if(!isChild&&card.gen>source.gen+1){expect(w.points.length).toBeGreaterThan(3);longLinks++;}
      gaps+=w.gaps;connectors++;
    }
  }
  expect(connectors).toBeGreaterThan(25);
  expect(longLinks).toBeGreaterThan(0);
  expect(gaps).toBeGreaterThan(0);
});
