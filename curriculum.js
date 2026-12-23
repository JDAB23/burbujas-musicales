/* ==================== MUSICAL BUBBLES — CONSERVATORY CURRICULUM ENGINE ====================
 * Exact enharmonic spelling (sharps & flats on their true diatonic staff lines/spaces),
 * real Treble (𝄞) & Bass (𝄢) key signatures, piano fingerings (RH/LH), and 4 progressive stages:
 *   Stage 1: Pentachords (18 exercises, alternating Treble ascending & Bass descending from Middle C)
 *   Stage 2: Scales (18 exercises, alternating Bass & Treble, Natural / Harmonic minor option)
 *   Stage 3: Broken 7th Arpeggios (18 exercises, Treble from Fmaj7 & Bass descending from Dm7)
 *   Stage 4: Harmonic Intervals (12 exercises, simultaneous 3rds -> 4ths -> 5ths -> 6ths -> 7ths -> 8ths)
 * ============================================================================================ */

const LETTER_TO_PC = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 };
const LETTER_TO_STEP = { C:0, D:1, E:2, F:3, G:4, A:5, B:6 };
const STEP_TO_LETTER = ['C','D','E','F','G','A','B'];
const ACC_OFFSET = { '':0, '#':1, 'b':-1 };

const LETTER_COLORS = {
  C: '#ff5c8a',
  D: '#ff9838',
  E: '#f4b400',
  F: '#43c465',
  G: '#3d9df3',
  A: '#9b59d0',
  B: '#ff6fb5'
};

// Standard order of sharps & flats and their canonical staff positions in Treble & Bass clefs
const SHARP_ORDER = ['F','C','G','D','A','E','B'];
const FLAT_ORDER  = ['B','E','A','D','G','C','F'];

const KEYSIG_POSITIONS = {
  treble: {
    sharp: ['F5','C5','G5','D5','A4','E5','B4'],
    flat:  ['B4','E5','A4','D5','G4','C5','F4']
  },
  bass: {
    sharp: ['F3','C3','G3','D3','A2','E3','B2'],
    flat:  ['B2','E3','A2','D3','G2','C3','F2']
  }
};

function parseNoteToken(token, finger = null) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(token.trim());
  if (!m) throw new Error('Invalid note token: ' + token);
  const letter = m[1];
  const accidental = m[2];
  const octave = parseInt(m[3], 10);
  const midi = (octave + 1) * 12 + LETTER_TO_PC[letter] + ACC_OFFSET[accidental];
  const step = (octave + 1) * 7 + LETTER_TO_STEP[letter];
  const accGlyph = accidental === '#' ? '♯' : accidental === 'b' ? '♭' : '';
  const shortLabel = letter + accGlyph;
  const fullLabel = letter + accGlyph + octave;
  return {
    token,
    letter,
    accidental,
    accGlyph,
    octave,
    midi,
    pc: ((midi % 12) + 12) % 12,
    step,
    shortLabel,
    fullLabel,
    color: LETTER_COLORS[letter],
    sharp: accidental !== '',
    finger
  };
}

function stepFromName(token) {
  return parseNoteToken(token).step;
}

const CLEF_INFO = {
  treble: {
    id: 'treble',
    symbol: '𝄞',
    name: 'Treble Clef',
    shortName: '𝄞 Treble',
    hand: 'Right Hand',
    line1Note: 'E4',
    line1Step: stepFromName('E4') // 37
  },
  bass: {
    id: 'bass',
    symbol: '𝄢',
    name: 'Bass Clef',
    shortName: '𝄢 Bass',
    hand: 'Left Hand',
    line1Note: 'G2',
    line1Step: stepFromName('G2') // 25
  }
};

function makeKeySig(type, count) {
  if (!type || count === 0) return { type: 'none', count: 0, letters: {}, label: '0 ♯/♭' };
  const list = (type === 'sharp' ? SHARP_ORDER : FLAT_ORDER).slice(0, count);
  const letters = {};
  const acc = type === 'sharp' ? '#' : 'b';
  list.forEach(l => { letters[l] = acc; });
  return {
    type,
    count,
    letters,
    label: count + (type === 'sharp' ? '♯' : '♭')
  };
}

