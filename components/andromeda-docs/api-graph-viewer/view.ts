// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

import * as d3 from 'd3';
import type { Selection } from 'd3';
import { createDiagramViewport } from '@sayakm/fumadocs-shared';
import { persistViewerState, restoreViewerState } from '@/components/andromeda-docs/api-graph-viewer/persistence';
import {
  edgeMarkerId,
  edgeMarkerIdForClassGroup,
  edgePath,
  edgeSourceColor,
} from '@/components/andromeda-docs/api-graph-viewer/routing';
import type {
  ApiGraphBoundsItem,
  ApiGraphClassGroup,
  ApiGraphEdge,
  ApiGraphModel,
  ApiGraphNode,
  ApiGraphUi,
} from '@/components/andromeda-docs/api-graph-viewer/types';

type ClassGroupSelection = Selection<SVGGElement, ApiGraphClassGroup, SVGGElement, unknown>;

export function buildUi(root: HTMLElement, model: ApiGraphModel): ApiGraphUi {
  const search = requireElement<HTMLInputElement>(root, '[data-andromeda-api-graph-search]');
  const clearSearchButton = requireElement<HTMLButtonElement>(root, '[data-andromeda-api-graph-clear-search]');
  const searchButton = requireElement<HTMLButtonElement>(root, '[data-andromeda-api-graph-focus]');
  const associations = requireElement<HTMLInputElement>(root, '[data-andromeda-api-graph-associations]');
  const selector = requireElement<HTMLElement>(root, '[data-andromeda-api-graph-selector]');
  const selectorSummary = requireElement<HTMLButtonElement>(root, '[data-andromeda-api-graph-selector-summary]');
  const selectorPanel = requireElement<HTMLElement>(root, '[data-andromeda-api-graph-selector-panel]');
  const status = requireElement<HTMLElement>(root, '[data-andromeda-api-graph-status]');
  const canvas = requireElement<HTMLElement>(root, '[data-andromeda-api-graph-canvas]');
  canvas.replaceChildren();
  const svg = d3
    .select(canvas)
    .append('svg')
    .attr('class', 'diagram-viewport__svg andromeda-api-graph__svg')
    .attr('role', 'img')
    .attr('aria-label', model.metadata.title);
  const defs = svg.append('defs');
  renderEdgeMarkers(defs, model);
  const viewport = svg.append('g').attr('class', 'andromeda-api-graph__viewport');
  const groupsLayer = viewport.append('g').attr('class', 'andromeda-api-graph__class-groups');
  const edgesLayer = viewport.append('g').attr('class', 'andromeda-api-graph__edges');
  const nodesLayer = viewport.append('g').attr('class', 'andromeda-api-graph__nodes');
  const svgNode = svg.node();
  if (!svgNode) {
    throw new Error('failed to create API graph SVG');
  }
  const abortController = new AbortController();
  const diagramViewport = createDiagramViewport({
    root,
    canvas,
    surface: svgNode,
    getContentBounds: () => {
      return graphBounds(model.classGroups.length > 0 ? model.classGroups : model.nodes);
    },
    applyTransform: (transform) => {
      return viewport.attr('transform', transform.toString());
    },
    onZoom: (scale) => {
      model.zoomScale = scale;
      updateEdgeStrokeWidths(root, model);
    },
    fitAlignment: 'top',
    minViewportHeight: 360,
  });
  const ui = {
    root,
    search,
    clearSearchButton,
    searchButton,
    associations,
    selector,
    selectorSummary,
    selectorPanel,
    status,
    svg,
    viewport,
    groupsLayer,
    edgesLayer,
    nodesLayer,
    diagramViewport,
    abortController,
  };
  svgNode.addEventListener(
    'click',
    () => {
      model.selectedNodeId = null;
      model.searchNodeId = null;
      model.searchClassGroupId = null;
      updateVisibilityAndHighlight(root, model);
      persistCurrentState(ui, model);
    },
    { signal: abortController.signal },
  );
  search.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        focusSearch(ui, model);
      }
    },
    { signal: abortController.signal },
  );
  search.addEventListener(
    'input',
    () => {
      return updateSearchClearButton(ui);
    },
    { signal: abortController.signal },
  );
  clearSearchButton.addEventListener(
    'click',
    () => {
      return clearSearch(ui, model);
    },
    { signal: abortController.signal },
  );
  searchButton.addEventListener(
    'click',
    (event) => {
      event.preventDefault();
      focusSearch(ui, model);
    },
    { signal: abortController.signal },
  );
  associations.addEventListener(
    'change',
    () => {
      model.showAssociations = associations.checked;
      updateVisibilityAndHighlight(root, model);
      persistCurrentState(ui, model);
    },
    { signal: abortController.signal },
  );
  selectorSummary.addEventListener(
    'click',
    () => {
      return toggleSelector(ui);
    },
    { signal: abortController.signal },
  );
  document.addEventListener(
    'click',
    (event) => {
      if (event.target instanceof Node && !selector.contains(event.target)) {
        closeSelector(ui);
      }
    },
    { signal: abortController.signal },
  );
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape') {
        closeSelector(ui);
      }
    },
    { signal: abortController.signal },
  );
  buildSelector(ui, model);
  restorePersistedState(ui, model);
  return ui;
}

