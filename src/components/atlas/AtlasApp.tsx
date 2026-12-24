// @ts-nocheck -- strict indexed-access checks relaxed for genealogy graph code
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ReactFlow, ReactFlowProvider, MiniMap, Background, BackgroundVariant, useReactFlow, type Node, type Edge, type Viewport } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { derive, ancestorsOf, descendantsOf, findPath, lancasterHypothesis } from "@/lib/genealogy/derive";
import { computeLayout, CARD_H, CARD_W } from "@/lib/genealogy/layout";
import { loadDataset, prepareBundledUpdate, saveDataset, saveDatasetWithBackup, seedDataset } from "@/lib/genealogy/store";
import { merge as mergeDataset } from "@/lib/genealogy/importer";
import type { Dataset } from "@/lib/genealogy/types";
import { APP_CONFIG } from "@/lib/app-config";
import { nodeTypes, BRANCH_LABEL_W, BRANCH_LABEL_H, GEN_LABEL_H, type PersonNodeData } from "./nodes";
import { PersonPanel } from "./PersonPanel";
import { atlasEdgeTypes } from "./LateConnector";
import { Toolbar } from "./Toolbar";
import { DirectAncestors } from "./DirectAncestors";
import { RootGraphSign } from "./RootGraphSign";
import { motherChildren } from "@/lib/genealogy/mother-children";
import { principalSiblingIds } from "@/lib/genealogy/direct-ancestors";

const INITIAL_GENERATIONS = 5;
// These existing siblings were designated as the three principals of this atlas.
const DEL_RIO_HALL_PRINCIPAL_GROUP = ["I1", "I3963", "I3964"];
const PALETTE = ["var(--branch-1)", "var(--branch-2)", "var(--branch-3)", "var(--branch-4)"];
type Mode = { kind: "none" } | { kind: "anc" | "desc" | "root" | "path"; ids: string[]; label: string };

export default function AtlasApp() {
  const [ds, setDs] = useState<Dataset | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    (async () => {
      try {
        const module = await import("@/data/familysearch-branch-lhwp-97z2.json");
        const branch = structuredClone((module.default ?? module) as unknown as Dataset);
        const base = await seedDataset();
        const bundled = mergeDataset(base, branch, "familysearch-branch-lhwp-97z2", "FamilySearch · LHWP-6YX a 97Z2-2CB").ds;
        const archivePriorParentage = (dataset: Dataset) => {
          const childId = "FS:LTKH-4FN";
          const outdatedParentIds = new Set(["FS:LYWX-CBR", "FS:9CQX-DXX"]);
          const priorLinks = dataset.links.filter((link) => link.child === childId && outdatedParentIds.has(link.parent));
          if (!priorLinks.length) return false;
          const person = dataset.persons.find((candidate) => candidate.id === childId);
          if (!person) return false;
          dataset.links = dataset.links.filter((link) => !priorLinks.includes(link));
          for (const link of priorLinks) {
            const record = {
              type: "previously-published-parent-link",
              status: "preserved-as-provenance-not-active",
              reason: "La vista de parentesco consultada el 2026-11-25 muestra a Margaret of Brotherton como hija de Thomas of Brotherton y Alice de Hayles.",
              originalLink: structuredClone(link),
            };
            if (!person.originals.some((original) => JSON.stringify(original.record) === JSON.stringify(record))) {
              person.originals.push({ source: link.sources[0] ?? "familysearch-parentage-history", record });
            }
          }
          return true;
        };
        let d = await loadDataset();
        if (!d) {
          d = bundled;
          archivePriorParentage(d);
          await saveDataset(d);
        } else {
          const update = prepareBundledUpdate(d, bundled);
          d = update.dataset;
          const archived = archivePriorParentage(d);
          if (update.backupKey) await saveDatasetWithBackup(d, update.backupKey);
          else if (archived) await saveDatasetWithBackup(d, "backup:parentage-claim-before-familysearch-2026-11-25");
        }
        setDs(d);
      } catch (e) { setErr(String(e)); }
    })();
  }, []);
  if (err) return <div className="grid h-screen place-items-center text-destructive">No se pudieron cargar los datos: {err}</div>;
  if (!ds) return <div className="grid h-screen place-items-center font-serif text-2xl text-gold">Desplegando el atlas…</div>;
  return <ReactFlowProvider><Atlas ds={ds} setDs={async (n) => { await saveDataset(n); setDs(n); }} /></ReactFlowProvider>;
}