// Compute what accidental glyph should be drawn inline next to a bubble given display mode ('inline' | 'keysig')
function getDisplayedAccidental(note, keySig, accidentalMode) {
  if (accidentalMode === 'inline') {
    return note.accGlyph; // '' | '♯' | '♭'
  }
  // Key signature mode: only draw accidental if it differs from the key signature!
  const ksAcc = (keySig && keySig.letters && keySig.letters[note.letter]) || '';
  if (note.accidental === ksAcc) return '';
  if (note.accidental === '') return '♮';
  return note.accGlyph;
}

function buildNotes(tokens, fingers) {
  return tokens.map((t, i) => parseNoteToken(t, fingers ? fingers[i] : null));
}

/* ==================== STAGE 1: PENTACHORDS (18 Exercises, Alternating 𝄞 ↑ & 𝄢 ↓) ==================== */
const TREBLE_PENTACHORDS = [
  { title:'C Major',  tokens:['C4','D4','E4','F4','G4'],       ks:makeKeySig('none',0),  goal:12 },
  { title:'D Major',  tokens:['D4','E4','F#4','G4','A4'],      ks:makeKeySig('sharp',2), goal:14 },
  { title:'E minor',  tokens:['E4','F#4','G4','A4','B4'],      ks:makeKeySig('sharp',1), goal:14 },
  { title:'F minor',  tokens:['F4','G4','Ab4','Bb4','C5'],     ks:makeKeySig('flat',4),  goal:15 },
  { title:'G minor',  tokens:['G4','A4','Bb4','C5','D5'],      ks:makeKeySig('flat',2),  goal:15 },
  { title:'A Major',  tokens:['A4','B4','C#5','D5','E5'],      ks:makeKeySig('sharp',3), goal:16 },
  { title:'B Major',  tokens:['B4','C#5','D#5','E5','F#5'],    ks:makeKeySig('sharp',5), goal:16 },
  { title:'C minor',  tokens:['C5','D5','Eb5','F5','G5'],      ks:makeKeySig('flat',3),  goal:18 },
  { title:'D♭ Major', tokens:['Db5','Eb5','F5','Gb5','Ab5'],   ks:makeKeySig('flat',5),  goal:18 }
];

const BASS_PENTACHORDS = [
  { title:'F Major',  tokens:['F3','G3','A3','Bb3','C4'],      ks:makeKeySig('flat',1),  goal:12 },
  { title:'E minor',  tokens:['E3','F#3','G3','A3','B3'],      ks:makeKeySig('sharp',1), goal:14 },
  { title:'D Major',  tokens:['D3','E3','F#3','G3','A3'],      ks:makeKeySig('sharp',2), goal:14 },
  { title:'C minor',  tokens:['C3','D3','Eb3','F3','G3'],      ks:makeKeySig('flat',3),  goal:15 },
  { title:'B minor',  tokens:['B2','C#3','D3','E3','F#3'],     ks:makeKeySig('sharp',2), goal:15 },
  { title:'A Major',  tokens:['A2','B2','C#3','D3','E3'],      ks:makeKeySig('sharp',3), goal:16 },
  { title:'G minor',  tokens:['G2','A2','Bb2','C3','D3'],      ks:makeKeySig('flat',2),  goal:16 },
  { title:'F minor',  tokens:['F2','G2','Ab2','Bb2','C3'],     ks:makeKeySig('flat',4),  goal:18 },
  { title:'E♭ Major', tokens:['Eb2','F2','G2','Ab2','Bb2'],    ks:makeKeySig('flat',3),  goal:18 }
];