export function destroyUi(ui: ApiGraphUi | null) {
  if (!ui) {
    return;
  }
  ui.abortController.abort();
  ui.diagramViewport.destroy();
}

function toggleSelector(ui: ApiGraphUi) {
  const willOpen = ui.selectorPanel.hidden;
  ui.selectorPanel.hidden = !willOpen;
  ui.selectorSummary.setAttribute('aria-expanded', String(willOpen));
}

function closeSelector(ui: ApiGraphUi) {
  ui.selectorPanel.hidden = true;
  ui.selectorSummary.setAttribute('aria-expanded', 'false');
}

function buildSelector(ui: ApiGraphUi, model: ApiGraphModel) {
  ui.selectorPanel.replaceChildren();

  const allRow = selectorRow('All functions', 'andromeda-api-graph-selector-all');
  allRow.input.dataset.andromedaApiGraphSelectorAll = '';
  ui.selectorPanel.append(allRow.label);

  for (const classGroup of model.classGroups) {
    const group = document.createElement('div');
    group.className = 'andromeda-api-graph__selector-class';
    group.dataset.andromedaApiGraphSelectorClassLabel = classGroup.label;

    const header = document.createElement('div');
    header.className = 'andromeda-api-graph__selector-class-header';
    const classRow = selectorRow(classGroup.label, `andromeda-api-graph-selector-class-${classGroup.id}`);
    classRow.input.dataset.andromedaApiGraphSelectorClass = classGroup.id;
    classRow.label.classList.add('andromeda-api-graph__selector-class-label');

    const toggleButton = document.createElement('button');
    toggleButton.type = 'button';
    toggleButton.className = 'andromeda-api-graph__selector-class-toggle';
    toggleButton.dataset.andromedaApiGraphSelectorToggle = '';
    toggleButton.setAttribute('aria-expanded', 'false');
    toggleButton.setAttribute('aria-label', `Show ${classGroup.label} functions`);
    header.append(classRow.label, toggleButton);
    group.append(header);

    const functionList = document.createElement('div');
    functionList.className = 'andromeda-api-graph__selector-functions';
    functionList.hidden = true;
    for (const node of Array.from(classGroup.nodes).sort((left, right) => {
      return left.functionName.localeCompare(right.functionName);
    })) {
      const nodeRow = selectorRow(node.functionName, `andromeda-api-graph-selector-node-${node.id}`);
      nodeRow.input.dataset.andromedaApiGraphSelectorNode = node.id;
      functionList.append(nodeRow.label);
    }
    group.append(functionList);
    ui.selectorPanel.append(group);
  }

  ui.selectorPanel.addEventListener(
    'click',
    (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }
      const toggleButton = event.target.closest('[data-andromeda-api-graph-selector-toggle]');
      if (!toggleButton || !ui.selectorPanel.contains(toggleButton)) {
        return;
      }
      toggleSelectorClass(toggleButton);
    },
    { signal: ui.abortController.signal },
  );
  ui.selectorPanel.addEventListener(
    'change',
    (event) => {
      if (!(event.target instanceof HTMLInputElement) || event.target.type !== 'checkbox') {
        return;
      }
      updateSelectorSelection(ui, model, event.target);
    },
    { signal: ui.abortController.signal },
  );
  syncSelectorControls(ui, model);
}

