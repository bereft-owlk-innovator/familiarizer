(function() {
  const { updateScore, markProgress, getScore } = familiarizer;

  // Hint Ladders (strictly sequential)
  document.querySelectorAll('[data-ladder-btn]').forEach(btn => {
    const name = btn.dataset.ladderBtn;
    const list = document.querySelector('[data-ladder="' + name + '"]');
    const items = list.querySelectorAll('.ladder-item');
    let opened = 0;
    btn.addEventListener('click', () => {
      if (opened < items.length) {
        items[opened].classList.add('open');
        opened++;
        updateScore(-10);
        if (opened >= items.length) {
          btn.disabled = true;
          btn.textContent = 'Все подсказки открыты';
        }
      }
    });
  });

  // Save free answers
  document.getElementById('saveProofAnswer').addEventListener('click', () => {
    const fb = document.getElementById('fb-proof-free');
    fb.className = 'feedback-line show ok';
    fb.textContent = 'Ответ сохранён. Вы можете выгрузить его в TXT для проверки через LLM.';
    markProgress('proof-free');
  });
  document.getElementById('saveExAnswer').addEventListener('click', () => {
    const fb = document.getElementById('fb-ex-free');
    fb.className = 'feedback-line show ok';
    fb.textContent = 'Ответ сохранён. Нажмите «Экспорт в TXT» для получения промпта проверки.';
    markProgress('ex-free');
  });

  // Export Free Answers as TXT with LLM Evaluation Prompt
  function exportTXT(e) {
    if (e) e.preventDefault();
    const a1 = (document.getElementById('proofFreeAnswer').value || '').trim() || '[Ответ не заполнен]';
    const a2 = (document.getElementById('exFreeAnswer').value || '').trim() || '[Ответ не заполнен]';
    const content = [
      '=== ПРОМПТ ДЛЯ ПРОВЕРКИ (LLM) ===',
      'Ты — строгий, но доброжелательный преподаватель функционального анализа (по учебнику Рида и Саймона, Том 1).',
      'Проверь свободные ответы студента на корректность, полноту и математическую строгость. Укажи, где рассуждение верно, а где есть пробел, не выдавая сразу полное решение, если есть мелкая неточность.',
      '',
      '--- Вопрос 1 (Теорема Рисса: единственность) ---',
      'Вопрос: Объясните своими словами, почему вектор y_f в теореме Рисса единственен.',
      'Ответ студента: ' + a1,
      '',
      '--- Вопрос 2 (Упражнение: нормировка) ---',
      'Вопрос: Почему в доказательстве достаточно рассмотреть функционалы с ||f|| <= 1?',
      'Ответ студента: ' + a2,
      '',
      'Текущий счёт в адаптере Фамилиаризатор: ' + getScore() + ' очков.'
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'familiarizator-riesz-answers.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
  document.querySelectorAll('.export-txt-btn').forEach(b => b.addEventListener('click', exportTXT));
})();
