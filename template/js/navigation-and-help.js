(function() {
  const { renderMath } = familiarizer;

  // View switching (Index <-> Adapter)
  function showView(name) {
    document.getElementById('viewIndex').classList.toggle('active', name === 'index');
    document.getElementById('viewAdapter').classList.toggle('active', name === 'adapter');
    document.getElementById('navIndex').classList.toggle('active', name === 'index');
    document.getElementById('navAdapter').classList.toggle('active', name === 'adapter');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  document.getElementById('navIndex').addEventListener('click', () => showView('index'));
  document.getElementById('btnHome').addEventListener('click', () => showView('index'));
  document.getElementById('navAdapter').addEventListener('click', () => showView('adapter'));
  document.getElementById('backToIndexBtn').addEventListener('click', () => showView('index'));
  document.querySelectorAll('.open-adapter-btn').forEach(btn => {
    btn.addEventListener('click', () => showView('adapter'));
  });

  // Help Aside toggle & tabs
  const aside = document.getElementById('helpAside');
  document.getElementById('toggleAsideBtn').addEventListener('click', () => aside.classList.toggle('collapsed'));
  document.getElementById('closeAsideBtn').addEventListener('click', () => aside.classList.add('collapsed'));
  document.querySelectorAll('.aside-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.aside-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.aside-pane').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.atab).classList.add('active');
    });
  });

  // Section Sub-tabs
  document.querySelectorAll('.subtabs').forEach(group => {
    const btns = group.querySelectorAll('.subtab');
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        btns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const section = group.closest('.section');
        section.querySelectorAll('.subtab-panel').forEach(p => p.classList.remove('active'));
        document.getElementById(btn.dataset.tab).classList.add('active');
        renderMath(section);
      });
    });
  });

  // Conditional Glossary Tooltips
  const GLOSSARY = {
    'closed-op': { title: 'Замкнутый оператор', text: 'Оператор T замкнут, если из x_n → x и Tx_n → y следует x ∈ D(T) и Tx = y. Неограниченный дифференциальный оператор может быть замкнутым.' },
    'hahn-banach': { title: 'Теорема Хана — Банаха', text: 'Позволяет продолжить ограниченный линейный функционал с подпространства на всё нормированное пространство с сохранением нормы.' },
    'orth-comp': { title: 'Ортогональное дополнение M⊥', text: 'Множество всех векторов x ∈ H, для которых ⟨x, m⟩ = 0 при всех m ∈ M. Если M замкнуто, то H = M ⊕ M⊥.' }
  };
  const tip = document.getElementById('tooltipPop');
  function showTip(el, key) {
    const data = GLOSSARY[key];
    if (!data) return;
    tip.innerHTML = '<strong>' + data.title + '</strong>' + data.text;
    const rect = el.getBoundingClientRect();
    tip.style.left = Math.min(window.innerWidth - 316, Math.max(12, rect.left)) + 'px';
    tip.style.top = Math.max(12, rect.top - 84) + 'px';
    tip.classList.add('visible');
  }
  function hideTip() { tip.classList.remove('visible'); }
  document.addEventListener('mouseover', e => {
    const t = e.target.closest('.term');
    if (t) showTip(t, t.dataset.term);
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest('.term')) hideTip();
  });
})();
