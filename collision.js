// Колізії AABB. p — позиція ніг гравця.
export function overlaps(p, r, h, b) {
  return p.x + r > b.min.x && p.x - r < b.max.x &&
         p.y + h > b.min.y && p.y < b.max.y &&
         p.z + r > b.min.z && p.z - r < b.max.z;
}
export const findHit = (p, r, h, boxes) => boxes.find(b => overlaps(p, r, h, b));
