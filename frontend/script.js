// --- Utilities ---
const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => [...root.querySelectorAll(q)];

// --- Tabs ---
const tabBtns = $$('#weekTabs .tab');
const panes = $$('.tabpanes>section');
tabBtns.forEach(btn => btn.addEventListener('click', () => {
  tabBtns.forEach(b => b.classList.remove('active'));
  panes.forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  const id = btn.dataset.tab;
  $('#' + id).classList.add('active');
  localStorage.setItem('activeTab', id);
}));
const savedTab = localStorage.getItem('activeTab') || 'w1';
tabBtns.find(b => b.dataset.tab === savedTab)?.click();

// --- Week checklists ---
const weekData = {
  w1: [
    ['No porn for 7 days','Commit to a full reset.'],
    ['Masturbate 2–3× only','Avoid daily release.'],
    ['Practice Stop–Start','3 cycles per session, end only after cooldown.'],
    ['Breathe 4–6 throughout','In 4s, out 6s to calm the system.'],
    ['Track urges (0–10)','Notice without reacting.'],
  ],
  w2: [
    ['Add Squeeze Technique','Gently squeeze base 5–10s when urge spikes.'],
    ['Kegels 3×/day','10 reps per set.'],
    ['Masturbate every 2–3 days','Use imagination or audio/text only.'],
    ['Stop–Start 3–4 cycles','Build tolerance before orgasm.'],
    ['Journal after sessions','What helped? What triggered you?'],
  ],
  w3: [
    ['Stretch sessions to 15–20m','Slow strokes, position changes.'],
    ['Stay porn-free','Keep the reset strong.'],
    ['Breath + Body scan','Relax jaw, belly, thighs during arousal.'],
    ['Kegels 3×/day','Alternate fast and slow squeezes.'],
    ['Log control score','Rate control 1–10.'],
  ],
  w4: [
    ['1–2 mindful sessions','20–25m before climax.'],
    ['Visualization before touch','Prime calm, sensual imagery.'],
    ['Simulate partner focus','Imagine slowing, shifting attention to her pleasure.'],
    ['Kegels maintenance','10 reps × 2/day.'],
    ['Plan post-30 days','Rules for optional reintroducing porn without pairing to climax.'],
  ]
};

function renderChecklist(weekId) {
  const el = $('#' + weekId + 'list');
  el.innerHTML = '';
  const key = 'check_' + weekId;
  const state = JSON.parse(localStorage.getItem(key) || '{}');
  weekData[weekId].forEach(([label,hint],i) => {
    const id = weekId + '_' + i;
    const wrap = document.createElement('div');
    wrap.className = 'check-item';
    wrap.innerHTML = `
      <input type="checkbox" id="${id}"> 
      <label for="${id}">
        <strong>${label}</strong><br/>
        <span class="hint">${hint}</span>
      </label>`;
    const box = $('input', wrap);
    box.checked = !!state[id];
    box.addEventListener('change', () => {
      state[id] = box.checked;
      localStorage.setItem(key, JSON.stringify(state));
    });
    el.appendChild(wrap);
  });
}
['w1','w2','w3','w4'].forEach(renderChecklist);

// --- Urge slider live value ---
const urgeSlider = $('#urge');
const urgeValue = $('#urgeValue');
urgeSlider.addEventListener('input', () => {
  urgeValue.textContent = urgeSlider.value;
});

// --- Breathing circle ---
const breathCircle = $('#breathCircle');
const breathToggle = $('#breathToggle');
const breathReset = $('#breathReset');
let breathing = false, startTime = null;

breathToggle.addEventListener('click', () => {
  breathing = !breathing; 
  breathToggle.textContent = breathing ? 'Pause' : 'Start';
  breathCircle.classList.toggle('animate', breathing);
  if (breathing) startTime = Date.now();
  else if (startTime) saveBreathingLog();
});

breathReset.addEventListener('click', () => {
  breathing = false;
  breathCircle.classList.remove('animate');
  breathToggle.textContent = 'Start';
  if (startTime) saveBreathingLog();
});

async function saveBreathingLog() {
  const duration = Math.floor((Date.now() - startTime) / 1000);
  startTime = null;
  if (duration > 5) {
    await fetch('/api/breathing', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ duration })
    });
  }
}

// --- Stop–Start cycle trainer ---
let cycleTimer = null, phase = 'idle', cycles = 0;
const cycleStatus = $('#cycleStatus');
function setStatus(txt){ cycleStatus.textContent = txt; }
function startCycle() {
  clearInterval(cycleTimer); cycles = 0; phase = 'stim';
  setStatus('Stimulate 60s (1/3)');
  let secs = 60; 
  cycleTimer = setInterval(() => {
    secs--;
    cycleStatus.textContent = `${phase==='stim'? 'Stimulate':'Pause'} ${secs}s (${cycles+1}/3)`;
    if (secs <= 0) {
      if (phase === 'stim'){ phase='pause'; secs=30 }
      else { phase='stim'; cycles++; secs=60 }
      if (cycles >= 3 && phase === 'stim'){ 
        clearInterval(cycleTimer); 
        setStatus('Done · Cooldown'); 
        phase='idle'; 
      }
    }
  },1000);
}
$('#cycleStart').addEventListener('click', startCycle);
$('#cycleStop').addEventListener('click', () => {
  clearInterval(cycleTimer); setStatus('Idle'); phase='idle';
});

