(function() {
  const { renderMath, updateScore, markProgress } = familiarizer;

  // 5. Geometric Intuition Interactive SVG
  const angleSlider = document.getElementById('angleSlider');
  const geoSvg = document.getElementById('geoSvg');
  let geoSolved = false;

  function updateGeo(deg) {
    const rad = (deg * Math.PI) / 180;
    const cx = 300, cy = 150, R = 115;
    const x = cx + R * Math.cos(rad);
    const y = cy + R * Math.sin(rad);
    const px = x, py = cy;

    document.getElementById('xVec').setAttribute('x2', x);
    document.getElementById('xVec').setAttribute('y2', y);
    document.getElementById('xHandle').setAttribute('cx', x);
    document.getElementById('xHandle').setAttribute('cy', y);
    document.getElementById('dropLine').setAttribute('x1', x);
    document.getElementById('dropLine').setAttribute('y1', y);
    document.getElementById('dropLine').setAttribute('x2', px);
    document.getElementById('dropLine').setAttribute('y2', py);
    document.getElementById('projVec').setAttribute('x2', px);
    document.getElementById('projDot').setAttribute('cx', px);
    document.getElementById('lblX').setAttribute('x', x + (x < cx ? -18 : 10));
    document.getElementById('lblX').setAttribute('y', y + (y < cy ? -8 : 16));
    document.getElementById('lblProj').setAttribute('x', px - 14);

    const projL = Math.abs(Math.cos(rad)).toFixed(2);
    const distL = Math.abs(Math.sin(rad)).toFixed(2);
    document.getElementById('angleVal').textContent = Math.round(deg) + '°';
    document.getElementById('projLen').innerHTML = '$\\|P_M x\\| = ' + projL + '$';
    document.getElementById('distLen').innerHTML = '$\\|x - P_M x\\| = ' + distL + '$';
    renderMath(document.querySelector('.geo-readout'));

    if (!geoSolved && (Math.abs(deg - 90) <= 3 || Math.abs(deg - 270) <= 3)) {
      geoSolved = true;
      updateScore(15); markProgress('geo');
      const fb = document.getElementById('fb-geo');
      fb.className = 'feedback-line show ok';
      fb.textContent = 'Точно! При этом угле x ⊥ M, проекция P_M x = 0, а расстояние до M максимально (+15 очков).';
    }
  }
  angleSlider.addEventListener('input', e => updateGeo(Number(e.target.value)));
  document.getElementById('geoHelpToggle').addEventListener('click', () => {
    document.getElementById('geoHelpBox').classList.toggle('show');
  });
  updateGeo(135);
})();