function toggleSelectorClass(toggleButton: Element) {
  const classGroup = toggleButton.closest('.andromeda-api-graph__selector-class');
  if (!(classGroup instanceof HTMLElement)) {
    return;
  }
  const functionList = classGroup?.querySelector<HTMLElement>('.andromeda-api-graph__selector-functions');
  if (!functionList) {
    return;
  }

  const willOpen = functionList.hidden;
  functionList.hidden = !willOpen;
  toggleButton.setAttribute('aria-expanded', String(willOpen));
  toggleButton.setAttribute(
    'aria-label',
    `${willOpen ? 'Hide' : 'Show'} ${classGroup.dataset.andromedaApiGraphSelectorClassLabel} functions`,
  );
}

function selectorRow(text: string, id: string) {
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.id = id;

  const label = document.createElement('label');
  label.className = 'andromeda-api-graph__selector-row';
  label.htmlFor = id;
  label.append(input, document.createTextNode(text));

  return { input, label };
}

function updateSelectorSelection(ui: ApiGraphUi, model: ApiGraphModel, checkbox: HTMLInputElement) {
  if ('andromedaApiGraphSelectorAll' in checkbox.dataset) {
    setAllSelectorNodes(model, checkbox.checked);
  } else if (checkbox.dataset.andromedaApiGraphSelectorClass) {
    setClassSelectorNodes(model, checkbox.dataset.andromedaApiGraphSelectorClass, checkbox.checked);
  } else if (checkbox.dataset.andromedaApiGraphSelectorNode) {
    setNodeSelectorState(model, checkbox.dataset.andromedaApiGraphSelectorNode, checkbox.checked);
  }

  model.selectedNodeId = null;
  model.searchNodeId = null;
  model.searchClassGroupId = null;
  syncSelectorControls(ui, model);
  updateVisibilityAndHighlight(ui.root, model);
  persistCurrentState(ui, model);
}

function setAllSelectorNodes(model: ApiGraphModel, selected: boolean) {
  model.selectorSelectedNodeIds = selected ? new Set(model.allNodeIds) : new Set();
}

function setClassSelectorNodes(model: ApiGraphModel, classGroupId: string, selected: boolean) {
  const classGroup = model.classGroupById.get(classGroupId);
  if (!classGroup) {
    return;
  }
  for (const nodeId of classGroup.nodeIds) {
    setNodeSelectorState(model, nodeId, selected);
  }
}

function setNodeSelectorState(model: ApiGraphModel, nodeId: string, selected: boolean) {
  if (selected) {
    model.selectorSelectedNodeIds.add(nodeId);
  } else {
    model.selectorSelectedNodeIds.delete(nodeId);
  }
}

function syncSelectorControls(ui: ApiGraphUi, model: ApiGraphModel) {
  const selectedCount = model.selectorSelectedNodeIds.size;
  const totalCount = model.allNodeIds.size;
  const allCheckbox = ui.selectorPanel.querySelector<HTMLInputElement>('[data-andromeda-api-graph-selector-all]');
  if (allCheckbox) {
    allCheckbox.checked = selectedCount === totalCount;
    allCheckbox.indeterminate = selectedCount > 0 && selectedCount < totalCount;
  }

  for (const classCheckbox of ui.selectorPanel.querySelectorAll<HTMLInputElement>(
    '[data-andromeda-api-graph-selector-class]',
  )) {
    const classGroupId = classCheckbox.dataset.andromedaApiGraphSelectorClass;
    const classGroup = classGroupId ? model.classGroupById.get(classGroupId) : null;
    const classSelectedCount = classGroup ? countSelectedNodes(model, classGroup.nodeIds) : 0;
    const classTotalCount = classGroup?.nodeIds.size ?? 0;
    classCheckbox.checked = classTotalCount > 0 && classSelectedCount === classTotalCount;
    classCheckbox.indeterminate = classSelectedCount > 0 && classSelectedCount < classTotalCount;
  }

  for (const nodeCheckbox of ui.selectorPanel.querySelectorAll<HTMLInputElement>(
    '[data-andromeda-api-graph-selector-node]',
  )) {
    const nodeId = nodeCheckbox.dataset.andromedaApiGraphSelectorNode;
    nodeCheckbox.checked = nodeId ? model.selectorSelectedNodeIds.has(nodeId) : false;
  }

  ui.selectorSummary.textContent =
    selectedCount === totalCount
      ? 'All functions'
      : selectedCount === 0
        ? 'No functions'
        : `${selectedCount} of ${totalCount} functions`;
}

