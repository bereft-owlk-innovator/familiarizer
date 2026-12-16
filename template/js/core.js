const familiarizer = (function() {
  let score = 100;
  let completedTasks = new Set();
  const TOTAL_TASKS = 10;

  function renderMath(root) {
    if (window.renderMathInElement) {
      renderMathInElement(root || document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }
  }

  function updateScore(delta) {
    score = Math.max(0, score + delta);
    ['scoreNum', 'finalScore', 'indexScore'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = score;
    });
  }

  function markProgress(key) {
    if (!completedTasks.has(key)) {
      completedTasks.add(key);
      const pct = Math.min(100, 12 + Math.round((completedTasks.size / TOTAL_TASKS) * 88));
      document.getElementById('progressFill').style.width = pct + '%';
      document.getElementById('progressText').textContent = 'Прогресс ' + pct + '%';
    }
  }

  // Initial KaTeX pass
  window.addEventListener('DOMContentLoaded', () => renderMath(document.body));
  window.addEventListener('load', () => renderMath(document.body));

  return { renderMath, updateScore, markProgress, getScore: () => score };
})();
