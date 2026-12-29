import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it } from "vitest";
import { FamousRelatives, type FamousRelativesCatalog } from "./components/atlas/FamousRelatives";

const empty: FamousRelativesCatalog={referenceRootId:"",referenceName:"",asOf:"",matches:[]};
const filled: FamousRelativesCatalog={referenceRootId:"root",referenceName:"Persona de prueba",asOf:"29/12/2026",matches:Array.from({length:7},(_,i)=>({name:"Personaje "+i,role:"Histórico",category:"Historia",relation:"Primo lejano"}))};

function render(catalog:FamousRelativesCatalog,rootId="root"){
 const host=document.createElement("div"); document.body.appendChild(host); const root=createRoot(host);
 act(()=>root.render(<FamousRelatives catalog={catalog} rootId={rootId}/>));
 return {host,cleanup:()=>{act(()=>root.unmount());host.remove();}};
}
describe("Parientes famosos",()=>{
 it("no muestra sección sin coincidencias",()=>{const {host,cleanup}=render(empty);try{expect(host.textContent).toBe("");}finally{cleanup();}});
 it("no atribuye relaciones a otra raíz",()=>{const {host,cleanup}=render(filled,"otra");try{expect(host.textContent).toBe("");}finally{cleanup();}});
 it("muestra la fuente, detalles y expansión de las coincidencias",()=>{const {host,cleanup}=render(filled);try{
  expect(host.textContent).toContain("Parientes famosos");
  expect(host.querySelectorAll("li")).toHaveLength(6);
  expect(host.querySelector("summary")?.textContent).toBe("Ver parentesco");
  expect(host.textContent).toContain("no constituyen prueba documental");
  const button=host.querySelector("button"); expect(button?.textContent).toContain("Ver todos");
  act(()=>button?.click()); expect(host.querySelectorAll("li")).toHaveLength(7);
 }finally{cleanup();}});
 it("no duplica personajes",()=>{const {host,cleanup}=render({...filled,matches:[filled.matches[0]!,filled.matches[0]!]});try{expect(host.querySelectorAll("li")).toHaveLength(1);}finally{cleanup();}});
 it("muestra el retrato ampliable y el credito enlazado",()=>{const photo={src:"portraits/test.jpg",credit:"Autor de prueba",sourceUrl:"https://commons.wikimedia.org/wiki/File:Test.jpg",license:"CC BY 2.0",licenseUrl:"https://creativecommons.org/licenses/by/2.0"}; const {host,cleanup}=render({...filled,matches:[{...filled.matches[0]!,portrait:photo}]});try{expect(host.querySelector('button[aria-label="Ampliar retrato: Personaje 0"]')).toBeTruthy();expect(host.querySelector('a[href="https://commons.wikimedia.org/wiki/File:Test.jpg"]')).toBeTruthy();expect(host.querySelector('a[href="https://creativecommons.org/licenses/by/2.0"]')).toBeTruthy();}finally{cleanup();}});
});
