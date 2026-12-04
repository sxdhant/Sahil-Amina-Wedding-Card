/**
 * A very small software renderer for flat-lay floral still lifes: orthographic
 * camera looking straight down, one soft key light, shadow map, screen-space
 * ambient occlusion and a transparent ground that only receives shadow.
 */

const norm = (v) => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / l, v[1] / l, v[2] / l]
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

export function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Build a mesh from a parametric surface. `fn(u, v)` returns
 * [x, y, z, r, g, b] for u in 0..1 and v in -1..1.
 */
export function surface(nu, nv, fn) {
  const verts = []
  const cols = []
  const idx = []
  for (let i = 0; i <= nu; i++) {
    for (let j = 0; j <= nv; j++) {
      const p = fn(i / nu, (j / nv) * 2 - 1)
      verts.push(p[0], p[1], p[2])
      cols.push(p[3], p[4], p[5])
    }
  }
  const at = (i, j) => i * (nv + 1) + j
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      idx.push(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j), at(i + 1, j + 1), at(i, j + 1))
    }
  }
  return { verts, cols, idx }
}

/** Rotate (x, then y, then z), scale and move a mesh. Returns a new mesh. */
export function place(mesh, { at = [0, 0, 0], rx = 0, ry = 0, rz = 0, s = 1 } = {}) {
  const [cx, sx] = [Math.cos(rx), Math.sin(rx)]
  const [cy, sy] = [Math.cos(ry), Math.sin(ry)]
  const [cz, sz] = [Math.cos(rz), Math.sin(rz)]
  const out = new Array(mesh.verts.length)
  for (let i = 0; i < mesh.verts.length; i += 3) {
    let x = mesh.verts[i] * s
    let y = mesh.verts[i + 1] * s
    let z = mesh.verts[i + 2] * s
    ;[y, z] = [y * cx - z * sx, y * sx + z * cx]
    ;[x, z] = [x * cy + z * sy, -x * sy + z * cy]
    ;[x, y] = [x * cz - y * sz, x * sz + y * cz]
    out[i] = x + at[0]
    out[i + 1] = y + at[1]
    out[i + 2] = z + at[2]
  }
  return { verts: out, cols: mesh.cols, idx: mesh.idx }
}

export const placeAll = (meshes, transform) => meshes.map((m) => place(m, transform))

function flatten(meshes) {
  let nv = 0
  let ni = 0
  for (const m of meshes) {
    nv += m.verts.length / 3
    ni += m.idx.length
  }
  const pos = new Float32Array(nv * 3)
  const col = new Float32Array(nv * 3)
  const nrm = new Float32Array(nv * 3)
  const idx = new Uint32Array(ni)
  let v = 0
  let k = 0
  for (const m of meshes) {
    pos.set(m.verts, v * 3)
    col.set(m.cols, v * 3)
    for (const i of m.idx) idx[k++] = i + v
    v += m.verts.length / 3
  }
  // Smooth vertex normals from face normals.
  for (let t = 0; t < ni; t += 3) {
    const a = idx[t] * 3
    const b = idx[t + 1] * 3
    const c = idx[t + 2] * 3
    const n = cross(
      [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]],
      [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]],
    )
    for (const i of [a, b, c]) {
      nrm[i] += n[0]
      nrm[i + 1] += n[1]
      nrm[i + 2] += n[2]
    }
  }
  return { pos, col, nrm, idx }
}

/** Fill triangles into a depth buffer, calling `write` for each visible sample. */
function rasterize(sx, sy, sz, idx, width, height, depth, write) {
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t]
    const b = idx[t + 1]
    const c = idx[t + 2]
    const area = (sx[b] - sx[a]) * (sy[c] - sy[a]) - (sy[b] - sy[a]) * (sx[c] - sx[a])
    if (Math.abs(area) < 1e-9) continue
    const x0 = Math.max(0, Math.floor(Math.min(sx[a], sx[b], sx[c])))
    const x1 = Math.min(width - 1, Math.ceil(Math.max(sx[a], sx[b], sx[c])))
    const y0 = Math.max(0, Math.floor(Math.min(sy[a], sy[b], sy[c])))
    const y1 = Math.min(height - 1, Math.ceil(Math.max(sy[a], sy[b], sy[c])))
    const inv = 1 / area
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5
        const w0 = ((sx[c] - sx[b]) * (py - sy[b]) - (sy[c] - sy[b]) * (px - sx[b])) * inv
        const w1 = ((sx[a] - sx[c]) * (py - sy[c]) - (sy[a] - sy[c]) * (px - sx[c])) * inv
        const w2 = 1 - w0 - w1
        if (w0 < -1e-5 || w1 < -1e-5 || w2 < -1e-5) continue
        const z = w0 * sz[a] + w1 * sz[b] + w2 * sz[c]
        const o = y * width + x
        if (z > depth[o]) {
          depth[o] = z
          if (write) write(o, a, b, c, w0, w1, w2)
        }
      }
    }
  }
}

