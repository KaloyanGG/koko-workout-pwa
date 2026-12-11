const openNotes = new Set();
const $ = (selector) => document.querySelector(selector);
const names = ['Бутащи + бицепс', 'Дърпащи + трицепс', 'Цяло тяло'];
const exercises = window.EXERCISES;
const key = 'koko-workout-test-v3';

let state = {
  week: 3,
  group: 0,
  details: false,
  logs: {},
  notes: {},
  pending: {},
  baseline: {},
};

try {
  state = {
    ...state,
    ...JSON.parse(localStorage.getItem(key) || '{}'),
  };
} catch {}

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    notify('Не може да се запази на устройството');
  }
}

function notify(message) {
  $('#toast').textContent = message;
  $('#toast').classList.add('on');
  clearTimeout(notify.t);
  notify.t = setTimeout(() => {
    $('#toast').classList.remove('on');
  }, 1800);
}

function parse(raw, setCount) {
  const parts = String(raw || '')
    .replace(/[х×]/gi, 'x')
    .replace(/,/g, '.')
    .split('&');
  let kg = '';

  return Array.from({ length: setCount }, (_, index) => {
    const text = parts[index] || '';
    if (!text) {
      return ['', ''];
    }
    if (text.includes('x')) {
      const [weight, reps] = text.split('x');
      kg = weight;
      return [weight, reps];
    }
    if (/^\d+$/.test(text)) {
      return [kg, text];
    }
    return ['', ''];
  });
}

function entry(exercise) {
  const logKey = `${state.week}:${exercise.id}`;
  if (!state.logs[logKey]) {
    state.logs[logKey] = parse(
      exercise.history[state.week],
      exercise.sets,
    );
  }
  return state.logs[logKey];
}

function prev(exercise) {
  for (let week = state.week - 1; week >= 0; week--) {
    const logKey = `${week}:${exercise.id}`;
    if (week > 0 && state.logs[logKey]) {
      if (state.logs[logKey].some((pair) => pair.some(Boolean))) {
        return state.logs[logKey];
      }
      continue;
    }
    if (exercise.history[week]) {
      return parse(exercise.history[week], exercise.sets);
    }
  }
  return [];
}

function clean(value) {
  return value
    .replace(/[^\d.,]/g, '')
    .replace(',', '.');
}

function progress() {
  const groupExercises = exercises.filter(
    (exercise) => exercise.group === state.group,
  );
  const total = groupExercises.reduce(
    (count, exercise) => count + exercise.sets,
    0,
  );
  const done = groupExercises.reduce(
    (count, exercise) =>
      count + entry(exercise).filter((pair) => pair[1] !== '').length,
    0,
  );

  $('#progressText').textContent = `${done} / ${total} серии`;
  $('#percent').textContent = `${Math.round((100 * done) / total)}%`;
  $('#bar').style.width = `${(100 * done) / total}%`;
}

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function exerciseCard(exercise) {
  const card = make('article', 'exercise');
  const head = make('h3', '', exercise.name);
  card.append(head);

  const meta = make('div', 'meta');
  meta.append(
    make(
      'span',
      'chip target',
      `ЦЕЛ ${exercise.target} повт.`,
    ),
    make('span', 'chip', `${exercise.sets} серии`),
    make(
      'span',
      'chip',
      `RIR ${String(exercise.rir).replace(' в резерв', '')}`,
    ),
  );
  card.append(meta);

  const header = make('div', 'setHeader');
  ['СЕТ', 'ПРЕДИШНО', 'КГ', 'ПОВТ.'].forEach((label) => {
    header.append(make('span', '', label));
  });
  card.append(header);

  const values = entry(exercise);
  const history = prev(exercise);

  for (let index = 0; index < exercise.sets; index++) {
    const row = make('div', 'setRow');
    const previous = history[index] || ['', ''];
    let label = String(index + 1);
    if (exercise.name.includes('Топ сет')) {
      label = index === 0 ? 'Топ' : `Бек ${index}`;
    }

    row.append(
      make('span', 'setLabel', label),
      make(
        'span',
        'previous',
        previous.some(Boolean)
          ? previous[0] !== ''
            ? `${previous[0]}×${previous[1] || '—'}`
            : `${previous[1]} повт.`
          : '—',
      ),
    );

    for (let valueIndex = 0; valueIndex < 2; valueIndex++) {
      const input = make('input');
      input.type = 'text';
      input.inputMode = valueIndex === 0 ? 'decimal' : 'numeric';
      input.autocomplete = 'off';
      input.placeholder = '—';
      input.value = values[index][valueIndex];
      input.disabled = !ready;
      input.setAttribute(
        'aria-label',
        `${exercise.name} серия ${index + 1}`
          + (valueIndex === 0 ? ' килограми' : ' повторения'),
      );
      input.addEventListener('focus', () => input.select());
      input.addEventListener('input', () => {
        let value = clean(input.value);
        if (valueIndex === 1) {
          value = value.replace(/\./g, '');
        }
        input.value = value;
        values[index][valueIndex] = value;
        queue(exercise);
        save();
        progress();
        card.classList.toggle(
          'done',
          values.every((pair) => pair[1] !== ''),
        );
      });
      row.append(input);
    }
    card.append(row);
  }

  card.classList.toggle(
    'done',
    values.every((pair) => pair[1] !== ''),
  );

  const noteKey = `${state.week}:${exercise.id}`;
  const disclosure = make('details', 'noteDisclosure');
  disclosure.open = openNotes.has(noteKey);

  const summary = make(
    'summary',
    '',
    state.notes[noteKey] ? 'Бележка •' : 'Добави бележка',
  );
  disclosure.append(summary);
  disclosure.addEventListener('toggle', () => {
    if (disclosure.open) {
      openNotes.add(noteKey);
    } else {
      openNotes.delete(noteKey);
    }
  });

  const noteLabel = make('label', 'noteLabel', '');
  const note = make('textarea', 'note');
  note.rows = 2;
  note.placeholder = 'Добави бележка';
  note.value = state.notes[noteKey] || '';
  note.addEventListener('input', () => {
    state.notes[noteKey] = note.value;
    summary.textContent = note.value
      ? 'Бележка •'
      : 'Добави бележка';
    save();
  });

  noteLabel.append(note);
  disclosure.append(noteLabel);
  card.append(disclosure);

  return card;
}

