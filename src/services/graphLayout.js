/** 智课图谱 · 树状图谱布局：8 个学期列，课程按添加顺序从上到下排列 */
export function computeCurriculumLayout(graph) {
  const columns = 8;
  const colX = Array.from({ length: columns }, (_, index) => 70 + index * 120);
  const bySemester = Array.from({ length: columns }, () => []);

  graph.items.forEach((item) => {
    const index = Math.min(columns - 1, Math.max(0, (Number(item.semester) || 1) - 1));
    bySemester[index].push(item);
  });

  const START = 56;
  const GAP = 74;
  const maxCount = Math.max(0, ...bySemester.map((list) => list.length));
  const positions = {};

  bySemester.forEach((list, index) => {
    list.forEach((item, row) => {
      positions[item.id] = { x: colX[index], y: START + row * GAP, column: index, row };
    });
  });

  return {
    positions,
    colX,
    width: colX[columns - 1] + 70,
    height: maxCount ? START + (maxCount - 1) * GAP + 64 : 260
  };
}
