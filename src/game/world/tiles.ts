/**
 * Tile numbers. A tile of the charted square is y * size + x, as it always was. The sea between the square and the
 * ice wall (the ring) has coordinates below 0 or from `size` up; its tiles are numbered after the square, so no
 * number, plot id or coordinate the server knows ever changes. The per-tile arrays of a World hold both.
 */

/** Open sea, in tiles, between each edge of the charted square and the ice wall. The disk's radius is size / 2 + this. */
export const RIM_SEA = 110;

/** How many tile numbers a world with the ring has. */
export const tileCount = (n: number) => n * n + (n + 2 * RIM_SEA) ** 2;

/** Is this tile outside the charted square? */
export const inRing = (n: number, t: number) => t >= n * n;

export const tileX = (n: number, t: number) => (t < n * n ? t % n : ((t - n * n) % (n + 2 * RIM_SEA)) - RIM_SEA);
export const tileY = (n: number, t: number) => (t < n * n ? Math.floor(t / n) : Math.floor((t - n * n) / (n + 2 * RIM_SEA)) - RIM_SEA);

/** The number of the tile at (x, y), or -1 beyond the ring. */
export function tileAt(n: number, x: number, y: number): number {
  if (x >= 0 && y >= 0 && x < n && y < n) return y * n + x;
  if (x < -RIM_SEA || y < -RIM_SEA || x >= n + RIM_SEA || y >= n + RIM_SEA) return -1;
  return n * n + (y + RIM_SEA) * (n + 2 * RIM_SEA) + x + RIM_SEA;
}

/** Is the tile at (x, y) on the disk, inside the ice wall? */
export const onDisk = (n: number, x: number, y: number) => Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) <= n / 2 + RIM_SEA;
