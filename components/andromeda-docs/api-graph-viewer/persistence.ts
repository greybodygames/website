// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

import type { ApiGraphModel, ViewerPersistenceState } from '@/components/andromeda-docs/api-graph-viewer/types';

const STORAGE_KEY = 'andromeda-api-graph-viewer:v1';

export function restoreViewerState(model: ApiGraphModel) {
  const state = readState();
  if (!state) {
    return '';
  }

  model.showAssociations = state.showAssociations ?? model.showAssociations;
  if (Array.isArray(state.selectedNodeIds)) {
    model.selectorSelectedNodeIds = new Set(
      state.selectedNodeIds.filter((nodeId) => {
        return model.allNodeIds.has(nodeId);
      }),
    );
  }

  return typeof state.search === 'string' ? state.search : '';
}

export function persistViewerState(model: ApiGraphModel, search: string) {
  writeState({
    search,
    showAssociations: model.showAssociations,
    selectedNodeIds: Array.from(model.selectorSelectedNodeIds),
  });
}

function readState(): ViewerPersistenceState | null {
  try {
    const json = window.localStorage.getItem(STORAGE_KEY);
    return json ? JSON.parse(json) : null;
  } catch {
    return null;
  }
}

function writeState(state: ViewerPersistenceState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage can be unavailable in private browsing or strict site settings.
  }
}
