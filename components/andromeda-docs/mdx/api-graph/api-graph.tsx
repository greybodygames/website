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
import styles from './api-graph.module.css';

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
    <div ref={rootRef} className={`diagram-viewport ${styles.viewport} flex-auto`} data-andromeda-api-graph>
      <div className="diagram-viewport__toolbar" data-andromeda-api-graph-controls>
        <label className="font-semibold" htmlFor="andromeda-api-graph-search">
          Search
        </label>
        <span className={`${styles.searchField} relative flex`}>
          <input
            id="andromeda-api-graph-search"
            className={`${styles.search} min-h-8 w-full rounded-md border border-fd-border bg-fd-background py-0 pr-8 text-fd-foreground`}
            data-andromeda-api-graph-search
            type="text"
            placeholder="Class or function"
            autoComplete="off"
          />
          <button
            className={`${styles.searchClear} absolute top-1/2 grid -translate-y-1/2 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 leading-none text-fd-muted-foreground`}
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
        <label className={`${styles.associationToggle} inline-flex min-h-8 cursor-pointer items-center font-semibold`}>
          <input data-andromeda-api-graph-associations type="checkbox" defaultChecked />
          Associations
        </label>
        <div className="relative ml-auto" data-andromeda-api-graph-selector>
          <button
            className={`diagram-viewport__button ${styles.selectorButton}`}
            data-andromeda-api-graph-selector-summary
            type="button"
            aria-expanded="false"
          >
            All functions
          </button>
          <div
            className={`${styles.selectorPanel} absolute right-0 z-5 overflow-auto rounded-md border border-fd-border bg-fd-popover shadow-lg`}
            data-andromeda-api-graph-selector-panel
            hidden
          />
        </div>
        <span
          className={`${styles.status} whitespace-nowrap text-fd-muted-foreground`}
          data-andromeda-api-graph-status
          role="status"
        />
      </div>
      <div className="diagram-viewport__canvas" data-andromeda-api-graph-canvas>
        <p className="p-4">Loading interactive API graph...</p>
      </div>
    </div>
  );
}
