(function() {
  const { renderMath, updateScore, markProgress } = familiarizer;

  // 6.1 & 7.1 Step-by-Step Unscramble Engine
  function initUnscramble(config) {
    let step = 0;
    const board = document.getElementById(config.boardId);
    const opts = document.getElementById(config.optsId);
    const cap = document.getElementById(config.capId);
    const fb = document.getElementById(config.fbId);

    function render() {
      board.innerHTML = '';
      config.steps.forEach((s, i) => {
        const cell = document.createElement('div');
        cell.className = 'proof-cell' + (i >= step ? ' empty' : '');
        cell.innerHTML = '<span class="proof-cell-num">' + (i + 1) + '</span><span>' + (i < step ? s.correct : 'Следующий шаг…') + '</span>';
        board.appendChild(cell);
      });
      opts.innerHTML = '';
      if (step >= config.steps.length) {
        cap.textContent = 'Готово! Все шаги собраны.';
        fb.className = 'feedback-line show ok';
        fb.textContent = 'Отлично! Цепочка собрана верно (+15 очков).';
        updateScore(15); markProgress(config.key);
        renderMath(board);
        return;
      }
      cap.textContent = 'Шаг ' + (step + 1) + ' из ' + config.steps.length + ': выберите правильную следующую строку';
      const cur = config.steps[step];
      cur.choices.forEach(ch => {
        const b = document.createElement('button');
        b.className = 'choice-row'; b.type = 'button';
        b.innerHTML = '<span>' + ch.text + '</span><svg class="choice-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><polyline points="9 18 15 12 9 6"/></svg>';
        b.addEventListener('click', () => {
          if (ch.ok) {
            step++; fb.className = 'feedback-line'; render();
          } else {
            b.classList.add('is-wrong');
            fb.className = 'feedback-line show err';
            fb.textContent = 'Ошибка: ' + ch.err;
          }
        });
        opts.appendChild(b);
      });
      renderMath(board); renderMath(opts);
    }
    document.getElementById(config.resetId).addEventListener('click', () => { step = 0; fb.className = 'feedback-line'; render(); });
    render();
  }

  initUnscramble({
    key: 'proof-unscramble',
    boardId: 'proofBoard', optsId: 'proofOptions', capId: 'proofStepCaption', fbId: 'fb-proof', resetId: 'resetProofBtn',
    steps: [
      {
        correct: 'Если $f = 0$, полагаем $y_f = 0$. Иначе $\\ker f$ — собственное замкнутое подпространство.',
        choices: [
          { text: 'Если $f = 0$, полагаем $y_f = 0$. Иначе $\\ker f$ — собственное замкнутое подпространство.', ok: true },
          { text: 'Полагаем $y_f = f(0)$ и завершаем доказательство.', ok: false, err: 'f(0) — это число 0, а не вектор из H.' },
          { text: 'Заменяем $\\mathcal{H}$ на конечномерное пространство.', ok: false, err: 'Теорема Рисса верна в любом гильбертовом пространстве.' }
        ]
      },
      {
        correct: 'Берём единичный вектор $e \\in (\\ker f)^\\perp$ и строим $u = f(x)e - f(e)x \\in \\ker f$.',
        choices: [
          { text: 'Берём произвольный $e \\in \\ker f$.', ok: false, err: 'На векторах из ядра f(e) = 0, и мы не сможем выразить f(x).' },
          { text: 'Берём единичный вектор $e \\in (\\ker f)^\\perp$ и строим $u = f(x)e - f(e)x \\in \\ker f$.', ok: true },
          { text: 'Применяем теорему Хана — Банаха к $e$.', ok: false, err: 'В гильбертовом пространстве достаточно ортогональности, Хан — Банах не нужен.' }
        ]
      },
      {
        correct: 'Из $\\langle u, e \\rangle = 0$ получаем $f(x) = \\langle x, \\overline{f(e)}\\,e \\rangle$, то есть $y_f = \\overline{f(e)}\\,e$.',
        choices: [
          { text: 'Из $\\langle u, e \\rangle = 0$ получаем $f(x) = \\langle x, \\overline{f(e)}\\,e \\rangle$, то есть $y_f = \\overline{f(e)}\\,e$.', ok: true },
          { text: 'Отсюда следует, что $f(x) = 0$ для всех $x$.', ok: false, err: 'f(e) ≠ 0, так как e ∉ ker f.' },
          { text: 'Значит $u = e$ для любого $x$.', ok: false, err: 'u ортогонален e, поэтому он не может быть равен e.' }
        ]
      }
    ]
  });

  initUnscramble({
    key: 'ex-unscramble',
    boardId: 'exBoard', optsId: 'exOptions', capId: 'exStepCaption', fbId: 'fb-ex', resetId: 'resetExBtn',
    steps: [
      {
        correct: 'По неравенству Коши — Буняковского $|f(x)| = |\\langle x, y \\rangle| \\le \\|x\\|\\|y\\|$, значит $\\|f\\| \\le \\|y\\|$.',
        choices: [
          { text: 'По неравенству Коши — Буняковского $|f(x)| = |\\langle x, y \\rangle| \\le \\|x\\|\\|y\\|$, значит $\\|f\\| \\le \\|y\\|$.', ok: true },
          { text: 'По неравенству треугольника $|f(x)| \\le \\|x\\| + \\|y\\|$.', ok: false, err: 'Сумма норм не даёт оценку для нормы линейного функционала.' },
          { text: 'Так как $f$ линеен, $\\|f\\| = 1$.', ok: false, err: 'Норма линейного функционала может быть любым неотрицательным числом.' }
        ]
      },
      {
        correct: 'Подставляя $x = y / \\|y\\|$ (при $y \\neq 0$), получаем $f(x) = \\|y\\|$, значит $\\|f\\| \\ge \\|y\\|$, и в итоге $\\|f\\| = \\|y\\|$.',
        choices: [
          { text: 'Подставляя $x = 0$, получаем $\\|f\\| = \\|y\\|$.', ok: false, err: 'При x = 0 обе части обращаются в 0.' },
          { text: 'Подставляя $x = y / \\|y\\|$ (при $y \\neq 0$), получаем $f(x) = \\|y\\|$, значит $\\|f\\| \\ge \\|y\\|$, и в итоге $\\|f\\| = \\|y\\|$.', ok: true },
          { text: 'Отсюда следует, что $y = 0$.', ok: false, err: 'Мы не предполагали, что функционал нулевой.' }
        ]
      }
    ]
  });
})();
