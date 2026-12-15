export function formatWeight(value) {
  if (value === null || value === undefined || value === '') {
    return 'žiadna';
  }

  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'inf' || normalized === 'infinity' || normalized === '∞') {
      return 'infinity';
    }
    return value;
  }

  return value === Infinity ? 'infinity' : value;
}
/**
 *
 * @param {*} result  - The input result to process.
 * @param {*} startString - The string to which the result is appended
 * @returns
 */
export function parsePath(result, startString) {
  let pathString = startString;

  while (result.r != null) {
    result = result.r;
    pathString += `,${result.start + 1}`;
  }

  return pathString;
}

export function parseWeightValue(value) {
  if (value === null || value === undefined) {
    return Infinity;
  }

  const normalized = String(value).trim().toLowerCase();
  if (normalized === 'inf' || normalized === 'infinity' || normalized === '∞') {
    return Infinity;
  }

  const parsed = Number(normalized);
  if (Number.isNaN(parsed)) {
    throw new Error('Invalid weight');
  }
  return parsed;
}

export function applyWeightUpdates(input, target) {
  if (!input) return;

  input.split(',').forEach((pair) => {
    const trimmed = pair.trim();
    if (!trimmed) return;

    const [vertex, weight] = trimmed.split(':');
    if (!vertex || weight === undefined) {
      throw new Error('Invalid weight entry');
    }

    const vertexNumber = Number(vertex.trim());
    if (!Number.isInteger(vertexNumber) || vertexNumber < 1 || vertexNumber > target.length) {
      throw new RangeError(`Vertex must be an integer from 1 to ${target.length}.`);
    }

    target[vertexNumber - 1] = parseWeightValue(weight);
  });
}
/**
 * returns edges from path for coloroing
 * @param {*} path - path from which the edgesshould be extracted
 * @returns list of edges
 */
export function getEdgesFromPath(path) {
  let edges = [];

  // full path edge (shortcut like 1-3)
  edges.push(`${path.start}-${path.end}`);

  // walk through the chain using r
  let current = path;

  while (current.r != null) {
    const next = current.r;

    // edge between consecutive nodes
    if (!edges.includes(`${current.start}-${next.start}`)) {
      console.log(`${current.start}-${next.start}`);
      edges.push(`${current.start}-${next.start}`);
    }

    current = next;
  }

  return edges;
}

/**
 * based on ids given check if path already exists in RBT
 * @param {*} a path 1
 * @param {*} b path 2
 * @returns 0 if equal othervise 1 or -1
 */
export function comparePath(a, b) {
  // Handle null l
  if (a.l == null && b.l != null) return -1;
  if (a.l != null && b.l == null) return 1;

  if (a.l != null && b.l != null) {
    if (a.l.id < b.l.id) return -1;
    if (a.l.id > b.l.id) return 1;
  }

  // Handle null r
  if (a.r == null && b.r != null) return -1;
  if (a.r != null && b.r == null) return 1;

  if (a.r != null && b.r != null) {
    if (a.r.id < b.r.id) return -1;
    if (a.r.id > b.r.id) return 1;
  }

  return 0;
}