function restorePersistedState(ui: ApiGraphUi, model: ApiGraphModel) {
  ui.search.value = restoreViewerState(model);
  ui.associations.checked = model.showAssociations;
  applySearch(ui, model, false);
  updateSearchClearButton(ui);
  syncSelectorControls(ui, model);
}

function persistCurrentState(ui: ApiGraphUi, model: ApiGraphModel) {
  persistViewerState(model, model.searchNodeId || model.searchClassGroupId ? ui.search.value : '');
}

function countSelectedNodes(model: ApiGraphModel, nodeIds: Set<string>) {
  let count = 0;
  for (const nodeId of nodeIds) {
    if (model.selectorSelectedNodeIds.has(nodeId)) {
      count += 1;
    }
  }
  return count;
}

function requireElement<TElement extends Element>(root: ParentNode, selector: string): TElement {
  const element = root.querySelector(selector);
  if (!element) {
    throw new Error(`missing graph viewer element: ${selector}`);
  }
  return element as TElement;
}

export function renderGraph(ui: ApiGraphUi, model: ApiGraphModel) {
  renderClassGroups(ui, model);
  const edgeSelection = ui.edgesLayer
    .selectAll<SVGGElement, ApiGraphEdge>('g')
    .data(model.edges, (edge) => {
      return edge.id;
    })
    .join((enter) => {
      const group = enter.append('g').attr('class', 'andromeda-api-graph__edge-group');
      group.append('path').attr('class', 'andromeda-api-graph__edge-hit');
      group
        .append('path')
        .attr('class', (edge) => {
          return `andromeda-api-graph__edge edge-kind-${edge.kind}`;
        })
        .attr('marker-end', (edge) => {
          return `url(#${edgeMarkerId(edge, model)})`;
        })
        .style('stroke', (edge) => {
          return edgeSourceColor(edge, model);
        })
        .style('stroke-width', () => {
          return edgeStrokeWidth(model, false);
        });
      return group;
    })
    .on('mouseenter', (_event: MouseEvent, edge) => {
      model.hoveredEdgeId = edge.id;
      updateVisibilityAndHighlight(ui.root, model);
    })
    .on('mouseleave', () => {
      model.hoveredEdgeId = null;
      updateVisibilityAndHighlight(ui.root, model);
    });
  edgeSelection.append('title').text((edge) => {
    return `${edgeKindLabel(edge.kind)}\n${edge.source} -> ${edge.target}`;
  });
  ui.nodesLayer
    .selectAll<SVGGElement, ApiGraphNode>('g')
    .data(model.nodes, (node) => {
      return node.id;
    })
    .join((enter) => {
      const group = enter
        .append('g')
        .attr('class', 'andromeda-api-graph__node')
        .call(
          d3
            .drag<SVGGElement, ApiGraphNode>()
            .on('start', function (this: SVGGElement, event) {
              event.sourceEvent.stopPropagation();
              d3.select(this).raise().classed('is-dragging', true);
            })
            .on('drag', function (this: SVGGElement, event, node) {
              node.x += event.dx;
              node.y += event.dy;
              updateClassGroupBounds(model);
              updateClassGroupContainers(ui, model);
              d3.select(this).attr('transform', nodeTransform(node));
              updateEdgePaths(ui, model);
            })
            .on('end', function (this: SVGGElement) {
              d3.select(this).classed('is-dragging', false);
            }),
        );
      group
        .append('rect')
        .attr('rx', 6)
        .attr('ry', 6)
        .attr('width', (node) => {
          return node.width;
        })
        .attr('height', (node) => {
          return node.height;
        })
        .attr('fill', (node) => {
          return node.color;
        });
      group
        .append('text')
        .attr('x', (node) => {
          return node.width / 2;
        })
        .attr('y', (node) => {
          return node.height / 2;
        })
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .text((node) => {
          return node.functionName;
        });
      group.append('title').text((node) => {
        return `${node.ownerName}::${node.functionName}\n${node.source}`;
      });
      return group;
    })
    .attr('transform', nodeTransform)
    .on('mouseenter', (_event: MouseEvent, node) => {
      model.hoveredNodeId = node.id;
      updateVisibilityAndHighlight(ui.root, model);
    })
    .on('mouseleave', () => {
      model.hoveredNodeId = null;
      updateVisibilityAndHighlight(ui.root, model);
    })
    .on('click', (event: MouseEvent, node) => {
      event.stopPropagation();
      model.selectedNodeId = model.selectedNodeId === node.id ? null : node.id;
      model.searchNodeId = null;
      model.searchClassGroupId = null;
      updateVisibilityAndHighlight(ui.root, model);
      persistCurrentState(ui, model);
    });
  updateEdgePaths(ui, model);
  updateVisibilityAndHighlight(ui.root, model);
}

