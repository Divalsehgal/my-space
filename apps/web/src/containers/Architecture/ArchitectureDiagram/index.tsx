"use client";

import { useMemo, useState } from "react";
import { ReactFlow, Background, Controls, MarkerType, type Edge } from "@xyflow/react";
// No CSS import from "@xyflow/react/dist/*.css" here on purpose: this
// project's Turbopack dev build silently collapses those chunks (and even a
// locally vendored copy of the same file) down to a couple of stray rules,
// dropping essentials like `.react-flow__node { position: absolute }`. The
// required subset of React Flow's base styles is inlined into
// styles.module.scss instead, which - unlike a plain .css import - compiles
// reliably in this setup.
import { AnimatePresence, motion } from "framer-motion";
import IconButton from "@dival-sehgal/ui/icon-button";
import { CloseIcon } from "@dival-sehgal/ui/icons";
import ArchitectureNode, { type ArchitectureFlowNode } from "../ArchitectureNode";
import styles from "./styles.module.scss";
import { type ArchitectureConfig, type ArchitectureNodeConfig, type ArchitectureEdgeConfig } from "@/features/portfolio";
import { useThemeContext } from "@/context/ThemeContext";
import { TColorsTextSecondaryMuted as EDGE_COLOR_LIGHT } from "@dival-sehgal/design-tokens/light";
import { TColorsTextSecondaryMuted as EDGE_COLOR_DARK } from "@dival-sehgal/design-tokens/dark";
import { useT } from "@/i18n/client";

// One presentational component reused for every node type - the visual
// variant comes from the `type`/`data-type` attribute, not a different component.
const nodeTypes = {
  frontend: ArchitectureNode,
  backend: ArchitectureNode,
  external: ArchitectureNode,
  data: ArchitectureNode,
  default: ArchitectureNode,
  layer: LayerLabel,
};

/** Row heading drawn on the canvas, left of each layer's nodes. */
function LayerLabel({ data }: Readonly<{ data: { label: string } }>) {
  return <span className={styles.layer}>{data.label}</span>;
}
const LAYER_LABEL_OFFSET = 320;

/** Vertical node span (px) above which the canvas grows past its default height. */
const TALL_SPAN = 500;
const CANVAS_PADDING = 200;
const MAX_CANVAS_HEIGHT = 1100;
/** Height-to-width ratio above which a diagram counts as tall. */
const TALL_RATIO = 0.6;

interface ArchitectureDiagramProps {
  nodes: ArchitectureNodeConfig[];
  edges: ArchitectureEdgeConfig[];
  /** Named layers, each drawn as a heading left of its row. */
  layers?: NonNullable<ArchitectureConfig["layers"]>;
}

export default function ArchitectureDiagram({ nodes, edges, layers }: Readonly<ArchitectureDiagramProps>) {
  const t = useT();
  const [selectedNode, setSelectedNode] = useState<ArchitectureNodeConfig | null>(null);
  const { mode } = useThemeContext();
  // React Flow's arrowhead marker takes its fill/stroke from an inline style
  // computed from this `color`, which always wins over a CSS override - so
  // the theme-aware color has to be supplied here, matching the edge-path
  // color set in styles.module.scss.
  const edgeColor = mode === "dark" ? EDGE_COLOR_DARK : EDGE_COLOR_LIGHT;

  const flowNodes = useMemo(() => {
    const minX = Math.min(...nodes.map((node) => node.position.x));
    const layerNodes = (layers ?? []).flatMap(({ id, label }) => {
      const row = nodes.find((node) => node.tier === id);
      return row
        ? [{ id: `layer:${id}`, type: "layer", position: { x: minX - LAYER_LABEL_OFFSET, y: row.position.y }, data: { label }, selectable: false, focusable: false }]
        : [];
    });
    const componentNodes: ArchitectureFlowNode[] = nodes.map((node) => ({
      id: node.id,
      position: node.position,
      type: node.type ?? "default",
      data: node.data,
    }));
    return [...layerNodes, ...componentNodes];
  }, [nodes, layers]);

  const flowEdges: Edge[] = useMemo(
    () =>
      edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        label: edge.label,
        animated: edge.animated,
        markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18, color: edgeColor },
        pathOptions: edge.curvature !== undefined ? { curvature: edge.curvature } : undefined,
      })),
    [edges, edgeColor],
  );

  // Tall diagrams (the chatbot LLD) get a taller canvas instead of shrinking to unreadable text.
  // Wide ones (the layered overview) are width-bound, so extra height would only add empty space.
  const canvasStyle = useMemo(() => {
    const spanOf = (values: number[]) => (values.length ? Math.max(...values) - Math.min(...values) : 0);
    const span = spanOf(nodes.map((node) => node.position.y));
    const isTall = span > TALL_SPAN && span > spanOf(nodes.map((node) => node.position.x)) * TALL_RATIO;
    return isTall ? ({ "--canvas-height": `${Math.min(span + CANVAS_PADDING, MAX_CANVAS_HEIGHT)}px` } as React.CSSProperties) : undefined;
  }, [nodes]);

  return (
    <div className={styles.canvas} style={canvasStyle}>
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        fitView
        // This graph is much wider than it is tall - fitting its full width
        // into the canvas needs a smaller scale than React Flow's default
        // minZoom (0.5) allows, which otherwise clips the outermost nodes
        // right out of the initial view.
        minZoom={0.15}
        fitViewOptions={{ padding: 0.15 }}
        nodesDraggable={false}
        nodesConnectable={false}
        // The wheel scrolls the page, not the diagram (no scroll trap). Zoom with
        // the controls or pinch; pan by dragging.
        panOnScroll={false}
        zoomOnScroll={false}
        preventScrolling={false}
        zoomOnPinch
        panOnDrag
        onNodeClick={(_, node) => {
          setSelectedNode(nodes.find((n) => n.id === node.id) ?? null);
        }}
        onPaneClick={() => setSelectedNode(null)}
      >
        <Background />
        <Controls showInteractive={false} />
      </ReactFlow>

      <AnimatePresence>
        {selectedNode && (
          <motion.div
            key="architecture-detail"
            className={styles.detail}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
          >
            <div className={styles["detail__header"]}>
              <span className={styles["detail__title"]}>{selectedNode.data.label}</span>
              <IconButton size="small" aria-label={t("architecture.closeDetails")} onClick={() => setSelectedNode(null)}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </div>
            {selectedNode.data.description && (
              <p className={styles["detail__copy"]}>{selectedNode.data.description}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
