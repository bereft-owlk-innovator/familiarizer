(function() {
  const { updateScore, markProgress } = familiarizer;

  // 4. Gap-Fill with Word Bank (Click + Drag)
  const slots = document.querySelectorAll('.gap-slot');
  const chips = document.querySelectorAll('.bank-chip');
  let draggedVal = null;

  chips.forEach(chip => {
    chip.addEventListener('dragstart', e => {
      draggedVal = chip.dataset.val;
      e.dataTransfer.setData('text/plain', draggedVal);
    });
    chip.addEventListener('click', () => {
      const emptySlot = Array.from(slots).find(s => !s.dataset.val);
      if (emptySlot) {
        emptySlot.textContent = chip.dataset.val;
        emptySlot.dataset.val = chip.dataset.val;
        emptySlot.classList.add('filled');
      }
    });
  });

  slots.forEach(slot => {
    slot.addEventListener('dragover', e => e.preventDefault());
    slot.addEventListener('drop', e => {
      e.preventDefault();
      const val = e.dataTransfer.getData('text/plain') || draggedVal;
      if (val) {
        slot.textContent = val;
        slot.dataset.val = val;
        slot.classList.add('filled');
        slot.classList.remove('ok', 'err');
      }
    });
    slot.addEventListener('click', () => {
      slot.textContent = '…';
      delete slot.dataset.val;
      slot.classList.remove('filled', 'ok', 'err');
    });
  });

  document.getElementById('checkGapsBtn').addEventListener('click', () => {
    let allOk = true;
    slots.forEach(s => {
      if (s.dataset.val === s.dataset.ans) {
        s.classList.add('ok'); s.classList.remove('err');
      } else {
        s.classList.add('err'); s.classList.remove('ok'); allOk = false;
      }
    });
    const fb = document.getElementById('fb-gaps');
    if (allOk) {
      fb.className = 'feedback-line show ok';
      fb.textContent = 'Все пропуски заполнены верно! +10 очков.';
      updateScore(10); markProgress('gaps');
    } else {
      fb.className = 'feedback-line show err';
      fb.textContent = 'Есть неточности — нажмите на красный пропуск, чтобы заменить карточку.';
    }
  });
  document.getElementById('resetGapsBtn').addEventListener('click', () => {
    slots.forEach(s => { s.textContent = '…'; delete s.dataset.val; s.classList.remove('filled', 'ok', 'err'); });
    document.getElementById('fb-gaps').className = 'feedback-line';
  });
})();