function renderEdgeMarkers(defs: Selection<SVGDefsElement, unknown, null, undefined>, model: ApiGraphModel) {
  defs
    .append('marker')
    .attr('id', 'andromeda-api-graph-arrow-fallback')
    .attr('viewBox', '0 -3.5 9 7')
    .attr('refX', 8)
    .attr('refY', 0)
    .attr('markerWidth', 5.5)
    .attr('markerHeight', 5.5)
    .attr('orient', 'auto')
    .append('path')
    .attr('d', 'M0,-3.5L9,0L0,3.5')
    .attr('fill', '#64748b');
  for (const classGroup of model.classGroups) {
    defs
      .append('marker')
      .attr('id', edgeMarkerIdForClassGroup(classGroup))
      .attr('viewBox', '0 -3.5 9 7')
      .attr('refX', 8)
      .attr('refY', 0)
      .attr('markerWidth', 5.5)
      .attr('markerHeight', 5.5)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-3.5L9,0L0,3.5')
      .attr('fill', classGroup.color);
  }
}

function renderClassGroups(ui: ApiGraphUi, model: ApiGraphModel) {
  const groupSelection = ui.groupsLayer
    .selectAll<SVGGElement, ApiGraphClassGroup>('g')
    .data(model.classGroups, (group) => {
      return group.id;
    })
    .join((enter) => {
      const group = enter.append('g').attr('class', 'andromeda-api-graph__class-group');
      group
        .append('rect')
        .attr('rx', 10)
        .attr('ry', 10)
        .attr('fill', (classGroup) => {
          return classGroup.color;
        })
        .attr('stroke', (classGroup) => {
          return classGroup.color;
        });
      group
        .append('text')
        .attr('x', 14)
        .attr('y', 22)
        .text((classGroup) => {
          return classGroup.label;
        });
      return group;
    })
    .on('mouseenter', (_event: MouseEvent, group) => {
      model.hoveredClassGroupId = group.id;
      updateVisibilityAndHighlight(ui.root, model);
    })
    .on('mouseleave', () => {
      model.hoveredClassGroupId = null;
      updateVisibilityAndHighlight(ui.root, model);
    });
  updateClassGroupContainers(ui, model, groupSelection);
}

function updateClassGroupContainers(
  ui: ApiGraphUi,
  model: ApiGraphModel,
  selection: ClassGroupSelection | null = null,
) {
  const groupSelection = selection ?? ui.groupsLayer.selectAll<SVGGElement, ApiGraphClassGroup>('g');
  groupSelection
    .attr('transform', classGroupTransform)
    .select('rect')
    .attr('width', (group) => {
      return group.width;
    })
    .attr('height', (group) => {
      return group.height;
    });
}

function updateClassGroupBounds(model: ApiGraphModel) {
  for (const group of model.classGroups) {
    const nodes =
      group.nodes ??
      Array.from(group.nodeIds, (nodeId) => {
        return model.nodeById.get(nodeId);
      }).filter(Boolean);
    if (nodes.length === 0) {
      continue;
    }
    const minX = Math.min(
      ...nodes.map((node) => {
        return node.x;
      }),
    );
    const minY = Math.min(
      ...nodes.map((node) => {
        return node.y;
      }),
    );
    const maxX = Math.max(
      ...nodes.map((node) => {
        return node.x + node.width;
      }),
    );
    const maxY = Math.max(
      ...nodes.map((node) => {
        return node.y + node.height;
      }),
    );
    group.x = minX - 18;
    group.y = minY - 42;
    group.width = maxX - minX + 36;
    group.height = maxY - minY + 60;
  }
}

function updateEdgePaths(ui: ApiGraphUi, model: ApiGraphModel) {
  ui.edgesLayer
    .selectAll<SVGPathElement, ApiGraphEdge>('.andromeda-api-graph__edge, .andromeda-api-graph__edge-hit')
    .attr('d', (edge) => {
      return edgePath(edge, model);
    });
}