// --- Kegel trainer ---
const kegelStatus = $('#kegelStatus');
$('#kegelStart').addEventListener('click', () => {
  let count = 10; kegelStatus.textContent='Squeeze';
  const t = setInterval(() => {
    kegelStatus.textContent = (kegelStatus.textContent==='Squeeze')? 'Relax':'Squeeze';
    if (kegelStatus.textContent==='Relax') count--;
    if (count <= 0){ clearInterval(t); kegelStatus.textContent='Complete' }
  },1500);
});

// --- Visualization cards ---
const prompts = [
  ['Warm Shower Focus','Imagine warm water running over your shoulders and belly. Breathe slowly. Notice warmth spreading through chest, hips, and thighs. No rush, only comfort.'],
  ['Hands Exploration','Picture gentle hands tracing arms, neck, and lower back. Focus on tempo: slow, then slower. Soften jaw and belly.'],
  ['Sunset Blanket','You are on a blanket at dusk. A breeze. The sky glows. You savor closeness, cuddling, shared breaths in sync.'],
  ['Sound & Breath','Count breaths to 10, then start again. With each exhale, release tension in thighs and pelvis.'],
  ['Partner-Centered','Imagine you’re guiding a partner’s pleasure: pacing, pausing, smiling. Your control builds her arousal.'],
  ['Sensory Switch','Alternate attention: lips → neck → chest → hips → inner thighs. Each switch slows time and lowers urgency.'],
  ['Weighted Calm','Feel a gentle, warm weight over your pelvis and belly, grounding you. Urge becomes a wave you can surf.'],
  ['Slow Dance','A slow dance in low light. Bodies close, moving with the music. Your breath sets the rhythm.'],
];
const vizDeck = $('#vizCards');
prompts.forEach(([t,d]) => {
  const c = document.createElement('div'); 
  c.className='cardlet'; 
  c.innerHTML=`<h4>${t}</h4><p class="hint">${d}</p>`;
  vizDeck.appendChild(c);
});

// --- Journal (API) ---
const dt = $('#sessionDate');
dt.valueAsNumber = Date.now() - (new Date()).getTimezoneOffset()*60*1000;
const saveBtn = $('#saveNote'), viewLog = $('#viewLog'), clearLog = $('#clearLog');

saveBtn.addEventListener('click', async () => {
  const d = dt.value || new Date().toISOString().slice(0,10);
  const note = $('#notes').value.trim();
  const urge = $('#urge').value;
  await fetch('/api/journal', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ date:d, note, urge:Number(urge) })
  });
  $('#notes').value=''; 
  renderLog(); 
  alert('Saved');
});

async function renderLog() {
  const list = $('#logList');
  const res = await fetch('/api/journal');
  const log = await res.json();
  if (!log.length){ list.innerHTML='<p class="hint">No entries yet.</p>'; return }
  const rows = log.slice().reverse().map(x=>`
    <div class="check-item">
      <div>
        <strong>${x.date}</strong> · Urge ${x.urge}/10<br>
        <span class="hint">${x.note ? x.note.replace(/</g,'&lt;') : ''}</span>
      </div>
    </div>`).join('');
  list.innerHTML=rows;
}
renderLog();

viewLog.addEventListener('click', renderLog);
clearLog.addEventListener('click', async () => { 
  if(confirm('Clear all journal entries?')){ 
    await fetch('/api/journal',{method:'DELETE'}); 
    renderLog(); 
  }
});

// --- Export PDF ---
// --- Export progress --- //
$('#exportBtn').addEventListener('click', async () => {
  try {
    const res = await fetch('/api/export/pdf');
    if (!res.ok) throw new Error('Request failed');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'progress.pdf';
    a.click();
    URL.revokeObjectURL(url);
  } catch (err) {
    alert('❌ Failed to Export PDF');
    console.error(err);
  }
});

// --- Import JSON ---
$('#importBtn').addEventListener('click', () => $('#importFile').click());
$('#importFile').addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    if (data.activeTab) localStorage.setItem('activeTab', data.activeTab);
    if (data.checks) {
      Object.entries(data.checks).forEach(([wk, st]) => {
        localStorage.setItem('check_' + wk, JSON.stringify(st));
      });
    }
    alert('Progress imported! Refreshing...');
    location.reload();
  } catch (err) {
    alert('Import failed: ' + err.message);
  }
});