const STAGE1_EXERCISES = [];
for (let i = 0; i < TREBLE_PENTACHORDS.length; i++) {
  const t = TREBLE_PENTACHORDS[i];
  STAGE1_EXERCISES.push({
    id: `p_${i * 2 + 1}`,
    stage: 1,
    num: `${i * 2 + 1}`,
    clef: 'treble',
    kind: 'pentachord',
    title: `${t.title} Pentachord`,
    subtitle: `${t.tokens[0]}–${t.tokens[4]} • ${t.ks.label}`,
    keySig: t.ks,
    goal: t.goal,
    spawnMs: Math.max(1550, 2250 - i * 75),
    showOctave: false,
    notes: buildNotes(t.tokens, [1, 2, 3, 4, 5])
  });
  const b = BASS_PENTACHORDS[i];
  STAGE1_EXERCISES.push({
    id: `p_${i * 2 + 2}`,
    stage: 1,
    num: `${i * 2 + 2}`,
    clef: 'bass',
    kind: 'pentachord',
    title: `${b.title} Pentachord`,
    subtitle: `${b.tokens[0]}–${b.tokens[4]} • ${b.ks.label}`,
    keySig: b.ks,
    goal: b.goal,
    spawnMs: Math.max(1550, 2250 - i * 75),
    showOctave: false,
    notes: buildNotes(b.tokens, [5, 4, 3, 2, 1])
  });
}

/* ==================== STAGE 2: SCALES (18 Exercises, Alternating 𝄢 & 𝄞 from Sheet) ==================== */
const SCALE_SPECS = [
  // Pairs alternating Bass & Treble following the handwritten curriculum top-to-bottom!
  { clef:'bass',   title:'B Major (from B2)',    tokens:['B2','C#3','D#3','E3','F#3','G#3','A#3','B3'],  fingers:[4,3,2,1,4,3,2,1], ks:makeKeySig('sharp',5), minorKind:'none' },
  { clef:'treble', title:'C Major Scale',        tokens:['C4','D4','E4','F4','G4','A4','B4','C5'],       fingers:[1,2,3,1,2,3,4,5], ks:makeKeySig('none',0),  minorKind:'none' },
  { clef:'bass',   title:'C minor Scale',        tokens:['C3','D3','Eb3','F3','G3','Ab3','Bb3','C4'],    harmonicTokens:['C3','D3','Eb3','F3','G3','Ab3','B3','C4'], fingers:[5,4,3,2,1,3,2,1], ks:makeKeySig('flat',3), minorKind:'optional' },
  { clef:'treble', title:'D Major Scale',        tokens:['D4','E4','F#4','G4','A4','B4','C#5','D5'],     fingers:[1,2,3,1,2,3,4,5], ks:makeKeySig('sharp',2), minorKind:'none' },
  { clef:'bass',   title:'E♭ Major Scale',       tokens:['Eb3','F3','G3','Ab3','Bb3','C4','D4','Eb4'],   fingers:[3,2,1,4,3,2,1,3], ks:makeKeySig('flat',3),  minorKind:'none' },
  { clef:'treble', title:'E♭ Major Scale',       tokens:['Eb4','F4','G4','Ab4','Bb4','C5','D5','Eb5'],   fingers:[3,1,2,3,4,1,2,3], ks:makeKeySig('flat',3),  minorKind:'none' },
  { clef:'bass',   title:'F minor Scale',        tokens:['F2','G2','Ab2','Bb2','C3','Db3','Eb3','F3'],   harmonicTokens:['F2','G2','Ab2','Bb2','C3','Db3','E3','F3'], fingers:[5,4,3,2,1,3,2,1], ks:makeKeySig('flat',4), minorKind:'optional' },
  { clef:'treble', title:'F minor Scale',        tokens:['F4','G4','Ab4','Bb4','C5','Db5','Eb5','F5'],   harmonicTokens:['F4','G4','Ab4','Bb4','C5','Db5','E5','F5'], fingers:[1,2,3,4,1,2,3,4], ks:makeKeySig('flat',4), minorKind:'optional' },
  { clef:'bass',   title:'G minor Scale',        tokens:['G2','A2','Bb2','C3','D3','Eb3','F3','G3'],     harmonicTokens:['G2','A2','Bb2','C3','D3','Eb3','F#3','G3'], fingers:[5,4,3,2,1,3,2,1], ks:makeKeySig('flat',2), minorKind:'optional' },
  { clef:'treble', title:'G minor Scale',        tokens:['G4','A4','Bb4','C5','D5','Eb5','F5','G5'],     harmonicTokens:['G4','A4','Bb4','C5','D5','Eb5','F#5','G5'], fingers:[1,2,3,1,2,3,4,5], ks:makeKeySig('flat',2), minorKind:'optional' },
  { clef:'bass',   title:'A Harmonic Minor',     tokens:['A2','B2','C3','D3','E3','F3','G#3','A3'],      fingers:[5,4,3,2,1,3,2,1], ks:makeKeySig('none',0),  minorKind:'alwaysHarmonic' },
  { clef:'treble', title:'A Harmonic Minor',     tokens:['A4','B4','C5','D5','E5','F5','G#5','A5'],      fingers:[1,2,3,1,2,3,4,5], ks:makeKeySig('none',0),  minorKind:'alwaysHarmonic' },
  { clef:'bass',   title:'B♭ Major Scale',       tokens:['Bb2','C3','D3','Eb3','F3','G3','A3','Bb3'],    fingers:[3,2,1,4,3,2,1,2], ks:makeKeySig('flat',2),  minorKind:'none' },
  { clef:'treble', title:'B♭ Major Scale',       tokens:['Bb4','C5','D5','Eb5','F5','G5','A5','Bb5'],    fingers:[4,1,2,3,1,2,3,4], ks:makeKeySig('flat',2),  minorKind:'none' },
  { clef:'bass',   title:'C Major Scale',        tokens:['C3','D3','E3','F3','G3','A3','B3','C4'],       fingers:[5,4,3,2,1,3,2,1], ks:makeKeySig('none',0),  minorKind:'none' },
  { clef:'treble', title:'B Major Scale',        tokens:['B4','C#5','D#5','E5','F#5','G#5','A#5','B5'],  fingers:[1,2,3,1,2,3,4,5], ks:makeKeySig('sharp',5), minorKind:'none' },
  { clef:'bass',   title:'D Major Scale',        tokens:['D2','E2','F#2','G2','A2','B2','C#3','D3'],     fingers:[5,4,3,2,1,3,2,1], ks:makeKeySig('sharp',2), minorKind:'none' },
  { clef:'treble', title:'C minor Scale',        tokens:['C4','D4','Eb4','F4','G4','Ab4','Bb4','C5'],    harmonicTokens:['C4','D4','Eb4','F4','G4','Ab4','B4','C5'], fingers:[1,2,3,1,2,3,4,5], ks:makeKeySig('flat',3), minorKind:'optional' }
];

