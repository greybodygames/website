// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

import type { Selection } from 'd3';
import type { DiagramViewportController } from '@sayakm/fumadocs-shared';

export type PortSide = 'NORTH' | 'SOUTH' | 'WEST' | 'EAST';

export type ApiGraphMetadata = {
  schemaVersion: number;
  title: string;
  source?: string;
  functionCount: number;
  edgeCount: number;
  layoutEngine?: string;
  layoutEngineVersion?: string;
};

export type ApiGraphNode = {
  id: string;
  ownerName: string;
  functionName: string;
  group: string;
  source: string;
  kind: string;
  color: string;
  classGroupId: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ApiGraphPort = {
  x: number;
  y: number;
  side: PortSide;
};

export type ApiGraphPoint = {
  x: number;
  y: number;
};

export type ApiGraphPortPoint = ApiGraphPoint & {
  side: PortSide;
};

export type ApiGraphEdge = {
  id: string;
  source: string;
  target: string;
  kind: string;
  sourcePortId: string;
  targetPortId: string;
  sourcePort: ApiGraphPort;
  targetPort: ApiGraphPort;
};

export type ApiGraphClassGroupData = {
  id: string;
  label: string;
  color: string;
  nodeIds: string[];
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ApiGraphData = {
  metadata: ApiGraphMetadata;
  nodes: ApiGraphNode[];
  classGroups: ApiGraphClassGroupData[];
  edges: ApiGraphEdge[];
};

export type ApiGraphClassGroup = Omit<ApiGraphClassGroupData, 'nodeIds'> & {
  nodeIds: Set<string>;
  nodes: ApiGraphNode[];
};

export type ApiGraphBoundsItem = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ApiGraphModel = {
  metadata: ApiGraphMetadata;
  nodes: ApiGraphNode[];
  edges: ApiGraphEdge[];
  classGroups: ApiGraphClassGroup[];
  classGroupById: Map<string, ApiGraphClassGroup>;
  nodeById: Map<string, ApiGraphNode>;
  allNodeIds: Set<string>;
  showAssociations: boolean;
  selectorSelectedNodeIds: Set<string>;
  portById: Map<string, ApiGraphPort>;
  hoveredNodeId: string | null;
  hoveredClassGroupId: string | null;
  selectedNodeId: string | null;
  hoveredEdgeId: string | null;
  searchNodeId: string | null;
  searchClassGroupId: string | null;
  zoomScale: number;
};

export type ApiGraphUi = {
  root: HTMLElement;
  search: HTMLInputElement;
  clearSearchButton: HTMLButtonElement;
  searchButton: HTMLButtonElement;
  associations: HTMLInputElement;
  selector: HTMLElement;
  selectorSummary: HTMLButtonElement;
  selectorPanel: HTMLElement;
  status: HTMLElement;
  svg: Selection<SVGSVGElement, unknown, null, undefined>;
  viewport: Selection<SVGGElement, unknown, null, undefined>;
  groupsLayer: Selection<SVGGElement, unknown, null, undefined>;
  edgesLayer: Selection<SVGGElement, unknown, null, undefined>;
  nodesLayer: Selection<SVGGElement, unknown, null, undefined>;
  diagramViewport: DiagramViewportController;
  abortController: AbortController;
};

export type ViewerPersistenceState = {
  search?: unknown;
  showAssociations?: boolean;
  selectedNodeIds?: unknown;
};