function updateVisibilityAndHighlight(root: HTMLElement, model: ApiGraphModel) {
  const activeNodeId = model.hoveredNodeId || model.selectedNodeId || model.searchNodeId;
  const activeEdge = model.hoveredEdgeId
    ? model.edges.find((edge) => {
        return edge.id === model.hoveredEdgeId;
      })
    : null;
  const activeClassGroupId = model.hoveredClassGroupId || model.searchClassGroupId;
  const activeClassGroup =
    !activeNodeId && !activeEdge && activeClassGroupId ? model.classGroupById.get(activeClassGroupId) : null;
  const selectorIsFiltering = model.selectorSelectedNodeIds.size !== model.allNodeIds.size;
  const activeNodeIds = new Set<string>();
  const incidentEdgeIds = new Set<string>();
  const neighborNodeIds = new Set<string>();
  if (activeNodeId) {
    activeNodeIds.add(activeNodeId);
  }
  if (activeClassGroup) {
    for (const nodeId of activeClassGroup.nodeIds) {
      activeNodeIds.add(nodeId);
    }
  }
  if (selectorIsFiltering) {
    for (const nodeId of model.selectorSelectedNodeIds) {
      activeNodeIds.add(nodeId);
    }
  }
  if (model.showAssociations && activeNodeIds.size > 0) {
    for (const edge of model.edges) {
      if (activeNodeIds.has(edge.source) || activeNodeIds.has(edge.target)) {
        incidentEdgeIds.add(edge.id);
        neighborNodeIds.add(edge.source);
        neighborNodeIds.add(edge.target);
      }
    }
  }
  if (activeEdge) {
    neighborNodeIds.add(activeEdge.source);
    neighborNodeIds.add(activeEdge.target);
  }
  const hasFocus = Boolean(activeNodeIds.size > 0 || activeEdge || selectorIsFiltering);
  d3.select(root)
    .selectAll<SVGPathElement, ApiGraphEdge>('.andromeda-api-graph__edge')
    .classed('is-active', (edge) => {
      return incidentEdgeIds.has(edge.id) || edge.id === activeEdge?.id;
    })
    .classed('is-muted', (edge) => {
      return hasFocus && !incidentEdgeIds.has(edge.id) && edge.id !== activeEdge?.id;
    });
  updateEdgeStrokeWidths(root, model);
  d3.select(root)
    .selectAll<SVGGElement, ApiGraphNode>('.andromeda-api-graph__node')
    .classed('is-selected', (node) => {
      return node.id === model.selectedNodeId;
    })
    .classed('is-active', (node) => {
      return activeNodeIds.has(node.id) || neighborNodeIds.has(node.id);
    })
    .classed('is-muted', (node) => {
      return hasFocus && !activeNodeIds.has(node.id) && !neighborNodeIds.has(node.id);
    });
  d3.select(root)
    .selectAll<SVGGElement, ApiGraphClassGroup>('.andromeda-api-graph__class-group')
    .classed('is-active', (group) => {
      return group.id === activeClassGroup?.id || intersects(group.nodeIds, activeNodeIds);
    })
    .classed('is-muted', (group) => {
      return (
        hasFocus &&
        group.id !== activeClassGroup?.id &&
        !intersects(group.nodeIds, activeNodeIds) &&
        !intersects(group.nodeIds, neighborNodeIds)
      );
    });
}

function intersects(left: Set<string>, right: Set<string>) {
  for (const item of left) {
    if (right.has(item)) {
      return true;
    }
  }
  return false;
}

function updateEdgeStrokeWidths(root: HTMLElement, model: ApiGraphModel) {
  d3.select(root)
    .selectAll<SVGPathElement, ApiGraphEdge>('.andromeda-api-graph__edge')
    .style('stroke-width', function (this: SVGPathElement) {
      return edgeStrokeWidth(model, this.classList.contains('is-active'));
    });
}

function edgeStrokeWidth(model: ApiGraphModel, isActive: boolean) {
  const scale = Math.max(model.zoomScale, 0.08);
  const zoomOutRatio = clamp((scale - 0.08) / 0.27, 0, 1);
  const screenWidth = isActive ? lerp(1.6, 3.8, zoomOutRatio) : lerp(1.1, 2.4, zoomOutRatio);
  const graphWidth = screenWidth / scale;
  return `${clamp(graphWidth, isActive ? 1.2 : 0.8, isActive ? 20 : 14)}px`;
}