const STAGE2_EXERCISES = SCALE_SPECS.map((s, idx) => ({
  id: `s_${idx + 1}`,
  stage: 2,
  num: `${idx + 1}`,
  clef: s.clef,
  kind: 'scale',
  title: s.title,
  subtitle: `${s.tokens[0]}–${s.tokens[7]} • ${s.ks.label}`,
  keySig: s.ks,
  minorKind: s.minorKind,
  naturalTokens: s.tokens,
  harmonicTokens: s.harmonicTokens || s.tokens,
  fingers: s.fingers,
  goal: 18,
  spawnMs: Math.max(1450, 1950 - idx * 25),
  showOctave: false,
  notes: buildNotes(s.tokens, s.fingers)
}));

/* ==================== STAGE 3: BROKEN 7TH ARPEGGIOS (18 Exercises, 𝄞 from Fmaj7 & 𝄢 ↓ from Dm7) ==================== */
const TREBLE_ARPEGGIOS = [
  { title:'F Maj7',  tokens:['F4','A4','C5','E5'],       ks:makeKeySig('flat',1)  }, // All white keys!
  { title:'C Maj7',  tokens:['C4','E4','G4','B4'],       ks:makeKeySig('none',0)  }, // All white keys (from sheet)
  { title:'D Maj7',  tokens:['D4','F#4','A4','C#5'],     ks:makeKeySig('sharp',2) }, // From sheet
  { title:'E♭ Maj7', tokens:['Eb4','G4','Bb4','D5'],     ks:makeKeySig('flat',3)  }, // From sheet
  { title:'F min7',  tokens:['F4','Ab4','C5','Eb5'],     ks:makeKeySig('flat',4)  }, // From sheet
  { title:'G♭7',     tokens:['Gb4','Bb4','Db5','Fb5'],   ks:makeKeySig('flat',6)  }, // From sheet (Fb5!)
  { title:'A♭ Maj7', tokens:['Ab4','C5','Eb5','G5'],     ks:makeKeySig('flat',4)  }, // From sheet
  { title:'B7',      tokens:['B4','D#5','F#5','A5'],     ks:makeKeySig('sharp',5) }, // From sheet (A natural!)
  { title:'C min7',  tokens:['C5','Eb5','G5','Bb5'],     ks:makeKeySig('flat',3)  }  // From sheet
];

