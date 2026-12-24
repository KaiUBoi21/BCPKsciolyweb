const boards = [...document.querySelectorAll('.board')];

// Both tournaments follow the Cedar Park calendar, regardless of the visitor's time zone.
const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Chicago' });
for (const board of boards) {
  const date = board.querySelector('time').dateTime;
  const days = (Date.parse(date) - Date.parse(today)) / 86400000;
  if (days < 0) continue;
  const division = board.querySelector('h3').textContent;
  document.getElementById('countdown').textContent = days === 0
    ? division + ' competes today'
    : days === 1 ? division + ' competes tomorrow' : days + ' days until ' + division;
  break;
}

const search = document.querySelector('.search input');
const count = document.getElementById('team-count');
const roster = document.getElementById('roster');
const expand = roster.querySelector('.expand');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// A second copy follows the first offscreen. Both divisions advance one row
// every 2.5 seconds, so their lines stay aligned even with different team counts.
for (const board of boards) {
  const body = board.querySelector('tbody');
  const copy = body.cloneNode(true);
  copy.removeAttribute('id');
  copy.setAttribute('aria-hidden', 'true');
  body.after(copy);
  board.style.setProperty('--teams', body.rows.length);
}

function updateRoster() {
  const query = search.value.trim().toLowerCase();
  const expanded = expand.getAttribute('aria-expanded') === 'true';
  const scrolling = !query && !expanded && !reducedMotion.matches;
  roster.classList.toggle('scrolling', scrolling);
  expand.hidden = !!query || reducedMotion.matches;
  expand.querySelector('span').textContent = expanded ? 'Back to scrolling roster' : 'View full roster';

  let total = 0;
  for (const board of boards) {
    let matches = 0;
    for (const row of board.querySelector('tbody').rows) {
      const text = [...row.cells].map(cell => cell.textContent).join(' ').toLowerCase();
      row.hidden = !text.includes(query);
      if (!row.hidden) matches++;
    }
    total += matches;
    board.querySelector('.no-match').hidden = matches > 0;
  }
  count.textContent = total + (total === 1 ? ' team' : ' teams');
}

expand.addEventListener('click', () => {
  const collapse = expand.getAttribute('aria-expanded') === 'true';
  expand.setAttribute('aria-expanded', String(!collapse));
  updateRoster();
  roster.scrollIntoView({ block: 'start' });
});

search.parentElement.hidden = false;
search.addEventListener('input', updateRoster);
reducedMotion.addEventListener('change', updateRoster);
updateRoster();