function Atlas({ ds, setDs }: { ds: Dataset; setDs: (d: Dataset) => Promise<void> }) {
  const rf = useReactFlow();
  const d = useMemo(() => derive(ds), [ds]);
  const hypothesis = useMemo(() => lancasterHypothesis(d, ds.meta.appliedUpdates), [d, ds.meta.appliedUpdates]);
  const [expanded, setExpanded] = useState(false);
  const [pairPreview, setPairPreview] = useState<{ ids: string[]; label: string } | null>(null);
  const compact = useMemo(() => computeLayout(d, ds.meta.root, hypothesis, INITIAL_GENERATIONS), [d, ds.meta.root, hypothesis]);
  const fullLayout = useMemo(() => {
    let cached: ReturnType<typeof computeLayout> | undefined;
    return () => cached ??= computeLayout(d, ds.meta.root, hypothesis);
  }, [d, ds.meta.root, hypothesis]);
  const layout = expanded ? fullLayout() : compact;
  const [selected, setSelected] = useState<string | null>(null);
  const [selApp, setSelApp] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>({ kind: "none" });
  const [focusGraph, setFocusGraph] = useState<{ edgeIds: Set<string>; nodeKeys: Set<string> } | null>(null);
  const [pathFrom, setPathFrom] = useState<string | null>(null);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [zoomLvl, setZoomLvl] = useState<"far" | "mid" | "near">("mid");

  const appBranch = useMemo(() => {
    const m = new Map<string, string>(); const byKey = new Map(layout.apps.map((a) => [a.key, a]));
    for (const a of layout.apps) {
      if (a.group === "pending") { m.set(a.key, "Sin conexión"); continue; }
      if (a.depth === 0) { m.set(a.key, a.personId === ds.meta.root ? "Central" : "Hermanos"); continue; }
      if (a.depth === 1) { m.set(a.key, "Padres"); continue; }
      let x = a; while (x.depth > 2) x = byKey.get(x.childKey!)!;
      m.set(a.key, d.branches.get(x.personId)?.[0] ?? "Sin conexión");
    }
    return m;
  }, [layout, d, ds.meta.root]);
  const branchList = useMemo(() => [...new Set(appBranch.values())].filter((b) => b !== "Central" && b !== "Padres"), [appBranch]);
  const BRANCH_COLORS = useMemo(() => {
    const m: Record<string, string> = { Central: "var(--gold)", Padres: "var(--gold)" };
    branchList.filter((b) => b !== "Sin conexión").forEach((b, i) => { m[b] = PALETTE[i % PALETTE.length]; });
    return m;
  }, [branchList]);

  const hl = useMemo(() => new Set(mode.kind === "none" ? [] : mode.ids), [mode]);
  const baseNodes = useMemo<Node[]>(() => {
    const n: Node[] = layout.apps.map((a) => ({
      id: a.key, type: "person", position: { x: a.x, y: a.y - a.height / 2 }, width: a.width, height: a.height, draggable: false, connectable: false,
      data: { p: d.byId.get(a.personId)!, gen: a.gen, isRef: a.isRef, branch: appBranch.get(a.key)!, color: BRANCH_COLORS[appBranch.get(a.key)!], maternalKids: motherChildren(d, a.personId) } satisfies PersonNodeData,
    }));
    for (const u of layout.unions) n.push({ id: u.key, type: "union", position: { x: u.x - 4, y: u.y - 4 }, draggable: false, selectable: false, data: {} });
    const top = layout.bounds.minY;
    for (const c of layout.columns) n.push({ id: `g${c.gen}`, type: "glabel", position: { x: c.x, y: top - GEN_LABEL_H - 80 },
      width: CARD_W, height: GEN_LABEL_H, draggable: false, selectable: false, data: { gen: c.gen, count: c.count } });
    for (const a of layout.apps) if (expanded && a.depth === 2 && a.group === "main") {
      const b = appBranch.get(a.key)!;
      n.push({ id: `b${a.key}`, type: "blabel", position: { x: layout.bounds.minX - BRANCH_LABEL_W - 180, y: a.y - BRANCH_LABEL_H / 2 },
        width: BRANCH_LABEL_W, height: BRANCH_LABEL_H, draggable: false, selectable: false,
        data: { label: b, color: BRANCH_COLORS[b] ?? "var(--branch-other)" } });
    }
    return n;
  }, [layout, d, appBranch, BRANCH_COLORS, expanded]);
  const baseEdges = useMemo<Edge[]>(() => {
    const e: Edge[] = [];
    const people = new Map(layout.apps.map((a) => [a.key, a.personId]));
    for (const u of layout.unions) {
      for (const childKey of u.childKeys) e.push({ id: `e${u.key}-${childKey}`, source: childKey, target: u.key, type: "smoothstep", selectable: false, focusable: false });
      for (const p of u.parentKeys) {
        const tentative = hypothesis && people.get(p) === hypothesis.maud &&
          u.childKeys.some((key) => people.get(key) === hypothesis.roger);
        e.push({ id: `e${u.key}-${p}`, source: u.key, target: p, type: "step", selectable: false, focusable: false,
          ...(tentative ? { className: "hypothesis", label: "No confirmado", ariaLabel: "Vínculo no confirmado: Maud de Lancaster y Roger le Strange",
            labelStyle: { fill: "#fbbf24", fontWeight: 700, fontSize: 15 }, labelBgStyle: { fill: "#1e1a14", fillOpacity: 0.96 } } : {}) });
      }
    }
    return e.map((edge) => {
      const custom = layout.latePaths[edge.id];
      return custom ? { ...edge, type: "lateConnector", data: { path: custom.path } } : edge;
    });
  }, [layout, hypothesis]);
  const appPerson = useMemo(() => new Map(layout.apps.map((a) => [a.key, a.personId])), [layout]);
  const unionByKey = useMemo(() => new Map(layout.unions.map((u) => [u.key, u])), [layout]);
  const normalNodes = useMemo(() => baseNodes.map((n) => {
    if (n.type !== "person") {
      if (n.type === "blabel") return { ...n, hidden: hidden.has(n.data.label) };
      if (n.type === "union") { const u = unionByKey.get(n.id); return u && u.childKeys.every((key) => hidden.has(appBranch.get(key)!)) && u.parentKeys.every((key) => hidden.has(appBranch.get(key)!)) ? { ...n, hidden: true } : n; }
      return n;
    }
    const pid = appPerson.get(n.id)!;
    const nodeIsHighlighted = focusGraph ? focusGraph.nodeKeys.has(n.id) : hl.has(pid);
    const cls = [nodeIsHighlighted ? "hl" : "", selApp === n.id || (selected === pid && !selApp) ? "sel" : selected === pid ? "hl" : ""].join(" ").trim();
    const hide = hidden.has(appBranch.get(n.id)!);
    return cls || hide ? { ...n, className: cls, hidden: hide } : n;
  }), [baseNodes, hl, focusGraph, selected, selApp, hidden, appBranch, appPerson, unionByKey]);
  const nodes = normalNodes;
  const edges = useMemo(() => {
    if (focusGraph) return baseEdges.map((edge) => focusGraph.edgeIds.has(edge.id) ? { ...edge, className: [edge.className, "hl"].filter(Boolean).join(" ") } : edge);
    if (!hl.size) return baseEdges;
    return baseEdges.map((e) => {
      const s = appPerson.get(e.source) ?? null, t = appPerson.get(e.target) ?? null;
      const ok = (x: string | null, key: string) => (x ? hl.has(x) : (() => { const u = unionByKey.get(key); return !!u && u.childKeys.some((childKey) => hl.has(appPerson.get(childKey)!)) && u.parentKeys.some((parentKey) => hl.has(appPerson.get(parentKey)!)); })());
      return ok(s, e.source) && ok(t, e.target) ? { ...e, className: [e.className, "hl"].filter(Boolean).join(" ") } : e;
    });
  }, [baseEdges, hl, focusGraph, appPerson, unionByKey]);
  const visibleEdges = edges;

  const goTo = useCallback((pid: string, appKey?: string) => {
    setFocusGraph(null); setMode({ kind: "none" });
    let apps = layout.byPerson.get(pid);
    if (!apps?.length && !expanded) {
      apps = fullLayout().byPerson.get(pid);
      if (apps?.length) setExpanded(true);
    }
    if (!apps?.length) { if (d.byId.has(pid)) { setSelected(pid); setSelApp(null); } return; }
    const a = (appKey && apps.find((candidate) => candidate.key === appKey)) || apps.find((candidate) => !candidate.isRef) || apps[0];
    setSelected(pid); setSelApp(a.key);
    setHidden(new Set());
    rf.setCenter(a.x + a.width / 2, a.y, { zoom: Math.max(rf.getZoom(), 0.9), duration: 500 });
  }, [layout, rf, d, expanded, fullLayout]);
  const focusParentage = useCallback((childId: string, parentId: string, childKey?: string | null) => {
    const shown = expanded ? layout : fullLayout();
    const child = (childKey && shown.apps.find((a) => a.key === childKey && a.personId === childId))
      || shown.byPerson.get(childId)?.find((a) => !a.isRef)
      || shown.byPerson.get(childId)?.[0];
    const parent = child?.parentKeys.map((key) => shown.apps.find((a) => a.key === key)).find((a) => a?.personId === parentId);
    if (!child || !parent) { goTo(parentId); return; }
    const family = shown.unions.find((union) => union.childKeys.includes(child.key) && union.parentKeys.includes(parent.key));
    const parents = family?.parentKeys.map((key) => shown.apps.find((a) => a.key === key)).filter(Boolean) ?? [parent];
    const parentIds = parents.map((entry) => entry!.personId);
    const childName = d.byId.get(childId)?.name ?? childId;
    const parentNames = parents.map((entry) => {
      const name = d.byId.get(entry!.personId)?.name ?? entry!.personId;
      return hypothesis?.roger === childId && hypothesis.maud === entry!.personId ? name + " (no confirmado)" : name;
    });
    const routeApps = [child];
    const seen = new Set([child.key]);
    let current = child;
    while (current.childKey && !seen.has(current.childKey)) {
      const next = shown.apps.find((a) => a.key === current.childKey);
      if (!next) break;
      routeApps.push(next);
      seen.add(next.key);
      current = next;
    }
    const edgeIds = new Set<string>();
    const nodeKeys = new Set<string>(routeApps.map((a) => a.key));
    if (family) {
      edgeIds.add(`e${family.key}-${child.key}`);
      nodeKeys.add(child.key);
      for (const key of family.parentKeys) { edgeIds.add(`e${family.key}-${key}`); nodeKeys.add(key); }
    }
    for (let i = 0; i < routeApps.length - 1; i++) {
      const ancestor = routeApps[i]!;
      const descendant = routeApps[i + 1]!;
      const routeFamily = shown.unions.find((union) => union.childKeys.includes(descendant.key) && union.parentKeys.includes(ancestor.key));
      if (!routeFamily) continue;
      edgeIds.add(`e${routeFamily.key}-${descendant.key}`);
      nodeKeys.add(descendant.key);
      for (const key of routeFamily.parentKeys) { edgeIds.add(`e${routeFamily.key}-${key}`); nodeKeys.add(key); }
    }
    const routeIds = [...new Set([...routeApps.map((a) => a.personId), ...parentIds])];
    const rootName = d.byId.get(ds.meta.root)?.name ?? "la persona central";
    const label = routeApps.length > 1
      ? `Rama completa resaltada hasta ${rootName} (${routeApps.length - 1} vínculos). Progenitores de ${childName}: ${parentNames.join(" + ")}`
      : `Progenitores de ${childName}: ${parentNames.join(" + ")}`;
    setMode({ kind: "path", ids: routeIds, label });
    setExpanded(true);
    setFocusGraph({ edgeIds, nodeKeys });
    const visibleRoute = routeApps.slice(0, Math.min(routeApps.length, 3));
    const familyAndRoute = [...visibleRoute, ...parents];
    const minX = Math.min(...familyAndRoute.map((a) => a!.x)) - 70;
    const minY = Math.min(...familyAndRoute.map((a) => a!.y - a!.height / 2)) - 70;
    const maxX = Math.max(...familyAndRoute.map((a) => a!.x + a!.width)) + 70;
    const maxY = Math.max(...familyAndRoute.map((a) => a!.y + a!.height / 2)) + 70;
    rf.fitBounds({ x: minX, y: minY, width: maxX - minX, height: maxY - minY }, { duration: 850, padding: 0.1 });
    setSelected(null); setSelApp(null);
  }, [layout, expanded, fullLayout, d, ds.meta.root, goTo, rf, hypothesis]);
  const showLancasterHypothesis = useCallback(() => {
    if (!hypothesis) return;
    const shown = fullLayout();
    const map = new Map(shown.apps.map((a) => [a.key, a]));
    for (const roger of shown.byPerson.get(hypothesis.roger) ?? []) {
      const couple = shown.unions.find((u) => u.childKeys.includes(roger.key) && u.parentKeys.some((k) => map.get(k)?.personId === hypothesis.maud));
      const maud = couple?.parentKeys.map((k) => map.get(k)).find((n) => n?.personId === hypothesis.maud);
      const grandparents = shown.unions.find((u) => maud && u.childKeys.includes(maud.key) && u.parentKeys.some((k) => map.get(k)?.personId === hypothesis.henry));
      if (!couple || !maud || !grandparents) continue;
      const descendants = shown.unions.find((u) => u.parentKeys.includes(roger.key) && u.parentKeys.some((k) => map.get(k)?.personId === hypothesis.aline));
      const families = [couple, grandparents, ...(descendants ? [descendants] : [])];
      const nodeKeys = new Set([roger.key, maud.key, ...families.flatMap((u) => u.parentKeys)]);
      const edgeIds = new Set(families.flatMap((u) => [...u.parentKeys, ...u.childKeys.filter((key) => nodeKeys.has(key))].map((key) => `e${u.key}-${key}`)));
      const cards = [...nodeKeys].map((key) => map.get(key)!);
      const minX = Math.min(...cards.map((c) => c.x)) - 40;
      const minY = Math.min(...cards.map((c) => c.y - c.height / 2)) - 45;
      const maxX = Math.max(...cards.map((c) => c.x + c.width)) + 40;
      const maxY = Math.max(...cards.map((c) => c.y + c.height / 2)) + 45;
      setExpanded(true);
      setHidden(new Set());
      setMode({ kind: "path", ids: cards.map((c) => c.personId), label: "Ruta de FamilySearch hasta Henry de Lancaster · vínculo materno no confirmado" });
      setFocusGraph({ edgeIds, nodeKeys });
      setSelected(null); setSelApp(null);
      rf.fitBounds({ x: minX, y: minY, width: maxX - minX, height: maxY - minY }, { duration: 700, padding: 0.06 });
      return;
    }
    toast.info("Esta ruta no está en el encuadre de la persona central actual.");
  }, [hypothesis, fullLayout, rf]);
  const fitCards = useCallback((cards: ReturnType<typeof computeLayout>["apps"], duration = 450, includeBranchLabels = false) => {
    if (!cards.length) return;
    const x = Math.min(...cards.map(a => a.x)) - (includeBranchLabels ? BRANCH_LABEL_W + 215 : 35);
    const y = Math.min(...cards.map(a => a.y - a.height / 2)) - 75;
    const right = Math.max(...cards.map(a => a.x + a.width)) + 35;
    const bottom = Math.max(...cards.map(a => a.y + a.height / 2)) + 75;
    void rf.fitBounds({ x, y, width: right - x, height: bottom - y }, {
      duration, padding: { top: "136px", bottom: "40px", left: "22px", right: "22px" }
    });
  }, [rf]);
  const resetFocus = useCallback(() => {
    setMode({ kind: "none" }); setFocusGraph(null); setHidden(new Set()); setSelected(null); setSelApp(null);
  }, []);
  const fitAll = useCallback(() => {
    setExpanded(true); resetFocus(); fitCards(fullLayout().apps, 450, true);
  }, [fitCards, fullLayout, resetFocus]);
  const shellRef = useRef<HTMLDivElement>(null);
  const designated = DEL_RIO_HALL_PRINCIPAL_GROUP.includes(ds.meta.root) ? DEL_RIO_HALL_PRINCIPAL_GROUP : undefined;
  const groupCards = useMemo(() => {
    if (!expanded) return [];
    return [ds.meta.root, ...principalSiblingIds(d, ds.meta.root, designated)].flatMap(id => {
      const card = layout.byPerson.get(id)?.find(a => a.depth === 0 && !a.isRef);
      return card ? [card] : [];
    });
  }, [expanded, d, ds.meta.root, designated, layout]);
  const locateRoot = useCallback(() => {
    const card = layout.byPerson.get(ds.meta.root)?.find(a => a.depth === 0 && !a.isRef);
    if (!card) return;
    setMode({ kind: "none" }); setFocusGraph(null); setHidden(new Set()); setSelected(null); setSelApp(card.key);
    if (groupCards.length > 1) {
      setSelApp(null);
      setMode({ kind: "root", ids: groupCards.map(a => a.personId), label: "Hermanos del grupo principal" });
      const left = Math.min(...groupCards.map(a => a.x));
      const top = Math.min(...groupCards.map(a => a.y - a.height / 2));
      const right = Math.max(...groupCards.map(a => a.x + a.width));
      const bottom = Math.max(...groupCards.map(a => a.y + a.height / 2));
      const headerHeight = shellRef.current?.querySelector(":scope > header")?.getBoundingClientRect().height ?? 0;
      const topPadding = Math.max(window.innerWidth < 640 ? 205 : 155, Math.ceil(headerHeight) + 16);
      void rf.fitBounds({ x: left, y: top, width: right - left, height: bottom - top },
        { duration: 450, padding: { top: topPadding + "px", bottom: "24px", left: "22px", right: "22px" } });
      return;
    }
    const zoom = Math.min(1.1, (window.innerWidth - 32) / card.width);
    void rf.setCenter(card.x + card.width / 2, card.y, { zoom, duration: 450 });
  }, [layout, ds.meta.root, rf, groupCards]);
  const goRoot = useCallback(() => {
    setExpanded(false); resetFocus(); fitCards(compact.apps);
  }, [compact, fitCards, resetFocus]);

  const showPair = (first: string, second: string, label: string) => {
    const find = (shown: ReturnType<typeof computeLayout>) => {
      const byKey = new Map(shown.apps.map(a => [a.key, a]));
      const options = shown.unions.flatMap(union => {
        const parents = union.parentKeys.map(k => byKey.get(k));
        const a = parents.find(p => p?.personId === first);
        const b = parents.find(p => p?.personId === second);
        return a && b ? [{ union, a, b }] : [];
      });
      return options.find(p => p.a.key === selApp) ?? options[0];
    };
    const match = find(expanded ? layout : fullLayout());
    if (match && !expanded) setExpanded(true);
    if (!match) { setPairPreview({ ids: [first, second], label }); return; }
    const { union, a, b } = match;
    resetFocus();
    setMode({ kind: "path", ids: [first, second], label });
    setFocusGraph({ nodeKeys: new Set([a.key, b.key]), edgeIds: new Set(["e" + union.key + "-" + a.key, "e" + union.key + "-" + b.key]) });
    fitCards([a, b]);
  };
  const prevRoot = useRef(ds.meta.root);
  useEffect(() => {
    if (prevRoot.current === ds.meta.root) return;
    prevRoot.current = ds.meta.root;
    if (ds.meta.root) goRoot();
  }, [ds.meta.root, goRoot]);
  const goGen = useCallback((g: number) => {
    const shown = fullLayout();
    if (!shown.columns.some(c => c.gen === g)) return;
    setExpanded(true);
    resetFocus();
    fitCards(shown.apps.filter(a => a.gen === g));
  }, [layout, fullLayout, fitCards, resetFocus]);

  const onInit = useCallback(() => fitCards(compact.apps, 0), [fitCards, compact]);
  const onMove = useCallback((_: unknown, vp: Viewport) => {
    const lvl = vp.zoom < 0.22 ? "far" : vp.zoom < 0.6 ? "mid" : "near";
    setZoomLvl((o) => (o === lvl ? o : lvl));
  }, []);

  const actions = {
    showPair,
    anc: (id: string) => { setExpanded(true); setFocusGraph(null); setMode({ kind: "anc", ids: [id, ...ancestorsOf(d, id)], label: `Ascendencia de ${d.byId.get(id)!.name}` }); },
    desc: (id: string) => { setExpanded(true); setFocusGraph(null); setMode({ kind: "desc", ids: [id, ...descendantsOf(d, id)], label: `Descendencia de ${d.byId.get(id)!.name}` }); },
    toRoot: (id: string) => {
      const p = findPath(d, id, ds.meta.root);
      if (!p) return toast.error("No existe una ruta demostrable hasta la persona central.");
      setExpanded(true); setFocusGraph(null);
      setMode({ kind: "root", ids: p, label: `Ruta hasta la persona central (${p.length - 1} vínculos)` });
    },
    rootId: ds.meta.root,
    setRoot: async (id: string) => { await setDs({ ...ds, meta: { ...ds.meta, root: id } }); setMode({ kind: "none" }); toast.success(`${d.byId.get(id)!.name} es ahora la persona central.`); },
    path: (a: string, b: string) => {
      const p = findPath(d, a, b);
      if (!p) { toast.error("No existe una ruta demostrable entre estas dos personas en los datos."); return null; }
      setExpanded(true); setFocusGraph(null);
      setMode({ kind: "path", ids: p, label: `Ruta: ${d.byId.get(a)!.name} → ${d.byId.get(b)!.name}` }); return p;
    },
  };

  const rootCard = expanded ? layout.byPerson.get(ds.meta.root)?.find(a => a.depth === 0 && !a.isRef) : undefined;
  const sideSigns = expanded ? baseNodes.filter(n => n.type === "blabel" && !hidden.has(n.data.label)) : [];
  const signY = rootCard?.y ?? 0;
  const signX = Math.min((rootCard?.x ?? 0) - 140, ...sideSigns.map(n => n.position.x + BRANCH_LABEL_W));

  return (
    <div ref={shellRef} className="relative flex h-dvh w-full flex-col overflow-hidden bg-canvas" data-zoom={zoomLvl}>
      <div className={`absolute inset-0 ${!expanded && d.byId.has(ds.meta.root) ? "opacity-0 pointer-events-none" : ""}`} inert={!expanded && d.byId.has(ds.meta.root)} aria-hidden={!expanded && d.byId.has(ds.meta.root) ? true : undefined}>
      <ReactFlow
        className={`atlas-flow${hl.size ? " dimmed" : ""}`}
        nodes={nodes} edges={visibleEdges} nodeTypes={nodeTypes} edgeTypes={atlasEdgeTypes}
        onInit={onInit} onMove={onMove}
        onNodeClick={(_, n) => { if (n.type === "person") { const pid = (n.data as PersonNodeData).p.id; setFocusGraph(null); setMode({ kind: "none" }); setSelected(pid); setSelApp(appPerson.has(n.id) ? n.id : null); } }}
        onPaneClick={() => setSelApp(null)}
        minZoom={0.005} maxZoom={2.5} onlyRenderVisibleElements nodesDraggable={false} nodesConnectable={false}
        elementsSelectable={false} zoomOnDoubleClick proOptions={{ hideAttribution: true }} panOnScroll={false}
        panOnDrag zoomOnPinch
      >
        <Background variant={BackgroundVariant.Dots} gap={40} size={1.2} color="var(--canvas-dot)" />
        <MiniMap pannable zoomable className="!hidden md:!block" nodeColor={(n) => n.type === "person" ? ((n.className ?? "").includes("hl") || (n.className ?? "").includes("sel") ? "var(--gold)" : BRANCH_COLORS[(n.data as PersonNodeData).branch] ?? "var(--branch-other)") : "transparent"} maskColor="oklch(0.13 0.025 260 / 0.7)" />
        {rootCard && <RootGraphSign label={d.byId.get(ds.meta.root)!.name} groupCount={groupCards.length} anchorX={signX} anchorY={signY} branchBands={sideSigns.map(n => [n.position.y, n.position.y + BRANCH_LABEL_H])} onLocate={locateRoot} />}
      </ReactFlow>
      </div>
      <Toolbar ds={ds} d={d} layout={layout} branchList={branchList} hidden={hidden} setHidden={setHidden}
        goTo={goTo} goRoot={goRoot} locateRoot={locateRoot} groupCount={groupCards.length} fitAll={fitAll} goGen={goGen} expanded={expanded} ancestorOverview={!expanded && d.byId.has(ds.meta.root)} getFullLayout={fullLayout} mode={mode} clearMode={() => { setMode({ kind: "none" }); setFocusGraph(null); }}
        setDs={setDs} selected={selected} />
      {!expanded && <DirectAncestors d={d} root={ds.meta.root} designated={designated} equalPrincipals openPerson={(id) => { setSelected(id); setSelApp(null); }} />}
      {ds.persons.length === 0 && <EmptyState onImport={() => document.getElementById("atlas-import-input")?.click()} />}
      <Dialog open={!!pairPreview} onOpenChange={open => { if (!open) setPairPreview(null); }}>
        <DialogContent>
          <DialogTitle>{pairPreview?.label}</DialogTitle>
          <DialogDescription>Las fichas no comparten un punto de unión visible en este árbol.</DialogDescription>
          <div className="grid gap-3 sm:grid-cols-2">
            {pairPreview?.ids.map(id => <div key={id} className="rounded border border-gold/60 p-3 text-sm">{d.byId.get(id)?.name}</div>)}
          </div>
        </DialogContent>
      </Dialog>
      {selected && d.byId.has(selected) && (
        <PersonPanel key={selected} registeredPairs={ds.unions ?? []} d={d} id={selected} appCount={layout.byPerson.get(selected)?.length ?? 0} onClose={() => { setSelected(null); setSelApp(null); }}
          goTo={goTo} actions={actions} pathFrom={pathFrom} setPathFrom={setPathFrom} appearanceKey={selApp} focusParentage={focusParentage} hypothesis={hypothesis} showLancasterHypothesis={showLancasterHypothesis} />
      )}
    </div>
  );
}

function EmptyState({ onImport }: { onImport: () => void }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-[5] grid place-items-center p-6">
      <div className="pointer-events-auto max-w-lg rounded-lg border border-border bg-card/95 p-8 text-center shadow-2xl backdrop-blur">
        <div className="font-serif text-3xl font-semibold text-gold">Un atlas por escribir</div>
        <p className="mt-3 text-sm text-muted-foreground">Esta plantilla no contiene personas. Importa un archivo JSON, CSV o Excel con identificadores y vínculos de padre y madre; después abre cualquier ficha y pulsa «Fijar como persona central» para reorganizar el árbol.</p>
        <Button className="mt-6" onClick={onImport}><Upload className="mr-2 h-4 w-4" />Importar datos</Button>
        <p className="mt-4 text-xs text-muted-foreground">Los datos quedan guardados solo en este dispositivo y navegador. iPhone y Windows no se sincronizan. Borrar los datos del navegador puede eliminar tu árbol; descarga y conserva copias JSON.</p>
      </div>
    </div>
  );
}