const BASS_ARPEGGIOS = [
  { title:'D min7',  tokens:['D3','F3','A3','C4'],       ks:makeKeySig('none',0)  }, // All white keys incl. Middle C4!
  { title:'C Maj7',  tokens:['C3','E3','G3','B3'],       ks:makeKeySig('none',0)  }, // 1 step down (top B3)
  { title:'B7',      tokens:['B2','D#3','F#3','A3'],     ks:makeKeySig('sharp',5) }, // 1 step down (top A3)
  { title:'A♭ Maj7', tokens:['Ab2','C3','Eb3','G3'],     ks:makeKeySig('flat',4)  }, // 1 step down (top G3)
  { title:'G min7',  tokens:['G2','Bb2','D3','F3'],      ks:makeKeySig('flat',2)  }, // 1 step down (top F3)
  { title:'F min7',  tokens:['F2','Ab2','C3','Eb3'],     ks:makeKeySig('flat',4)  }, // 1 step down (top Eb3)
  { title:'E♭ Maj7', tokens:['Eb2','G2','Bb2','D3'],     ks:makeKeySig('flat',3)  }, // 1 step down (top D3)
  { title:'D Maj7',  tokens:['D2','F#2','A2','C#3'],     ks:makeKeySig('sharp',2) }, // 1 step down (top C#3)
  { title:'C min7',  tokens:['C2','Eb2','G2','Bb2'],     ks:makeKeySig('flat',3)  }  // 1 step down (top Bb2)
];

const STAGE3_EXERCISES = [];
for (let i = 0; i < TREBLE_ARPEGGIOS.length; i++) {
  const t = TREBLE_ARPEGGIOS[i];
  STAGE3_EXERCISES.push({
    id: `a_${i * 2 + 1}`,
    stage: 3,
    num: `${i * 2 + 1}`,
    clef: 'treble',
    kind: 'arpeggio',
    title: `${t.title} Broken 7th`,
    subtitle: `${t.tokens.join(' ')}`,
    keySig: t.ks,
    goal: 18,
    spawnMs: Math.max(1450, 1950 - i * 50),
    showOctave: false,
    notes: buildNotes(t.tokens, [1, 2, 3, 5])
  });
  const b = BASS_ARPEGGIOS[i];
  STAGE3_EXERCISES.push({
    id: `a_${i * 2 + 2}`,
    stage: 3,
    num: `${i * 2 + 2}`,
    clef: 'bass',
    kind: 'arpeggio',
    title: `${b.title} Broken 7th`,
    subtitle: `${b.tokens.join(' ')}`,
    keySig: b.ks,
    goal: 18,
    spawnMs: Math.max(1450, 1950 - i * 50),
    showOctave: false,
    notes: buildNotes(b.tokens, [5, 3, 2, 1])
  });
}

/* ==================== STAGE 4: HARMONIC INTERVALS (12 Exercises, Simultaneous 3rds -> 8ths) ==================== */
// Build diatonic pool for Treble (C4..A5) and Bass (E2..C4) with realistic intervals including selected sharps/flats
const TREBLE_INTERVAL_POOL = ['C4','D4','E4','F4','G4','A4','B4','C5','D5','E5','F5','G5','A5'];
const BASS_INTERVAL_POOL   = ['E2','F2','G2','A2','B2','C3','D3','E3','F3','G3','A3','B3','C4'];

