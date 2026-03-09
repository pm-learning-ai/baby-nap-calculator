const AGE_GROUPS = {
  '0-3m':   { wakeWindows: [60, 75, 75, 90],         napDuration: 60,  label: '0–3 months'   },
  '4-6m':   { wakeWindows: [90, 120, 120, 150],       napDuration: 75,  label: '4–6 months'   },
  '7-9m':   { wakeWindows: [150, 180, 210],           napDuration: 75,  label: '7–9 months'   },
  '10-12m': { wakeWindows: [180, 210, 240],           napDuration: 75,  label: '10–12 months' },
  '13-18m': { wakeWindows: [240, 300],                napDuration: 105, label: '13–18 months' },
};

function parseTimeToMinutes(str) {
  const [h, m] = str.split(':').map(Number);
  return h * 60 + m;
}

function formatTime(totalMinutes) {
  const wrapped = ((totalMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const h24 = Math.floor(wrapped / 60);
  const min = wrapped % 60;
  const period = h24 < 12 ? 'AM' : 'PM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const mm = String(min).padStart(2, '0');
  return `${h12}:${mm} ${period}`;
}

function buildSchedule(ageKey, wakeMins) {
  const { wakeWindows, napDuration } = AGE_GROUPS[ageKey];
  const naps = [];
  let cursor = wakeMins;

  for (let i = 0; i < wakeWindows.length; i++) {
    const napStart = cursor + wakeWindows[i];
    if (i < wakeWindows.length - 1) {
      const napEnd = napStart + napDuration;
      naps.push({ label: `Nap ${i + 1}`, start: napStart, end: napEnd, duration: napDuration });
      cursor = napEnd;
    } else {
      return { wakeTime: wakeMins, naps, bedtime: napStart };
    }
  }
}

function renderSchedule(schedule) {
  const list = document.getElementById('scheduleList');
  list.innerHTML = '';

  // Wake time row
  const wakeRow = document.createElement('div');
  wakeRow.className = 'row-wake';
  wakeRow.innerHTML = `
    <div class="row-label">Morning Wake</div>
    <div class="row-time">${formatTime(schedule.wakeTime)}</div>
  `;
  list.appendChild(wakeRow);

  // Nap cards
  schedule.naps.forEach((nap) => {
    const card = document.createElement('div');
    card.className = 'nap-card';
    card.innerHTML = `
      <div class="row-label">${nap.label}</div>
      <div class="row-time">${formatTime(nap.start)} – ${formatTime(nap.end)}</div>
      <div class="row-duration">${nap.duration} min</div>
    `;
    list.appendChild(card);
  });

  // Bedtime row
  const bedRow = document.createElement('div');
  bedRow.className = 'row-bed';
  bedRow.innerHTML = `
    <div class="row-label">Bedtime</div>
    <div class="row-time">${formatTime(schedule.bedtime)}</div>
  `;
  list.appendChild(bedRow);
}

function showError(msg) {
  const el = document.getElementById('errorMsg');
  el.textContent = msg;
  el.classList.add('visible');
}

function clearError() {
  const el = document.getElementById('errorMsg');
  el.textContent = '';
  el.classList.remove('visible');
}

function calculate() {
  clearError();

  const ageKey = document.getElementById('ageGroup').value;
  const wakeTimeStr = document.getElementById('wakeTime').value;

  if (!wakeTimeStr) {
    showError('Please enter a wake-up time.');
    return;
  }

  const wakeMins = parseTimeToMinutes(wakeTimeStr);
  const schedule = buildSchedule(ageKey, wakeMins);
  renderSchedule(schedule);

  const results = document.getElementById('results');
  results.classList.remove('hidden');

  // On mobile, scroll results into view
  if (window.innerWidth < 640) {
    results.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

document.getElementById('calcBtn').addEventListener('click', calculate);

document.querySelector('form').addEventListener('submit', (e) => {
  e.preventDefault();
  calculate();
});

document.getElementById('wakeTime').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') calculate();
});
