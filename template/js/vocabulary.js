(function() {
  const { renderMath, updateScore, markProgress } = familiarizer;

  // 1.1 Symbol Flip Cards
  const CARDS = [
    { f: '$\\ell_2$', b: 'Пространство квадратично суммируемых последовательностей: $\\sum_{n=1}^\\infty |x_n|^2 < \\infty$.' },
    { f: '$\\|\\cdot\\|_\\infty$', b: 'Супремум-норма (существенный супремум): $\\|f\\|_\\infty = \\operatorname{ess\\,sup} |f(x)|$.' },
    { f: '$\\mathcal{H}^*$', b: 'Сопряжённое пространство всех непрерывных линейных функционалов $f: \\mathcal{H} \\to \\mathbb{C}$.' }
  ];
  let cardIdx = 0;
  const symbolCard = document.getElementById('symbolCard');
  function renderCard() {
    symbolCard.classList.remove('flipped');
    document.getElementById('cardFront').innerHTML = CARDS[cardIdx].f;
    document.getElementById('cardBack').innerHTML = CARDS[cardIdx].b;
    document.getElementById('cardCounter').textContent = 'Карточка ' + (cardIdx + 1) + ' из ' + CARDS.length;
    renderMath(symbolCard);
  }
  symbolCard.addEventListener('click', () => {
    symbolCard.classList.toggle('flipped');
    markProgress('card');
  });
  document.getElementById('prevCard').addEventListener('click', () => { cardIdx = (cardIdx - 1 + CARDS.length) % CARDS.length; renderCard(); });
  document.getElementById('nextCard').addEventListener('click', () => { cardIdx = (cardIdx + 1) % CARDS.length; renderCard(); });

  // Single-choice Quizzes
  document.querySelectorAll('.choices[data-quiz]').forEach(group => {
    const qid = group.dataset.quiz;
    const fb = document.getElementById('fb-' + qid);
    group.querySelectorAll('.choice-row').forEach(row => {
      row.addEventListener('click', () => {
        if (group.dataset.solved === '1') return;
        const ok = row.dataset.correct === 'true';
        group.querySelectorAll('.choice-row').forEach(r => r.classList.remove('is-wrong', 'is-correct'));
        if (ok) {
          row.classList.add('is-correct');
          group.dataset.solved = '1';
          updateScore(10);
          markProgress(qid);
          if (fb) {
            fb.className = 'feedback-line show ok';
            fb.textContent = 'Верно! +10 очков.';
          }
        } else {
          row.classList.add('is-wrong');
          // Conditional help: highlight any glossary terms in this panel
          const terms = group.closest('.panel').querySelectorAll('.term');
          terms.forEach(t => t.classList.add('highlight-pulse'));
          if (fb) {
            fb.className = 'feedback-line show err';
            fb.textContent = 'Не совсем. Попробуйте ещё раз — при необходимости наведите на подчёркнутые термины.';
          }
        }
      });
    });
  });

  // 1.5 Match Pairs (2 rounds)
  const PAIR_ROUNDS = [
    [
      { l: '$\\langle x, y \\rangle$', r: 'Скалярное произведение' },
      { l: '$\\ker f$', r: 'Ядро функционала' },
      { l: '$M^\\perp$', r: 'Ортогональное дополнение' }
    ],
    [
      { l: '$P_M x$', r: 'Ортогональная проекция на $M$' },
      { l: '$\\|f\\|$', r: 'Норма функционала $\\sup_{\\|x\\|=1} |f(x)|$' },
      { l: '$y / \\|y\\|$', r: 'Нормированный единичный вектор' }
    ]
  ];
  let pairRound = 0, selLeft = null, matchedCount = 0;
  function renderPairs() {
    const grid = document.getElementById('matchGrid');
    const data = PAIR_ROUNDS[pairRound];
    document.getElementById('pairRoundLabel').textContent = 'Раунд ' + (pairRound + 1) + ' из 2';
    matchedCount = 0; selLeft = null;
    const rightShuffled = [...data].sort(() => Math.random() - 0.5);
    grid.innerHTML = '<div class="match-col" id="mLeft"></div><div class="match-col" id="mRight"></div>';
    const leftCol = grid.querySelector('#mLeft');
    const rightCol = grid.querySelector('#mRight');
    data.forEach((item, i) => {
      const b = document.createElement('button');
      b.className = 'match-btn'; b.type = 'button'; b.dataset.idx = i; b.innerHTML = item.l;
      b.addEventListener('click', () => {
        if (b.classList.contains('matched')) return;
        leftCol.querySelectorAll('.match-btn').forEach(x => x.classList.remove('selected'));
        b.classList.add('selected'); selLeft = { idx: i, btn: b };
      });
      leftCol.appendChild(b);
    });
    rightShuffled.forEach(item => {
      const origIdx = data.indexOf(item);
      const b = document.createElement('button');
      b.className = 'match-btn'; b.type = 'button'; b.innerHTML = item.r;
      b.addEventListener('click', () => {
        if (!selLeft || b.classList.contains('matched')) return;
        if (selLeft.idx === origIdx) {
          selLeft.btn.classList.remove('selected');
          selLeft.btn.classList.add('matched');
          b.classList.add('matched');
          selLeft = null; matchedCount++;
          if (matchedCount === data.length) {
            const fb = document.getElementById('fb-pairs');
            if (pairRound === 0) {
              fb.className = 'feedback-line show ok';
              fb.textContent = 'Раунд 1 пройден! Переходим ко 2-му раунду…';
              setTimeout(() => { pairRound = 1; fb.className = 'feedback-line'; renderPairs(); }, 900);
            } else {
              fb.className = 'feedback-line show ok';
              fb.textContent = 'Отлично! Оба раунда пройдены (+15 очков).';
              updateScore(15); markProgress('pairs');
            }
          }
        } else {
          b.classList.add('flash-err');
          setTimeout(() => b.classList.remove('flash-err'), 350);
        }
      });
      rightCol.appendChild(b);
    });
    renderMath(grid);
  }
  renderPairs();

  // 1.6 Clickable Proof Text
  document.querySelectorAll('.frag').forEach(f => {
    f.addEventListener('click', () => {
      document.querySelectorAll('.frag').forEach(x => x.classList.remove('active'));
      f.classList.add('active');
      const box = document.getElementById('fragExplain');
      box.textContent = f.dataset.explain;
      markProgress('click-proof');
    });
  });
})();