const INTERVAL_NAMES = [
  { size:3, label:'3rds',          rhFingers:[1,3], lhFingers:[3,1] },
  { size:4, label:'4ths',          rhFingers:[1,4], lhFingers:[4,1] },
  { size:5, label:'5ths',          rhFingers:[1,5], lhFingers:[5,1] },
  { size:6, label:'6ths',          rhFingers:[1,5], lhFingers:[5,1] },
  { size:7, label:'7ths',          rhFingers:[1,5], lhFingers:[5,1] },
  { size:8, label:'Octaves (8ths)',rhFingers:[1,5], lhFingers:[5,1] }
];

function buildIntervalPairs(poolTokens, intervalSize, fingers) {
  const stepDiff = intervalSize - 1;
  const pairs = [];
  for (let i = 0; i + stepDiff < poolTokens.length; i++) {
    const low = parseNoteToken(poolTokens[i], fingers[0]);
    const high = parseNoteToken(poolTokens[i + stepDiff], fingers[1]);
    pairs.push([low, high]);
  }
  return pairs;
}

const STAGE4_EXERCISES = [];
INTERVAL_NAMES.forEach((iv, idx) => {
  const tPairs = buildIntervalPairs(TREBLE_INTERVAL_POOL, iv.size, iv.rhFingers);
  const tNotes = TREBLE_INTERVAL_POOL.map(tok => parseNoteToken(tok));
  STAGE4_EXERCISES.push({
    id: `i_${idx * 2 + 1}`,
    stage: 4,
    num: `${idx * 2 + 1}`,
    clef: 'treble',
    kind: 'interval',
    intervalSize: iv.size,
    title: `Harmonic ${iv.label}`,
    subtitle: `Simultaneous ${iv.label} • C4–A5`,
    keySig: makeKeySig('none', 0),
    goal: 12,
    spawnMs: 2600,
    showOctave: iv.size === 8,
    notes: tNotes,
    pairs: tPairs
  });

  const bPairs = buildIntervalPairs(BASS_INTERVAL_POOL, iv.size, iv.lhFingers);
  const bNotes = BASS_INTERVAL_POOL.map(tok => parseNoteToken(tok));
  STAGE4_EXERCISES.push({
    id: `i_${idx * 2 + 2}`,
    stage: 4,
    num: `${idx * 2 + 2}`,
    clef: 'bass',
    kind: 'interval',
    intervalSize: iv.size,
    title: `Harmonic ${iv.label}`,
    subtitle: `Simultaneous ${iv.label} • E2–C4`,
    keySig: makeKeySig('none', 0),
    goal: 12,
    spawnMs: 2600,
    showOctave: iv.size === 8,
    notes: bNotes,
    pairs: bPairs
  });
});

const CURRICULUM_STAGES = [
  { id: 1, name: 'Stage 1: Pentachords',      icon: '🎹', desc: 'Expanding outward from Middle C (𝄞 ↑ & 𝄢 ↓)', exercises: STAGE1_EXERCISES },
  { id: 2, name: 'Stage 2: Scales',           icon: '🎼', desc: 'Major, Natural & Harmonic Minor scales',        exercises: STAGE2_EXERCISES },
  { id: 3, name: 'Stage 3: Broken 7th Chords',icon: '✨', desc: 'Random 7th arpeggios for sight-reading',        exercises: STAGE3_EXERCISES },
  { id: 4, name: 'Stage 4: Harmonic Intervals',icon:'🤝', desc: 'Simultaneous 3rds, 4ths, 5ths, 6ths, 7ths & 8ths', exercises: STAGE4_EXERCISES }
];

const ALL_EXERCISES = [
  ...STAGE1_EXERCISES,
  ...STAGE2_EXERCISES,
  ...STAGE3_EXERCISES,
  ...STAGE4_EXERCISES
];

