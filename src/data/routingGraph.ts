import { ForwardingEntry } from '../types/network';

export interface RouterNode {
  id: string;
  label: string;
  subnet: string;
  ip: string;
  mac: string;
  position: [number, number, number];
}

export interface RouterEdge {
  from: string;
  to: string;
  cost: number;
  bandwidth: string;
}

export const ROUTER_NODES: RouterNode[] = [
  { id: 'R1', label: 'R1 (Biên Tây)', subnet: '10.0.1.0/24', ip: '10.0.1.1', mac: 'AA:11:00:00:00:01', position: [-6.0, 0, 0.2] },
  { id: 'R2', label: 'R2 (Core Bắc)', subnet: '10.0.2.0/24', ip: '10.0.2.1', mac: 'AA:11:00:00:00:02', position: [-2.4, 0, -3.4] },
  { id: 'R3', label: 'R3 (Nhánh Nam)', subnet: '10.0.3.0/24', ip: '10.0.3.1', mac: 'AA:11:00:00:00:03', position: [0.0, 0, 3.6] },
  { id: 'R4', label: 'R4 (Trung tâm)', subnet: '10.0.4.0/24', ip: '10.0.4.1', mac: 'AA:11:00:00:00:04', position: [1.0, 0, -1.6] },
  { id: 'R5', label: 'R5 (Core Đông)', subnet: '10.0.5.0/24', ip: '10.0.5.1', mac: 'AA:11:00:00:00:05', position: [3.2, 0, -3.4] },
  { id: 'R6', label: 'R6 (Đích)', subnet: '10.0.6.0/24', ip: '10.0.6.1', mac: 'AA:11:00:00:00:06', position: [6.0, 0, 0.2] },
];

/**
 * Graph carefully crafted so:
 *  - RIP (hop count) from R1 -> R6 picks R1 -> R3 -> R6 (2 hops, total cost 17)
 *  - OSPF (Dijkstra cost) from R1 -> R6 picks R1 -> R2 -> R4 -> R5 -> R6 (4 hops, total cost 7)
 */
export const ROUTER_EDGES: RouterEdge[] = [
  { from: 'R1', to: 'R2', cost: 2, bandwidth: '10 Gbps' },
  { from: 'R1', to: 'R3', cost: 9, bandwidth: '100 Mbps' },
  { from: 'R2', to: 'R4', cost: 2, bandwidth: '10 Gbps' },
  { from: 'R2', to: 'R3', cost: 6, bandwidth: '1 Gbps' },
  { from: 'R4', to: 'R5', cost: 1, bandwidth: '40 Gbps' },
  { from: 'R4', to: 'R3', cost: 5, bandwidth: '1 Gbps' },
  { from: 'R4', to: 'R6', cost: 7, bandwidth: '1 Gbps' },
  { from: 'R5', to: 'R6', cost: 2, bandwidth: '10 Gbps' },
  { from: 'R3', to: 'R6', cost: 8, bandwidth: '100 Mbps' },
];

export interface ShortestPathResult {
  path: string[];
  totalCost: number;
  hops: number;
  edges: [string, string][];
}

function getNeighbors(nodeId: string): { neighbor: string; cost: number }[] {
  const result: { neighbor: string; cost: number }[] = [];
  for (const edge of ROUTER_EDGES) {
    if (edge.from === nodeId) result.push({ neighbor: edge.to, cost: edge.cost });
    else if (edge.to === nodeId) result.push({ neighbor: edge.from, cost: edge.cost });
  }
  return result;
}

export function getEdgeCost(a: string, b: string): number {
  const edge = ROUTER_EDGES.find((e) => (e.from === a && e.to === b) || (e.from === b && e.to === a));
  return edge ? edge.cost : 1;
}

export function computeShortestPath(
  source: string,
  dest: string,
  algorithm: 'ospf' | 'rip'
): ShortestPathResult {
  if (source === dest) {
    return { path: [source], totalCost: 0, hops: 0, edges: [] };
  }

  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const visited = new Set<string>();

  for (const node of ROUTER_NODES) {
    dist[node.id] = Infinity;
    prev[node.id] = null;
  }
  dist[source] = 0;

  while (visited.size < ROUTER_NODES.length) {
    let u: string | null = null;
    let best = Infinity;
    for (const node of ROUTER_NODES) {
      if (!visited.has(node.id) && dist[node.id] < best) {
        best = dist[node.id];
        u = node.id;
      }
    }
    if (!u || best === Infinity) break;
    visited.add(u);
    if (u === dest) break;

    for (const { neighbor, cost } of getNeighbors(u)) {
      if (visited.has(neighbor)) continue;
      // OSPF uses real link cost; RIP counts each hop as 1
      const weight = algorithm === 'ospf' ? cost : 1;
      const alt = dist[u] + weight;
      if (alt < dist[neighbor]) {
        dist[neighbor] = alt;
        prev[neighbor] = u;
      }
    }
  }

  const path: string[] = [];
  let curr: string | null = dest;
  while (curr) {
    path.unshift(curr);
    curr = prev[curr];
  }

  if (path[0] !== source) {
    return { path: [source], totalCost: 0, hops: 0, edges: [] };
  }

  const edges: [string, string][] = [];
  let realCost = 0;
  for (let i = 0; i < path.length - 1; i++) {
    edges.push([path[i], path[i + 1]]);
    realCost += getEdgeCost(path[i], path[i + 1]);
  }

  return {
    path,
    totalCost: algorithm === 'ospf' ? realCost : path.length - 1,
    hops: path.length - 1,
    edges,
  };
}

export function buildForwardingTable(
  routerId: string,
  algorithm: 'ospf' | 'rip',
  highlightDest?: string
): ForwardingEntry[] {
  const entries: ForwardingEntry[] = [];
  for (const target of ROUTER_NODES) {
    if (target.id === routerId) {
      entries.push({
        destNetwork: target.subnet.split('/')[0],
        mask: '255.255.255.0',
        nextHop: 'Direct (LAN)',
        outInterface: 'eth0',
        metric: 0,
        isHighlighted: highlightDest === target.id,
      });
      continue;
    }

    const res = computeShortestPath(routerId, target.id, algorithm);
    const nextHopId = res.path[1] ?? routerId;
    const nextNode = ROUTER_NODES.find((n) => n.id === nextHopId);
    const neighborIndex = getNeighbors(routerId).findIndex((n) => n.neighbor === nextHopId);
    entries.push({
      destNetwork: target.subnet.split('/')[0],
      mask: '255.255.255.0',
      nextHop: nextNode ? `${nextNode.id} (${nextNode.ip})` : '-',
      outInterface: `Gi0/${Math.max(0, neighborIndex)}`,
      metric: res.totalCost,
      isHighlighted: highlightDest === target.id,
    });
  }
  return entries;
}