function lerp(start: number, end: number, alpha: number) {
  return start + (end - start) * alpha;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function updateStatus(ui: ApiGraphUi, model: ApiGraphModel) {
  ui.status.textContent = `${model.metadata.functionCount} functions, ${model.metadata.edgeCount} calls`;
}

function clearSearch(ui: ApiGraphUi, model: ApiGraphModel) {
  ui.search.value = '';
  model.searchNodeId = null;
  model.searchClassGroupId = null;
  model.selectedNodeId = null;
  model.hoveredNodeId = null;
  model.hoveredClassGroupId = null;
  model.hoveredEdgeId = null;
  updateSearchClearButton(ui);
  updateVisibilityAndHighlight(ui.root, model);
  persistCurrentState(ui, model);
  ui.search.focus();
}

function updateSearchClearButton(ui: ApiGraphUi) {
  ui.clearSearchButton.hidden = ui.search.value.length === 0;
}

function focusSearch(ui: ApiGraphUi, model: ApiGraphModel) {
  applySearch(ui, model, true);
  persistCurrentState(ui, model);
}

function applySearch(ui: ApiGraphUi, model: ApiGraphModel, shouldCenter: boolean) {
  const query = ui.search.value.trim().toLowerCase();
  if (!query) {
    model.searchNodeId = null;
    model.searchClassGroupId = null;
    model.selectedNodeId = null;
    updateVisibilityAndHighlight(ui.root, model);
    return;
  }
  const classMatch = findClassGroup(model, query);
  if (classMatch) {
    model.searchClassGroupId = classMatch.id;
    model.searchNodeId = null;
    model.selectedNodeId = null;
    updateVisibilityAndHighlight(ui.root, model);
    if (shouldCenter) {
      centerGraphItem(ui, classMatch);
    }
    return;
  }
  const match = model.nodes.find((node) => {
    return node.functionName.toLowerCase().includes(query);
  });
  if (!match) {
    return;
  }
  model.searchNodeId = match.id;
  model.searchClassGroupId = null;
  model.selectedNodeId = match.id;
  updateVisibilityAndHighlight(ui.root, model);
  if (shouldCenter) {
    centerGraphItem(ui, match);
  }
}

function findClassGroup(model: ApiGraphModel, query: string) {
  return (
    model.classGroups.find((group) => {
      return group.label.toLowerCase() === query;
    }) ??
    model.classGroups.find((group) => {
      return group.label.toLowerCase().includes(query);
    })
  );
}

export function fitGraph(ui: ApiGraphUi, animate: boolean) {
  ui.diagramViewport.fit(animate);
}

function centerGraphItem(ui: ApiGraphUi, item: ApiGraphBoundsItem) {
  ui.diagramViewport.center(item);
}

function graphBounds(nodes: ApiGraphBoundsItem[]) {
  if (nodes.length === 0) {
    return null;
  }
  const minX = Math.min(
    ...nodes.map((node) => {
      return node.x;
    }),
  );
  const minY = Math.min(
    ...nodes.map((node) => {
      return node.y;
    }),
  );
  const maxX = Math.max(
    ...nodes.map((node) => {
      return node.x + node.width;
    }),
  );
  const maxY = Math.max(
    ...nodes.map((node) => {
      return node.y + node.height;
    }),
  );
  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

function nodeTransform(node: ApiGraphBoundsItem) {
  return `translate(${node.x},${node.y})`;
}

function classGroupTransform(group: ApiGraphBoundsItem) {
  return `translate(${group.x},${group.y})`;
}

function edgeKindLabel(kind: string) {
  switch (kind) {
    case 'DoxygenReference':
      return 'Doxygen';
    case 'CppSourceCall':
      return 'C++ source call';
    case 'CppCallbackBinding':
      return 'Callback binding';
    case 'CppVirtualDispatch':
      return 'Virtual dispatch';
    case 'UnrealExecuteCall':
      return 'Execute call';
    case 'UnrealExecuteImplementation':
      return 'Implementation';
    case 'UnrealDelegateBinding':
      return 'Delegate';
    default:
      return kind;
  }
}

export function showError(root: HTMLElement, error: Error) {
  root.innerHTML = '';
  const message = document.createElement('p');
  message.className = 'andromeda-api-graph__error';
  message.textContent = `Failed to load API graph: ${error.message}`;
  root.append(message);
}