function getExerciseById(id) {
  return ALL_EXERCISES.find(e => e.id === id) || ALL_EXERCISES[0];
}

// Resolve active notes for an exercise respecting the Teacher's Minor Scale setting
function getExerciseNotes(ex, minorScaleMode = 'natural') {
  if (ex.kind === 'scale' && ex.minorKind === 'optional') {
    const toks = minorScaleMode === 'harmonic' ? ex.harmonicTokens : ex.naturalTokens;
    return buildNotes(toks, ex.fingers);
  }
  return ex.notes;
}

// Build a continuous piano keyboard spanning from the lowest C (or note) to highest note of an exercise
function getPianoRangeForExercise(ex, minorScaleMode = 'natural') {
  const notes = getExerciseNotes(ex, minorScaleMode);
  const midis = notes.map(n => n.midi);
  let minMidi = Math.min(...midis);
  let maxMidi = Math.max(...midis);
  // Ensure at least 8 semitones and start/end on a white key for clean keyboard layout
  const isBlack = m => [1,3,6,8,10].includes(((m % 12) + 12) % 12);
  if (isBlack(minMidi)) minMidi--;
  if (isBlack(maxMidi)) maxMidi++;
  while (maxMidi - minMidi < 7) maxMidi++;
  if (isBlack(maxMidi)) maxMidi++;

  // Map preferred label & color from exercise's spelled notes (so flats show as Bb/Eb/Db on keys!)
  const byMidi = new Map();
  notes.forEach(n => { if (!byMidi.has(n.midi)) byMidi.set(n.midi, n); });

  const keys = [];
  const defaultFlatNames = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
  const defaultSharpNames = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
  const preferFlats = ex.keySig && ex.keySig.type === 'flat';

  for (let m = minMidi; m <= maxMidi; m++) {
    const pc = ((m % 12) + 12) % 12;
    const oct = Math.floor(m / 12) - 1;
    const black = isBlack(m);
    const spelled = byMidi.get(m);
    const fallbackName = (preferFlats ? defaultFlatNames[pc] : defaultSharpNames[pc]) + oct;
    const parsed = spelled || parseNoteToken(fallbackName);
    keys.push({
      midi: m,
      black,
      inExercise: !!spelled,
      label: ex.showOctave ? parsed.fullLabel : parsed.shortLabel,
      fullLabel: parsed.fullLabel,
      color: parsed.color,
      finger: spelled ? spelled.finger : null
    });
  }
  return keys;
}

// Performance-based grading strictly based on Accuracy & Completion
function calculatePerformanceGrade(hits, missed, wrong, goal) {
  const attempts = hits + missed + wrong;
  const accuracy = attempts > 0 ? Math.round((hits / attempts) * 100) : 0;
  const completion = goal > 0 ? hits / goal : 0;

  if (hits === 0) {
    return { stars: 0, grade: '—', title: 'Ready to Try! 🎈', accuracy: 0 };
  }
  if (accuracy >= 88 && completion >= 0.75) {
    return { stars: 3, grade: 'A', title: 'Outstanding! (A) 🏆', accuracy };
  }
  if (accuracy >= 72 && completion >= 0.45) {
    return { stars: 2, grade: 'B', title: 'Great Job! (B) 🌟', accuracy };
  }
  if (accuracy >= 88 && hits >= 4) {
    return { stars: 2, grade: 'B+', title: 'Super Accurate! (B+) ✨', accuracy };
  }
  if (accuracy >= 50) {
    return { stars: 1, grade: 'C', title: 'Good Effort! (C) 💪', accuracy };
  }
  return { stars: 1, grade: 'Keep Practicing', title: 'Keep Practicing! 🎵', accuracy };
}

// Export for Node unit tests while remaining browser-global
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    parseNoteToken, CLEF_INFO, KEYSIG_POSITIONS, makeKeySig, getDisplayedAccidental,
    CURRICULUM_STAGES, ALL_EXERCISES, getExerciseById, getExerciseNotes,
    getPianoRangeForExercise, calculatePerformanceGrade
  };
}
