// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

import type { ApiGraphBoundsItem, PortSide } from '@/components/andromeda-docs/api-graph-viewer/types';

export function nodeCenter(node: ApiGraphBoundsItem) {
  return {
    x: node.x + node.width / 2,
    y: node.y + node.height / 2,
  };
}

export function isVerticalPortSide(side: PortSide) {
  return side === 'NORTH' || side === 'SOUTH';
}
