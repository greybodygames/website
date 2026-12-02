// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

import type {
  ApiGraphClassGroup,
  ApiGraphData,
  ApiGraphEdge,
  ApiGraphModel,
  ApiGraphNode,
  ApiGraphPort,
} from '@/components/andromeda-docs/api-graph-viewer/types';

export function buildModel(graph: ApiGraphData): ApiGraphModel {
  validateGraphLayout(graph);

  const nodes = graph.nodes.map((node) => {
    return { ...node };
  });
  const nodeById = new Map(
    nodes.map((node) => {
      return [node.id, node];
    }),
  );
  const classGroups: ApiGraphClassGroup[] = graph.classGroups.map((group) => {
    return {
      ...group,
      nodeIds: new Set(group.nodeIds),
      nodes: [],
    };
  });
  const classGroupById = new Map(
    classGroups.map((group) => {
      return [group.id, group];
    }),
  );
  for (const group of classGroups) {
    group.nodes = Array.from(group.nodeIds, (nodeId) => {
      return nodeById.get(nodeId);
    }).filter((node): node is ApiGraphNode => {
      return Boolean(node);
    });
  }
  const edges = graph.edges
    .filter((edge) => {
      return nodeById.has(edge.source) && nodeById.has(edge.target);
    })
    .map((edge) => {
      return { ...edge };
    });
  const allNodeIds = new Set(
    nodes.map((node) => {
      return node.id;
    }),
  );
  const portById = new Map<string, ApiGraphPort>();
  for (const edge of edges) {
    portById.set(edge.sourcePortId, edge.sourcePort);
    portById.set(edge.targetPortId, edge.targetPort);
  }

  return {
    metadata: graph.metadata,
    nodes,
    edges,
    classGroups,
    classGroupById,
    nodeById,
    allNodeIds,
    showAssociations: true,
    selectorSelectedNodeIds: new Set(allNodeIds),
    portById,
    hoveredNodeId: null,
    hoveredClassGroupId: null,
    selectedNodeId: null,
    hoveredEdgeId: null,
    searchNodeId: null,
    searchClassGroupId: null,
    zoomScale: 1,
  };
}

function validateGraphLayout(graph: ApiGraphData) {
  if (graph.metadata?.schemaVersion !== 4) {
    throw new Error(`unsupported graph schema version: ${graph.metadata?.schemaVersion ?? 'missing'}`);
  }
  if (!Array.isArray(graph.classGroups)) {
    throw new Error('graph is missing precomputed class group layout');
  }

  for (const node of graph.nodes ?? []) {
    requireFiniteLayoutValue(node, 'x');
    requireFiniteLayoutValue(node, 'y');
    requireFiniteLayoutValue(node, 'width');
    requireFiniteLayoutValue(node, 'height');
  }

  for (const group of graph.classGroups) {
    requireFiniteLayoutValue(group, 'x');
    requireFiniteLayoutValue(group, 'y');
    requireFiniteLayoutValue(group, 'width');
    requireFiniteLayoutValue(group, 'height');
    if (!Array.isArray(group.nodeIds)) {
      throw new Error(`class group ${group.id} is missing node IDs`);
    }
  }

  for (const edge of graph.edges ?? []) {
    requirePortLayout(edge, 'sourcePort');
    requirePortLayout(edge, 'targetPort');
  }
}

function requireFiniteLayoutValue(item: { id?: string } & Record<string, unknown>, propertyName: string) {
  if (!Number.isFinite(item[propertyName])) {
    throw new Error(`graph item ${item.id ?? '<unknown>'} has invalid ${propertyName}`);
  }
}

function requirePortLayout(edge: ApiGraphEdge, propertyName: 'sourcePort' | 'targetPort') {
  const port = edge[propertyName];
  if (!port || !Number.isFinite(port.x) || !Number.isFinite(port.y) || !port.side) {
    throw new Error(`edge ${edge.id} is missing ${propertyName} layout`);
  }
}
