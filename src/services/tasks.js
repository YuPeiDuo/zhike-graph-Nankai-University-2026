/** 智课图谱 · 任务提醒业务逻辑 */
import { datePeriod } from './utils';

export function getTaskSummary(tasks, { courseFilter = 'all', filter = 'all' } = {}) {
  const filtered = tasks
    .filter((t) => {
      if (courseFilter !== 'all' && t.courseId !== courseFilter) return false;
      if (filter === 'week') return !t.done && datePeriod(t.dueDate, 'week');
      if (filter === 'month') return !t.done && datePeriod(t.dueDate, 'month');
      if (filter === 'done') return t.done;
      return true;
    })
    .sort(
      (a, b) =>
        Number(a.done) - Number(b.done) ||
        a.dueDate.localeCompare(b.dueDate) ||
        ({ high: 0, medium: 1, low: 2 })[a.priority] - ({ high: 0, medium: 1, low: 2 })[b.priority]
    );

  const weekCount = tasks.filter((t) => !t.done && datePeriod(t.dueDate, 'week')).length;
  const monthCount = tasks.filter((t) => !t.done && datePeriod(t.dueDate, 'month')).length;

  return { filtered, weekCount, monthCount };
}

/** 新增任务；返回空字符串表示成功 */
export function addTask(tasks, courses, { courseId, title, dueDate, priority, note }) {
  title = (title || '').trim();
  if (!title || !courses.some((c) => c.id === courseId)) return '请填写任务内容并选择有效课程';
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(dueDate) ||
    !Number.isFinite(Date.parse(dueDate)) ||
    new Date(dueDate).toISOString().slice(0, 10) !== dueDate
  ) {
    return '请选择有效截止日期';
  }
  if (!['high', 'medium', 'low'].includes(priority)) return '请选择有效优先级';
  let id = 't_' + Date.now();
  while (tasks.some((t) => t.id === id)) id += '_';
  tasks.unshift({ id, courseId, title, dueDate, priority, note: (note || '').trim(), done: false });
  return '';
}
