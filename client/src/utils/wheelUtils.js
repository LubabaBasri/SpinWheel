export const WHEEL_COLORS = [
  '#7c3aed','#ec4899','#f59e0b','#10b981','#3b82f6',
  '#ef4444','#8b5cf6','#f472b6','#34d399','#60a5fa',
];

export function getWinnerFromAngle(angle, friends) {
  if (!friends || !friends.length) return null;
  const slice = (Math.PI * 2) / friends.length;
  let pointerAngle = 1.5 * Math.PI - angle;
  pointerAngle = ((pointerAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const idx = Math.floor(pointerAngle / slice) % friends.length;
  return friends[idx];
}