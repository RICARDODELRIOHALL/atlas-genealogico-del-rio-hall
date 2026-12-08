import { BaseEdge, getSmoothStepPath, type EdgeProps } from "@xyflow/react";

export function LateConnector(props: EdgeProps) {
  const [fallback, labelX, labelY] = getSmoothStepPath(props);
  const custom = props.data?.["path"];
  return <BaseEdge id={props.id} path={typeof custom === "string" ? custom : fallback}
    label={props.label} labelX={labelX} labelY={labelY}
    {...(props.style ? { style: props.style } : {})}
    {...(props.labelStyle ? { labelStyle: props.labelStyle } : {})}
    {...(props.labelBgStyle ? { labelBgStyle: props.labelBgStyle } : {})}
    labelShowBg={props.labelShowBg ?? true} />;
}

export const atlasEdgeTypes = { lateConnector: LateConnector };
