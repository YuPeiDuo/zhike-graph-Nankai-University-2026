/** 智课图谱 · 树状图谱布局：8 个学期列 + 通识/思政课程路径 */
export function computeCurriculumLayout(graph) {
  const columns = 8;
  const colX = Array.from({ length: columns }, (_, index) => 70 + index * 120);
  const main = Array.from({ length: columns }, () => []);
  const general = Array.from({ length: columns }, () => []);

  graph.items.forEach((item) => {
    const index = Math.min(columns - 1, Math.max(0, (Number(item.semester) || 1) - 1));
    (item.path === "general" ? general : main)[index].push(item);
  });

  const MAIN_START = 56;
  const MAIN_GAP = 66;
  const GENERAL_GAP = 50;
  const maxMain = Math.max(1, ...main.map((list) => list.length));
  const maxGeneral = Math.max(1, ...general.map((list) => list.length));
  const bandTop = MAIN_START + (maxMain - 1) * MAIN_GAP + 64;
  const generalStart = bandTop + 52;

  const positions = {};
  main.forEach((list, index) => {
    list.forEach((item, row) => {
      positions[item.id] = { x: colX[index], y: MAIN_START + row * MAIN_GAP, column: index, row };
    });
  });
  general.forEach((list, index) => {
    list.forEach((item, row) => {
      positions[item.id] = { x: colX[index], y: generalStart + row * GENERAL_GAP, column: index, row };
    });
  });

  return {
    positions,
    colX,
    bandTop,
    generalStart,
    width: colX[columns - 1] + 70,
    height: generalStart + (maxGeneral - 1) * GENERAL_GAP + 56
  };
}
