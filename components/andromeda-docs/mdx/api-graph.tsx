// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

'use client';

import { useEffect, useRef } from 'react';
import { DiagramViewportControls } from '@sayakm/fumadocs-shared';
import { buildModel } from '@/components/andromeda-docs/api-graph-viewer/model';
import type { ApiGraphData, ApiGraphUi } from '@/components/andromeda-docs/api-graph-viewer/types';
import {
  buildUi,
  destroyUi,
  fitGraph,
  renderGraph,
  showError,
  updateStatus,
} from '@/components/andromeda-docs/api-graph-viewer/view';

type ApiGraphProps = {
  graphUrl: string;
  basePath: string;
};

export function ApiGraph({ graphUrl, basePath }: ApiGraphProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const resolvedGraphUrl = `${basePath}${graphUrl}`;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }
    const rootElement = root;

    let cancelled = false;
    let initialFitFrame: number | null = null;
    let ui: ApiGraphUi | null = null;

    async function initializeGraph() {
      try {
        const response = await fetch(resolvedGraphUrl, { credentials: 'same-origin' });
        if (!response.ok) {
          throw new Error(`${response.status} ${response.statusText}`);
        }

        const graph = (await response.json()) as ApiGraphData;
        if (cancelled) {
          return;
        }

        const model = buildModel(graph);
        ui = buildUi(rootElement, model);
        renderGraph(ui, model);
        updateStatus(ui, model);
        initialFitFrame = window.requestAnimationFrame(() => {
          initialFitFrame = null;
          if (!cancelled && ui) {
            fitGraph(ui, false);
          }
        });
      } catch (error) {
        if (!cancelled) {
          destroyUi(ui);
          ui = null;
          showError(rootElement, error instanceof Error ? error : new Error(String(error)));
        }
      }
    }

    void initializeGraph();

    return () => {
      cancelled = true;
      if (initialFitFrame !== null) {
        window.cancelAnimationFrame(initialFitFrame);
      }
      destroyUi(ui);
    };
  }, [resolvedGraphUrl]);

  return (
    <div ref={rootRef} className="diagram-viewport andromeda-api-graph" data-andromeda-api-graph>
      <div className="diagram-viewport__toolbar andromeda-api-graph__toolbar" data-andromeda-api-graph-controls>
        <label className="andromeda-api-graph__search-label" htmlFor="andromeda-api-graph-search">
          Search
        </label>
        <span className="andromeda-api-graph__search-field">
          <input
            id="andromeda-api-graph-search"
            className="andromeda-api-graph__search"
            data-andromeda-api-graph-search
            type="text"
            placeholder="Class or function"
            autoComplete="off"
          />
          <button
            className="andromeda-api-graph__search-clear"
            data-andromeda-api-graph-clear-search
            type="button"
            aria-label="Clear search"
          >
            x
          </button>
        </span>
        <button
          className="diagram-viewport__button diagram-viewport__button--primary"
          data-andromeda-api-graph-focus
          type="button"
        >
          Focus
        </button>
        <DiagramViewportControls />
        <label className="andromeda-api-graph__association-toggle">
          <input data-andromeda-api-graph-associations type="checkbox" defaultChecked />
          Associations
        </label>
        <div className="andromeda-api-graph__selector" data-andromeda-api-graph-selector>
          <button
            className="diagram-viewport__button andromeda-api-graph__selector-button"
            data-andromeda-api-graph-selector-summary
            type="button"
            aria-expanded="false"
          >
            All functions
          </button>
          <div className="andromeda-api-graph__selector-panel" data-andromeda-api-graph-selector-panel hidden />
        </div>
        <span className="andromeda-api-graph__status" data-andromeda-api-graph-status role="status" />
      </div>
      <div className="diagram-viewport__canvas andromeda-api-graph__canvas" data-andromeda-api-graph-canvas>
        <p className="andromeda-api-graph__loading">Loading interactive API graph...</p>
      </div>
    </div>
  );
}
