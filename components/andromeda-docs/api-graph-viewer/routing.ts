// Copyright (c) 2026 Sayak Mukhopadhyay. All rights reserved.

import { minimumApproachLaneLength, portStubLength } from '@/components/andromeda-docs/api-graph-viewer/constants';
import { isVerticalPortSide, nodeCenter } from '@/components/andromeda-docs/api-graph-viewer/geometry';
import type {
  ApiGraphClassGroup,
  ApiGraphEdge,
  ApiGraphModel,
  ApiGraphNode,
  ApiGraphPoint,
  ApiGraphPortPoint,
  PortSide,
} from '@/components/andromeda-docs/api-graph-viewer/types';

export function edgePath(edge: ApiGraphEdge, model: ApiGraphModel) {
  const source = model.nodeById.get(edge.source);
  const target = model.nodeById.get(edge.target);
  if (!source || !target) {
    return '';
  }
  const sourcePortPoint = edgePortPoint(source, edge.sourcePortId, model);
  const targetPortPoint = edgePortPoint(target, edge.targetPortId, model);
  if (sourcePortPoint && targetPortPoint) {
    return orthogonalPath(sourcePortPoint, targetPortPoint);
  }
  return fallbackEdgePath(source, target);
}

function edgePortPoint(node: ApiGraphNode, portId: string, model: ApiGraphModel): ApiGraphPortPoint | null {
  const port = portId ? model.portById.get(portId) : null;
  if (!port) {
    return null;
  }
  return {
    x: node.x + port.x,
    y: node.y + port.y,
    side: port.side,
  };
}

function orthogonalPath(sourcePoint: ApiGraphPortPoint, targetPoint: ApiGraphPortPoint) {
  return routePointsToPath(routePointsBetweenPortPoints(sourcePoint, targetPoint));
}

function routePointsBetweenPortPoints(sourcePoint: ApiGraphPortPoint, targetPoint: ApiGraphPortPoint) {
  if (isFacingPortPair(sourcePoint.side, targetPoint.side)) {
    return facingPortRoutePoints(sourcePoint, targetPoint);
  }
  const sourceStub = portStubPoint(sourcePoint);
  const targetStub = portStubPoint(targetPoint);
  const sourceLane = lanePointAfterStub(sourceStub, sourcePoint.side);
  const targetLane = lanePointBeforeStub(targetStub, targetPoint.side);
  const firstConnector = { x: targetLane.x, y: sourceLane.y };
  const secondConnector = { x: sourceLane.x, y: targetLane.y };
  const horizontalFirstRoute = compactRoutePoints([
    sourcePoint,
    sourceStub,
    sourceLane,
    firstConnector,
    targetLane,
    targetStub,
    targetPoint,
  ]);
  const verticalFirstRoute = compactRoutePoints([
    sourcePoint,
    sourceStub,
    sourceLane,
    secondConnector,
    targetLane,
    targetStub,
    targetPoint,
  ]);
  return isVerticalPortSide(sourcePoint.side) ? horizontalFirstRoute : verticalFirstRoute;
}

function isFacingPortPair(sourceSide: PortSide, targetSide: PortSide) {
  return (
    (sourceSide === 'NORTH' && targetSide === 'SOUTH') ||
    (sourceSide === 'SOUTH' && targetSide === 'NORTH') ||
    (sourceSide === 'WEST' && targetSide === 'EAST') ||
    (sourceSide === 'EAST' && targetSide === 'WEST')
  );
}

function facingPortRoutePoints(sourcePoint: ApiGraphPortPoint, targetPoint: ApiGraphPortPoint) {
  const sourceStub = portStubPoint(sourcePoint);
  const targetStub = portStubPoint(targetPoint);
  const points: ApiGraphPoint[] = [sourcePoint, sourceStub];
  if (isVerticalPortSide(sourcePoint.side)) {
    const midY = sourceStub.y + (targetStub.y - sourceStub.y) / 2;
    points.push({ x: sourceStub.x, y: midY }, { x: targetStub.x, y: midY });
  } else {
    const midX = sourceStub.x + (targetStub.x - sourceStub.x) / 2;
    points.push({ x: midX, y: sourceStub.y }, { x: midX, y: targetStub.y });
  }
  points.push(targetStub, targetPoint);
  return compactRoutePoints(points);
}

