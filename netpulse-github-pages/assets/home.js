// All sounds are synthesized locally. Nothing plays until the visitor opts in.
const sound = document.querySelector('#sound');
const AudioEngine = window.AudioContext || window.webkitAudioContext;
let audio;
let audible = false;

function note(hz, seconds, delay = 0, end = hz, wave = 'square') {
  if (!audible || !audio) return;
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const volume = audio.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(hz, start);
  osc.frequency.exponentialRampToValueAtTime(end, start + seconds);
  volume.gain.setValueAtTime(.0001, start);
  volume.gain.linearRampToValueAtTime(.046, start + .009);
  volume.gain.exponentialRampToValueAtTime(.0001, start + seconds);
  osc.connect(volume).connect(audio.destination);
  osc.start(start);
  osc.stop(start + seconds);
}

if (AudioEngine) {
  sound.hidden = false;
  sound.addEventListener('click', async () => {
    try {
      audio ??= new AudioEngine();
      if (audio.state !== 'running') await audio.resume();
      audible = !audible;
      sound.setAttribute('aria-pressed', String(audible));
      sound.title = audible ? 'Turn sound off' : 'Turn sound on';
      note(659, .16);
      note(988, .21, .08);
    } catch {
      sound.hidden = true;
    }
  });
}

const trigger = document.querySelector('#surprise');
const headline = document.querySelector('h1');
const caption = document.querySelector('main p');
const computer = document.querySelector('#computer');
const goose = document.querySelector('#goose');
const joke = document.querySelector('#punchline').content;
const original = [headline.textContent, caption.textContent, trigger.textContent];
const punchline = ['h1', 'p', 'span'].map(tag => joke.querySelector(tag).textContent);

trigger.hidden = false;
trigger.addEventListener('click', () => {
  const reveal = goose.hidden;
  computer.hidden = reveal;
  goose.hidden = !reveal;
  [headline.textContent, caption.textContent, trigger.textContent] = reveal ? punchline : original;
  if (reveal) {
    note(370, .38, 0, 180, 'sawtooth');
    note(540, .32, .025, 285);
    note(410, .42, .23, 155, 'sawtooth');
    note(630, .37, .25, 250);
  } else {
    note(784, .16);
    note(523, .19, .09);
  }
});
