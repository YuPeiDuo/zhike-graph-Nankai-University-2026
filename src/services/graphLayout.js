/** 智课图谱 · 图谱布局：按 layer 列 + row 行计算节点坐标 */
export function computeGraphPositions(courses) {
  const colX = [85, 270, 470, 670, 865];
  const byLayer = {};
  const peList = [];
  courses.forEach((c) => {
    if (c.isPE) {
      peList.push(c);
      return;
    }
    if (!byLayer[c.layer]) byLayer[c.layer] = [];
    byLayer[c.layer].push(c);
  });
  const pos = {};
  Object.keys(byLayer).forEach((layerKey) => {
    const list = byLayer[layerKey].sort((a, b) => a.row - b.row);
    const l = Number(layerKey);
    const gapY = list.length >= 6 ? 82 : list.length >= 5 ? 92 : 108;
    const totalH = (list.length - 1) * gapY;
    const startY = Math.max(66, Math.round((520 - totalH) / 2));
    list.forEach((c, idx) => {
      pos[c.id] = { x: colX[l] || 85 + l * 195, y: startY + idx * gapY };
    });
  });
  peList
    .sort((a, b) => a.layer - b.layer)
    .forEach((c) => {
      pos[c.id] = { x: colX[c.layer] || 85 + c.layer * 195, y: 602 };
    });
  return pos;
}