function lanePointAfterStub(stubPoint: ApiGraphPortPoint, side: PortSide) {
  const vector = sideVector(side);
  return {
    x: stubPoint.x + vector.x * minimumApproachLaneLength,
    y: stubPoint.y + vector.y * minimumApproachLaneLength,
  };
}

function lanePointBeforeStub(stubPoint: ApiGraphPortPoint, side: PortSide) {
  const vector = sideVector(side);
  return {
    x: stubPoint.x + vector.x * minimumApproachLaneLength,
    y: stubPoint.y + vector.y * minimumApproachLaneLength,
  };
}

function compactRoutePoints(points: ApiGraphPoint[]) {
  const compacted: ApiGraphPoint[] = [];
  for (const point of points) {
    const previous = compacted[compacted.length - 1];
    if (!previous || previous.x !== point.x || previous.y !== point.y) {
      compacted.push(point);
    }
  }
  return compacted;
}

function routePointsToPath(points: ApiGraphPoint[]) {
  const [firstPoint, ...remainingPoints] = points;
  return `M${firstPoint.x},${firstPoint.y} ${remainingPoints
    .map((point) => {
      return `L${point.x},${point.y}`;
    })
    .join(' ')}`;
}

function sideVector(side: PortSide) {
  switch (side) {
    case 'NORTH':
      return { x: 0, y: -1 };
    case 'SOUTH':
      return { x: 0, y: 1 };
    case 'WEST':
      return { x: -1, y: 0 };
    case 'EAST':
      return { x: 1, y: 0 };
    default:
      return { x: 0, y: 0 };
  }
}

function portStubPoint(point: ApiGraphPortPoint): ApiGraphPortPoint {
  switch (point.side) {
    case 'NORTH':
      return { x: point.x, y: point.y - portStubLength, side: point.side };
    case 'SOUTH':
      return { x: point.x, y: point.y + portStubLength, side: point.side };
    case 'WEST':
      return { x: point.x - portStubLength, y: point.y, side: point.side };
    case 'EAST':
      return { x: point.x + portStubLength, y: point.y, side: point.side };
    default:
      return point;
  }
}

function fallbackEdgePath(source: ApiGraphNode, target: ApiGraphNode) {
  const sourceCenter = nodeCenter(source);
  const targetCenter = nodeCenter(target);
  const dx = targetCenter.x - sourceCenter.x;
  const dy = targetCenter.y - sourceCenter.y;
  if (Math.abs(dx) > Math.abs(dy)) {
    const sx = dx >= 0 ? source.x + source.width : source.x;
    const sy = sourceCenter.y;
    const tx = dx >= 0 ? target.x : target.x + target.width;
    const ty = targetCenter.y;
    const midX = sx + (tx - sx) / 2;
    return `M${sx},${sy} H${midX} V${ty} H${tx}`;
  }
  const sx = sourceCenter.x;
  const sy = dy >= 0 ? source.y + source.height : source.y;
  const tx = targetCenter.x;
  const ty = dy >= 0 ? target.y : target.y + target.height;
  const midY = sy + (ty - sy) / 2;
  return `M${sx},${sy} V${midY} H${tx} V${ty}`;
}

export function edgeSourceColor(edge: ApiGraphEdge, model: ApiGraphModel) {
  const sourceNode = model.nodeById.get(edge.source);
  return sourceNode?.color ?? '#64748b';
}

export function edgeMarkerId(edge: ApiGraphEdge, model: ApiGraphModel) {
  const sourceNode = model.nodeById.get(edge.source);
  const classGroup = sourceNode ? model.classGroupById.get(sourceNode.classGroupId) : null;
  return classGroup ? edgeMarkerIdForClassGroup(classGroup) : 'andromeda-api-graph-arrow-fallback';
}

export function edgeMarkerIdForClassGroup(classGroup: ApiGraphClassGroup) {
  return `andromeda-api-graph-arrow-${classGroup.id}`;
}
