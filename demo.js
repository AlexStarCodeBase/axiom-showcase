'use strict';

const rows = [...document.querySelectorAll('.file')];
const preview = document.querySelector('#preview');
const target = document.querySelector('#target');
const stage = document.querySelector('#stage');
const detail = document.querySelector('#detail');
const pinch = document.querySelector('#pinch');
const cancel = document.querySelector('#cancel');
const replay = document.querySelector('#replay');
const reset = document.querySelector('#reset');
const announcement = document.querySelector('#announcement');

const steps = {
  idle: ['READY TO POINT', 'Use your mouse, touch, or Tab and Enter to point at a sample file.', 'Pinch to lock'],
  pointed: ['FILE MAGNIFIED', 'Research folder. Pinch once to lock this file.', 'Pinch to lock'],
  locked: ['FILE LOCKED', 'Release before you confirm opening this file.', 'Release pinch'],
  released: ['READY TO CONFIRM', 'Pinch again to open the locked file, or use open palm to cancel.', 'Pinch again to open'],
  opened: ['OPENED IN DEMO', 'This sample represents the file AXIOM would open in TextEdit on a Mac.', 'Pinch to lock'],
  cancelled: ['ACTION CANCELLED', 'The preview is cleared. Choose a file to start again.', 'Pinch to lock'],
};

let state = 'idle';
let selected = '';
let playToken = 0;

function setState(next, announce = true) {
  state = next;
  const [label, description, pinchLabel] = steps[state];
  preview.dataset.state = state;
  stage.textContent = label;
  target.textContent = selected || 'Choose a file';
  detail.textContent = description;
  pinch.textContent = pinchLabel;
  pinch.disabled = !['pointed', 'locked', 'released'].includes(state);
  cancel.disabled = !['pointed', 'locked', 'released'].includes(state);
  for (const row of rows) {
    row.setAttribute('aria-pressed', String(row.dataset.file === selected));
    row.disabled = state === 'locked' || state === 'released';
  }
  if (announce) announcement.textContent = [label, selected, description].filter(Boolean).join('. ');
}

function point(file) {
  if (state === 'locked' || state === 'released') return;
  selected = file;
  setState('pointed');
}

function interruptReplay() {
  playToken += 1;
  replay.disabled = false;
}

for (const row of rows) {
  row.addEventListener('click', () => {
    interruptReplay();
    point(row.dataset.file);
  });
}

pinch.addEventListener('click', () => {
  interruptReplay();
  const next = { pointed: 'locked', locked: 'released', released: 'opened' }[state];
  if (next) setState(next);
});

cancel.addEventListener('click', () => {
  interruptReplay();
  selected = '';
  setState('cancelled');
});

reset.addEventListener('click', () => {
  interruptReplay();
  selected = '';
  setState('idle');
  rows[0].focus();
});

replay.addEventListener('click', async () => {
  const token = ++playToken;
  replay.disabled = true;
  selected = 'Review 02.txt';
  setState('pointed');
  for (const [next, delay] of [['locked', 950], ['released', 1000], ['opened', 1000]]) {
    await new Promise(resolve => setTimeout(resolve, delay));
    if (playToken !== token) return;
    setState(next);
  }
  replay.disabled = false;
});

setState('idle', false);
