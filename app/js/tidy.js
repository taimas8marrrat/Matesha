/* Cleans generated task text: no "1x", "+ 0", "^1"; and a "typical mistake" equal to the right answer is dropped. */
(function (root) {
  const C = typeof module !== 'undefined' ? require('./core.js') : root.Core;
  const fix = s => s
    .replace(/\s*[+−-]\s*0(?:[a-zA-Zα-ω]\w*|(?![\d.,]))/g, '')
    .replace(/(^|[^\d.,\w])1(?=[a-zA-Zα-ω])/g, '$1')
    .replace(/\^1(?![\d.,])/g, '');
  const deep = v => (typeof v === 'string' ? fix(v) : Array.isArray(v) ? v.map(deep) : v);
  function tidy(task) {
    if (!task) return task;
    if (task.q !== undefined) task.q = deep(task.q);
    if (Array.isArray(task.steps)) task.steps = deep(task.steps);
    if (Array.isArray(task.parts)) task.parts = task.parts.map(p => ({ ...p, q: deep(p.q) }));
    if (Array.isArray(task.wrong) && task.type !== 'choice') task.wrong = task.wrong.filter(([v]) => { try { return !C.check(task, v); } catch (e) { return true; } });
    return task;
  }
  if (typeof module !== 'undefined') module.exports = { tidy, fix }; else root.Tidy = { tidy, fix };
})(this);
