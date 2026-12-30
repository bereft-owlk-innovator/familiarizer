"use strict";
function renderProjection(t){
  footer("Поверните вектор до перпендикуляра.");
  $("exercise").innerHTML=rich(t.q)+String.raw`      <div class="geo-caption">Единичная сфера в $\mathcal{H}$ · $M$ — замкнутое подпространство · $P_M$ — ортогональная проекция</div>
      <div class="geo-stage">
        <div class="geo-svg-wrap">
          <svg id="geoSvg" viewBox="0 0 600 300" role="img" aria-label="Интерактивная схема единичной сферы и ортогональной проекции на подпространство M">
            <!-- Subspace M band -->
            <line id="subLine" x1="80" y1="150" x2="520" y2="150" stroke="var(--accent-teal)" stroke-width="14" stroke-opacity="0.18" stroke-linecap="round"/>
            <line id="subAxis" x1="80" y1="150" x2="520" y2="150" stroke="var(--accent-teal)" stroke-width="1.5"/>
            <!-- Unit Sphere -->
            <circle cx="300" cy="150" r="115" fill="none" stroke="var(--line-strong)" stroke-width="1.5"/>
            <!-- Drop perpendicular -->
            <line id="dropLine" x1="220" y1="230" x2="220" y2="150" stroke="var(--line-strong)" stroke-width="1.5" stroke-dasharray="5 4"/>
            <!-- Projection vector P_M x -->
            <line id="projVec" x1="300" y1="150" x2="220" y2="150" stroke="var(--plot-amber)" stroke-width="3" stroke-linecap="round"/>
            <circle id="projDot" cx="220" cy="150" r="4.5" fill="var(--plot-amber)"/>
            <!-- Vector x -->
            <line id="xVec" x1="300" y1="150" x2="220" y2="230" stroke="var(--accent-violet)" stroke-width="3" stroke-linecap="round"/>
            <circle id="xHandle" cx="220" cy="230" r="7" fill="var(--accent-violet)" stroke="#ffffff" stroke-width="2"/>
            <!-- Origin -->
            <circle cx="300" cy="150" r="3.5" fill="var(--ink-primary)"/>
            <!-- Labels -->
            <text id="lblX" x="202" y="246" font-size="14" font-style="italic" fill="var(--ink-primary)">x</text>
            <text id="lblProj" x="206" y="138" font-size="13" font-style="italic" fill="var(--plot-amber)">P_M x</text>
            <text x="485" y="136" font-size="13" font-weight="600" fill="var(--accent-teal)">M</text>
          </svg>
        </div>

        <div class="geo-controls">
          <div class="slider-group">
            <label for="angleSlider">Угол вектора $x$:</label>
            <input id="angleSlider" type="range" min="0" max="360" value="135">
            <span id="angleVal">135°</span>
          </div>
          <div class="geo-readout">
            <span>$\|x\| = 1.00$</span>
            <span id="projLen">$\|P_M x\| = 0.71$</span>
            <span id="distLen">$\|x - P_M x\| = 0.71$</span>
          </div>
          <button class="btn-secondary" id="geoHelpToggle" type="button">Что значат цвета?</button>
        </div>

        <div class="geo-help-box" id="geoHelpBox">
          <strong>Условная подсказка по схеме:</strong> фиолетовая стрелка — единичный вектор $x$; синяя полоса — замкнутое подпространство $M$; янтарная стрелка — ортогональная проекция $P_M x$; пунктир — вектор разности $x - P_M x \in M^\perp$. Когда угол равен $90^\circ$ или $270^\circ$, вектор $x$ перпендикулярен $M$ и проекция обращается в $0$.
        </div>

      </div>`;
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
    typesetLabels(document.querySelector(".geo-readout"));

    if (!geoSolved && (Math.abs(deg - 90) <= 3 || Math.abs(deg - 270) <= 3)) {
      geoSolved = true;
      record(t,t.q,deg+'°',true); complete(t,15); feedback(true,'Проекция равна нулю.');
    }
  }
  angleSlider.addEventListener('input', e => updateGeo(Number(e.target.value)));
  document.getElementById('geoHelpToggle').addEventListener('click', () => {
    document.getElementById('geoHelpBox').classList.toggle('show');
  });
  updateGeo(135);
}