/** Separable box blur, in place. */
function blur(buffer, width, height, radius) {
  const pass = (length, lines, index) => {
    const line = new Float32Array(length)
    for (let l = 0; l < lines; l++) {
      for (let i = 0; i < length; i++) line[i] = buffer[index(l, i)]
      let sum = 0
      for (let i = -radius; i <= radius; i++) sum += line[Math.min(length - 1, Math.max(0, i))]
      for (let i = 0; i < length; i++) {
        buffer[index(l, i)] = sum / (radius * 2 + 1)
        sum += line[Math.min(length - 1, i + radius + 1)] - line[Math.max(0, i - radius)]
      }
    }
  }
  pass(width, height, (y, x) => y * width + x)
  pass(height, width, (x, y) => y * width + x)
}

const spiral = (count) =>
  Array.from({ length: count }, (_, i) => {
    const r = Math.sqrt((i + 0.5) / count)
    const a = i * 2.399963
    return [r * Math.cos(a), r * Math.sin(a)]
  })

const PCF = spiral(14)
const AO = spiral(22)

/**
 * @returns {{ data: Buffer, width: number, height: number }} RGBA pixels
 */
export function render(meshes, options) {
  const {
    width,
    height,
    view, // world units across the image width
    ss = 2,
    light = [-0.55, 0.62, 0.56],
    groundShadow = 1,
    shadowTint = [0.36, 0.29, 0.22],
    exposure = 1,
  } = options
  const W = width * ss
  const H = height * ss
  const unit = W / view
  const { pos, col, nrm, idx } = flatten(meshes)
  const count = pos.length / 3

  const sx = new Float32Array(count)
  const sy = new Float32Array(count)
  const sz = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    sx[i] = pos[i * 3] * unit + W / 2
    sy[i] = H / 2 - pos[i * 3 + 1] * unit
    sz[i] = pos[i * 3 + 2]
  }

  const depth = new Float32Array(W * H).fill(-Infinity)
  const gn = new Float32Array(W * H * 3)
  const ga = new Float32Array(W * H * 3)
  rasterize(sx, sy, sz, idx, W, H, depth, (o, a, b, c, w0, w1, w2) => {
    for (let k = 0; k < 3; k++) {
      gn[o * 3 + k] = w0 * nrm[a * 3 + k] + w1 * nrm[b * 3 + k] + w2 * nrm[c * 3 + k]
      ga[o * 3 + k] = w0 * col[a * 3 + k] + w1 * col[b * 3 + k] + w2 * col[c * 3 + k]
    }
  })

  // Shadow map, seen from the light.
  const L = norm(light)
  const U = norm(cross([0, 0, 1], L))
  const V = cross(L, U)
  const SM = 1700
  const half = view * 0.85
  const smUnit = SM / (half * 2)
  const lx = new Float32Array(count)
  const ly = new Float32Array(count)
  const lz = new Float32Array(count)
  const dot = (i, a) => pos[i * 3] * a[0] + pos[i * 3 + 1] * a[1] + pos[i * 3 + 2] * a[2]
  for (let i = 0; i < count; i++) {
    lx[i] = (dot(i, U) + half) * smUnit
    ly[i] = (dot(i, V) + half) * smUnit
    lz[i] = dot(i, L)
  }
  const shadowMap = new Float32Array(SM * SM).fill(-Infinity)
  rasterize(lx, ly, lz, idx, SM, SM, shadowMap)

  const shadowAt = (x, y, z, radius, bias) => {
    const u = (x * U[0] + y * U[1] + z * U[2] + half) * smUnit
    const v = (x * V[0] + y * V[1] + z * V[2] + half) * smUnit
    const d = x * L[0] + y * L[1] + z * L[2]
    let hit = 0
    for (const [du, dv] of PCF) {
      const i = Math.round(u + du * radius * smUnit)
      const j = Math.round(v + dv * radius * smUnit)
      if (i >= 0 && j >= 0 && i < SM && j < SM && shadowMap[j * SM + i] > d + bias) hit++
    }
    return hit / PCF.length
  }

  const aoRadius = W * 0.022
  const groundRadius = W * 0.035
  const u = view / 10 // sizes below are written for a 10-unit view
  const out = new Float32Array(W * H * 4)
  const ground = new Float32Array(W * H)

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const o = y * W + x
      const wx = (x + 0.5 - W / 2) / unit
      const wy = (H / 2 - y - 0.5) / unit
      const turn = (((x * 7 + y * 13) % 16) / 16) * Math.PI * 2
      const ct = Math.cos(turn)
      const st = Math.sin(turn)

      if (depth[o] === -Infinity) {
        if (!groundShadow) continue
        const cast = shadowAt(wx, wy, 0, 0.22 * u, 0.02 * u)
        let contact = 0
        for (const [dx, dy] of AO) {
          const qx = Math.round(x + (dx * ct - dy * st) * groundRadius)
          const qy = Math.round(y + (dx * st + dy * ct) * groundRadius)
          if (qx < 0 || qy < 0 || qx >= W || qy >= H) continue
          const h = depth[qy * W + qx]
          if (h !== -Infinity) contact += Math.exp(-Math.max(0, h) / (0.7 * u)) * (1 - Math.hypot(dx, dy) * 0.5)
        }
        ground[o] = Math.min(0.5, (cast * 0.2 + (contact / AO.length) * 0.42) * groundShadow)
        continue
      }

      const z = depth[o]
      let nx = gn[o * 3]
      let ny = gn[o * 3 + 1]
      let nz = gn[o * 3 + 2]
      const len = Math.hypot(nx, ny, nz) || 1
      const flip = nz < 0 ? -1 : 1
      nx = (nx / len) * flip
      ny = (ny / len) * flip
      nz = (nz / len) * flip

      let occlusion = 0
      for (const [dx, dy] of AO) {
        const qx = Math.round(x + (dx * ct - dy * st) * aoRadius)
        const qy = Math.round(y + (dx * st + dy * ct) * aoRadius)
        if (qx < 0 || qy < 0 || qx >= W || qy >= H) continue
        const diff = depth[qy * W + qx] - z
        if (diff > 0.012 * u) occlusion += Math.min(1, diff / (0.34 * u)) * (diff > 1.4 * u ? 0.4 : 1)
      }
      const ao = Math.max(0.72, 1 - (occlusion / AO.length) * 0.52)

      const ndl = nx * L[0] + ny * L[1] + nz * L[2]
      const diffuse = Math.max(0, (ndl + 0.42) / 1.42)
      const shade = shadowAt(wx, wy, z, 0.07 * u, 0.045 * u)
      const sun = diffuse * (1 - shade * 0.55) * 0.4
      const sky = nz * 0.5 + 0.5
      // Warm bounce from below, near-neutral light from above.
      const ambient = [0.585 + 0.125 * sky, 0.545 + 0.145 * sky, 0.49 + 0.175 * sky]
      const key = [1.0, 0.965, 0.91]
      const px = o * 4
      for (let k = 0; k < 3; k++) {
        let c = ga[o * 3 + k] * (ambient[k] + key[k] * sun) * ao * exposure
        if (c > 0.92) c = 0.92 + 0.08 * (1 - Math.exp(-(c - 0.92) / 0.08))
        out[px + k] = c
      }
      out[px + 3] = 1
    }
  }

  blur(ground, W, H, Math.round(W * 0.006))
  blur(ground, W, H, Math.round(W * 0.006))
  for (let o = 0; o < W * H; o++) {
    if (depth[o] === -Infinity && ground[o] > 0.004) out.set([shadowTint[0], shadowTint[1], shadowTint[2], ground[o]], o * 4)
  }

  // Box-filter down to the output size with premultiplied alpha.
  const data = Buffer.alloc(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0
      let g = 0
      let b = 0
      let a = 0
      for (let j = 0; j < ss; j++) {
        for (let i = 0; i < ss; i++) {
          const o = ((y * ss + j) * W + x * ss + i) * 4
          const alpha = out[o + 3]
          r += out[o] * alpha
          g += out[o + 1] * alpha
          b += out[o + 2] * alpha
          a += alpha
        }
      }
      const o = (y * width + x) * 4
      if (a > 0) {
        data[o] = Math.min(255, Math.round((r / a) * 255))
        data[o + 1] = Math.min(255, Math.round((g / a) * 255))
        data[o + 2] = Math.min(255, Math.round((b / a) * 255))
        data[o + 3] = Math.min(255, Math.round((a / (ss * ss)) * 255))
      }
    }
  }
  return { data, width, height }
}