function render() {
  const root = $('#cards');
  root.replaceChildren();
  $('#sessionTitle').textContent = names[state.group];
  $('#week').value = state.week;
  $('#nav').dataset.active = state.group;

  document.querySelectorAll('nav button').forEach((button) => {
    const selected = +button.dataset.group === state.group;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });

  const groupExercises = exercises.filter(
    (exercise) => exercise.group === state.group,
  );

  for (let index = 0; index < groupExercises.length; index++) {
    if (groupExercises[index].alt && groupExercises[index + 1]) {
      const pair = make('div', 'pair');
      pair.append(
        exerciseCard(groupExercises[index]),
        exerciseCard(groupExercises[++index]),
      );
      root.append(pair);
    } else {
      root.append(exerciseCard(groupExercises[index]));
    }
  }

  progress();
  save();
}

$('#week').addEventListener('change', (event) => {
  state.week = +event.target.value;
  render();
});

// Change the selected segment and its content in one update.
function switchWorkout(next) {
  if (next === state.group) {
    return;
  }

  const nav = $('#nav');
  // When the selector is sticky, return to the top of the exercise list
  // without animating the page itself or moving the selector off screen.
  const summary = $('.summary');
  const stickyTop = parseFloat(getComputedStyle(nav).top) || 0;
  const anchor =
    summary.getBoundingClientRect().bottom
    + window.scrollY
    + parseFloat(getComputedStyle(nav).marginTop)
    - stickyTop;
  if (window.scrollY > anchor + 1) {
    window.scrollTo(0, Math.max(0, anchor));
  }

  state.group = next;
  render();
}

$('#nav').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-group]');
  if (button) {
    switchWorkout(+button.dataset.group);
  }
});

let busy = false;
let timer;
let ready = false;

function status(value) {
  $('#syncStatus').textContent = value;
}

function serialize(values) {
  return values
    .map(([kg, reps]) => (kg ? `${kg}x${reps}` : reps))
    .join('&')
    .replace(/&+$/, '');
}

function queue(exercise) {
  const logKey = `${state.week}:${exercise.id}`;
  state.pending[logKey] = serialize(entry(exercise));
  status('Несинхронизирани промени');
  clearTimeout(timer);
  timer = setTimeout(sync, 850);
}

async function api(payload) {
  const response = await fetch('/api/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok || !data.ok) {
    throw Object.assign(new Error(data.error || 'Грешка'), {
      current: data.current,
    });
  }
  return data;
}

async function sync() {
  if (busy) {
    return;
  }

  busy = true;
  status('Синхронизиране…');

  try {
    const { rows } = await api({ action: 'read' });
    if (!Array.isArray(rows)) {
      throw Error('Невалидни данни');
    }

    for (const exercise of exercises) {
      const row = rows[exercise.id - 1];
      if (!row || row[0] !== exercise.name) {
        throw Error('Несъответствие на упражнения');
      }

      for (let week = 1; week <= 4; week++) {
        const logKey = `${week}:${exercise.id}`;
        const raw = String(row[week + 5] ?? '');
        exercise.history[week] = raw;

        if (!(logKey in state.pending)) {
          const parsed = parse(raw, exercise.sets);
          if (state.logs[logKey]) {
            state.logs[logKey].splice(
              0,
              state.logs[logKey].length,
              ...parsed,
            );
          } else {
            state.logs[logKey] = parsed;
          }
          state.baseline[logKey] = raw;
        } else if (!(logKey in state.baseline)) {
          state.baseline[logKey] = raw;
        }
      }
    }

    for (const [logKey, value] of Object.entries(state.pending)) {
      const [week, id] = logKey.split(':').map(Number);
      const exercise = exercises.find((item) => item.id === id);
      if (!exercise) {
        continue;
      }

      const current = String(rows[id - 1][week + 5] ?? '');
      if (current === value) {
        if (state.pending[logKey] === value) {
          delete state.pending[logKey];
        }
        state.baseline[logKey] = current;
        continue;
      }

      if (current !== state.baseline[logKey]) {
        throw Error('Конфликт: променено в таблицата');
      }

      const result = await api({
        action: 'write',
        row: id,
        week,
        name: exercise.name,
        value,
        expected: current,
      });
      state.baseline[logKey] = result.value;
      if (state.pending[logKey] === value) {
        delete state.pending[logKey];
      }
    }

    ready = true;
    save();
    if (!document.activeElement?.matches('input,textarea')) {
      render();
    }
    status(
      Object.keys(state.pending).length
        ? 'Чакащи промени'
        : 'Синхронизирано · тестова таблица',
    );
  } catch (error) {
    save();
    status(`Не е синхронизирано: ${error.message}`);
  } finally {
    busy = false;
  }
}

$('#sync').onclick = sync;
window.addEventListener('online', sync);
window.addEventListener('focus', () => {
  if (!document.activeElement?.matches('input,textarea')) {
    sync();
  }
});

render();
requestAnimationFrame(() => {
  $('#nav').classList.add('segment-ready');
});
sync();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
