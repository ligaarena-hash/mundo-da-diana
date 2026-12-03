import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, Check, Heart, Home, Gamepad2, ArrowLeft, Ear, MousePointerClick, Hand, Star, Download, Trophy, RotateCcw, Apple, Brain, Music } from 'lucide-react';

type Screen = 'home' | 'memoria' | 'conta' | 'sominha' | 'animais' | 'cores' | 'quem' | 'completa' | 'liga';

function speak(text: string, lang = 'pt-BR', opts?: { rate?: number }) {
  try {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    // Em pt-BR, sempre falar em minúsculo, junto e sem pontuação que faça soletrar.
    // Em en-US (Animais / Colors), manter a palavra exatamente como está.
    const spoken = lang === 'pt-BR' ? text.toLowerCase().trim() : text;
    const u = new SpeechSynthesisUtterance(spoken);
    u.lang = lang;
    u.rate = lang === 'pt-BR' ? (opts?.rate ?? 0.75) : (opts?.rate ?? 0.92);
    u.pitch = lang === 'pt-BR' ? 1.0 : 1.05;
    if (lang === 'pt-BR') {
      try {
        const voices = window.speechSynthesis.getVoices?.() || [];
        const female = voices.find((v) => v.lang.toLowerCase().startsWith('pt') && /female|feminina|mulher|luciana|heloisa|heloísa|fernanda|maria|ana/i.test(v.name)) || voices.find((v) => v.lang.toLowerCase().startsWith('pt-br'));
        if (female) u.voice = female;
      } catch {}
    }
    window.speechSynthesis.speak(u);
  } catch {}
}
// A sílaba é sempre falada inteira, de uma vez, sem separar as letras.
// CORREÇÃO DEFINITIVA: no áudio, a vogal vai acentuada (bá, bô, pá, pí...)
// para o TTS pt-BR pronunciar a sílaba inteira e nunca soletrar "B. A.".
// Na tela a sílaba continua em maiúsculo, sem acento (BA, BO, PA, PI).
function speakSyllable(syllable: string) {
  // Sílaba sempre inteira, minúscula, junta, sem espaço interno, ponto ou hífen.
  const lower = syllable.toLowerCase().trim();
  // Acentua SÓ a vogal da sílaba: a -> á, e -> ê, i -> í, o -> ô, u -> ú.
  const accent: Record<string, string> = { a: 'á', e: 'ê', i: 'í', o: 'ô', u: 'ú' };
  let accented = '';
  let accentedDone = false;
  for (const ch of lower) {
    if (!accentedDone && accent[ch]) { accented += accent[ch]; accentedDone = true; }
    else accented += ch;
  }
  const clean = accented.replace(/[^a-zà-úç]/g, '');
  if (!clean) return;
  try {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    // "bá " (sílaba minúscula acentuada + um espaço no fim) faz o TTS
    // pt-BR falar a sílaba inteira, sem soletrar.
    const u = new SpeechSynthesisUtterance(clean + ' ');
    u.lang = 'pt-BR'; u.rate = 0.7; u.pitch = 1.0;
    try {
      const voices = window.speechSynthesis.getVoices?.() || [];
      const voice = voices.find((v) => v.lang.toLowerCase().startsWith('pt') && /female|feminina|mulher|luciana|heloisa|heloísa|fernanda|maria|ana/i.test(v.name)) || voices.find((v) => v.lang.toLowerCase().startsWith('pt'));
      if (voice) u.voice = voice;
    } catch {}
    window.speechSynthesis.speak(u);
  } catch {}
}
function buzz() {
  try {
    const C = window.AudioContext || (window as any).webkitAudioContext;
    if (!C) return;
    const ctx = new C(); const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.value = 150; g.gain.value = 0.12;
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.45);
  } catch {}
}
function ding() {
  try {
    const C = window.AudioContext || (window as any).webkitAudioContext;
    if (!C) return;
    const ctx = new C();
    [523, 659, 784].forEach((f, i) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f; g.gain.value = 0.1;
      o.connect(g); g.connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.09); o.stop(ctx.currentTime + i * 0.09 + 0.22);
    });
  } catch {}
}
// Fisher-Yates — embaralha de verdade a cada abertura do jogo.
function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
  }
  return a;
}

function Fireworks({ show }: { show: boolean }) {
  if (!show) return null;
  const items = ['🎉', '⭐', '🧡', '💙', '🎈', '✨', '🌟', '🎊'];
  return (
    <div className="fixed inset-0 z-[90] pointer-events-none overflow-hidden" aria-hidden="true">
      {Array.from({ length: 28 }).map((_, i) => (
        <span key={i} className="confetti text-3xl sm:text-4xl" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 7) * 0.08}s` }}>{items[i % items.length]}</span>
      ))}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="anim-pop rounded-[2rem] border-4 border-[var(--orange)] bg-white px-6 py-5 text-center shadow-2xl">
          <div className="text-6xl">🎉</div>
          <p className="display text-3xl font-extrabold text-[var(--blue)]">Muito bem!</p>
          <p className="font-extrabold text-[var(--orange)]">Você conseguiu!</p>
        </div>
      </div>
    </div>
  );
}

function Hearts({ hearts }: { hearts: number }) {
  return <div className="flex items-center gap-1" aria-label={`${hearts} corações`}><Heart className="h-6 w-6 fill-red-500 text-red-500" /><span className="display text-xl font-extrabold">{hearts}</span><span className="text-xs font-bold text-[var(--muted)]">/ 3</span></div>;
}
function Progress({ current, total }: { current: number; total: number }) {
  return <div className="w-full"><div className="flex justify-between text-xs font-extrabold text-[var(--muted)]"><span>DESAFIO {Math.min(current + 1, total)} DE {total}</span><span>{Math.round(((current) / total) * 100)}%</span></div><div className="mt-1 h-3 overflow-hidden rounded-full bg-[var(--sky)]"><div className="h-full rounded-full bg-[var(--orange)] transition-all" style={{ width: `${(current / total) * 100}%` }} /></div></div>;
}
function Steps() {
  return <div className="grid grid-cols-3 gap-2 text-center">
    {[{ n: '1', t: 'Aperte OUVIR', i: <Ear className="mx-auto h-6 w-6" /> }, { n: '2', t: 'Toque nas opções', i: <MousePointerClick className="mx-auto h-6 w-6" /> }, { n: '3', t: 'Aperte RESPONDER', i: <Hand className="mx-auto h-6 w-6" /> }].map((s) => (
      <div key={s.n} className="rounded-2xl border-2 border-[var(--blue)] bg-[var(--sky)] px-1 py-2"><div className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--orange)] font-extrabold text-white">{s.n}</div><div className="text-[var(--blue)]">{s.i}</div><p className="mt-1 text-[11px] font-extrabold leading-tight sm:text-xs">{s.t}</p></div>
    ))}
  </div>;
}

/* ---------- NOVO FLUXO: OUVIR + SELECIONAR + RESPONDER ---------- */
type Opt = { label: string; speak: string; lang: 'pt-BR' | 'en-US'; color?: string; hint?: string; syllable?: boolean };
type Round = { prompt: string; promptLang: 'pt-BR' | 'en-US'; options: Opt[]; answer: number; displayText?: string; displayColor?: string; displayEmoji?: string; syllable?: boolean };
function ListenGame({ title, icon, instruction, rounds, finishText, onOutOfHearts }: { title: string; icon: string; instruction: string; rounds: Round[]; finishText: string; onOutOfHearts?: () => void }) {
  // Embaralha as perguntas E as opções a cada vez que o jogo é aberto.
  const [shuffledRounds] = useState<Round[]>(() => shuffle(rounds.map((r) => {
    const correct = r.options[r.answer];
    const shuffledOptions = shuffle(r.options);
    return { ...r, options: shuffledOptions, answer: shuffledOptions.indexOf(correct) };
  })));
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [hearts, setHearts] = useState(3);
  const [stars, setStars] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [fire, setFire] = useState(false);
  const [finished, setFinished] = useState(false);
  const [outOfHearts, setOutOfHearts] = useState(false);
  const current = shuffledRounds[round];
  const heard = useRef<Set<number>>(new Set());
  useEffect(() => { heard.current = new Set(); }, [round]);

  function choose(i: number) {
    if (feedback !== 'idle' || outOfHearts) return;
    setSelected(i); heard.current.add(i);
    const opt = current.options[i];
    if (opt.syllable) speakSyllable(opt.speak);
    else speak(opt.speak, opt.lang);
  }
  function listen() {
    if (current.syllable) speakSyllable(current.prompt);
    else speak(current.prompt, current.promptLang);
  }
  function answer() {
    if (selected === null || feedback !== 'idle' || outOfHearts) return;
    if (selected === current.answer) {
      setFeedback('right'); setFire(true); ding(); setStars(s => s + 1);
      speak('Muito bem! Você acertou!', 'pt-BR');
      setTimeout(() => {
        setFire(false);
        if (round + 1 >= shuffledRounds.length) setFinished(true);
        else { setRound(r => r + 1); setSelected(null); setFeedback('idle'); }
      }, 1500);
    } else {
      setFeedback('wrong'); buzz(); speak('Ops! Vamos tentar de novo.', 'pt-BR');
      const left = hearts - 1;
      setHearts(Math.max(0, left));
      setTimeout(() => {
        if (left <= 0) {
          setOutOfHearts(true);
          setTimeout(() => { onOutOfHearts?.(); }, 1800);
        } else {
          setSelected(null); setFeedback('idle');
        }
      }, 1100);
    }
  }
  function restart() { setRound(0); setSelected(null); setHearts(3); setStars(0); setFinished(false); setFeedback('idle'); setOutOfHearts(false); }

  if (finished) return <div className="anim-pop mx-auto max-w-xl rounded-[2rem] border-4 border-[var(--blue)] bg-white p-6 text-center card-shadow">
    <div className="text-7xl">🏆</div><h2 className="display mt-2 text-4xl font-extrabold text-[var(--blue)]">Você terminou!</h2><p className="mt-2 text-lg font-bold">{finishText}</p>
    <div className="mx-auto mt-4 flex w-fit items-center gap-2 rounded-full bg-[var(--peach)] px-5 py-2 font-extrabold text-[var(--orange)]"><Star className="fill-[var(--orange)]" /> {stars} acertos • Diana Naldi brilhou!</div>
    <button onClick={restart} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full border-4 border-[var(--blue)] bg-[var(--orange)] px-6 py-4 text-xl font-extrabold text-white"><RotateCcw /> JOGAR DE NOVO</button>
  </div>;

  return <div className="mx-auto max-w-3xl">
    <div className="mb-4 flex items-center justify-between gap-2"><Hearts hearts={hearts} /><div className="flex items-center gap-1 rounded-full bg-[var(--peach)] px-3 py-1 font-extrabold text-[var(--orange)]"><Star className="h-5 w-5 fill-[var(--orange)]" /> {stars}</div></div>
    <Progress current={round} total={shuffledRounds.length} />
    <div className="mt-4 rounded-[2rem] border-4 border-[var(--blue)] bg-white p-4 sm:p-6 card-shadow">
      <div className="flex items-start gap-3"><span className="text-5xl">{icon}</span><div><h2 className="display text-2xl font-extrabold leading-none text-[var(--blue)] sm:text-3xl">{title}</h2><p className="mt-1 font-bold text-[var(--muted)]">{instruction}</p></div></div>
      <div className="mt-5 rounded-3xl bg-[var(--sky)] p-4 text-center">
        <p className="text-sm font-extrabold tracking-wide text-[var(--blue)]">👂 OUÇA A PERGUNTA</p>
        {current.displayColor ? (
          <div className="mx-auto mt-3 h-20 w-20 rounded-full border-4 border-white shadow-lg" style={{ background: current.displayColor }} aria-label="Cor para adivinhar" />
        ) : current.displayText ? (
          <p className="display mt-2 text-[clamp(2.5rem,9vw,4rem)] font-extrabold leading-none text-[var(--blue)] [overflow-wrap:anywhere]">{current.displayText}</p>
        ) : null}
        {current.displayEmoji ? (
          <div className="anim-float mx-auto mt-3 text-[clamp(4rem,16vw,6.5rem)] leading-none" aria-hidden="true">{current.displayEmoji}</div>
        ) : null}
        <button onClick={listen} className="anim-pulse-ring mt-3 inline-flex items-center gap-3 rounded-full border-4 border-[var(--orange)] bg-[var(--blue)] px-8 py-4 text-2xl font-extrabold text-white shadow-lg active:scale-95"><Volume2 className="h-8 w-8" /> OUVIR</button>
        <p className="mt-3 text-sm font-bold text-[var(--muted)]">Aperte quantas vezes quiser!</p>
      </div>
      <div className="mt-4"><Steps /></div>
      {outOfHearts && <p className="mt-3 rounded-2xl bg-[var(--peach)] p-3 text-center font-extrabold text-[var(--orange)]">💙 Acabaram os corações. Vamos tentar de novo! Voltando para os jogos...</p>}
      {feedback === 'wrong' && !outOfHearts && <p className="anim-wiggle mt-3 rounded-2xl bg-red-50 p-3 text-center text-lg font-extrabold text-red-600">Ops! Tente outra opção 💙</p>}
      {feedback === 'right' && <p className="mt-3 rounded-2xl bg-green-50 p-3 text-center text-lg font-extrabold text-green-600">🎉 Isso mesmo!</p>}
      <p className="mt-5 text-center text-sm font-extrabold text-[var(--blue)]">TOQUE EM CADA OPÇÃO PARA OUVIR 👇</p>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {current.options.map((o, i) => {
          const isSel = selected === i;
          return <button key={i} onClick={() => choose(i)} aria-pressed={isSel} className={`min-h-[108px] rounded-[1.6rem] border-4 px-3 py-4 text-center transition-all active:scale-95 ${isSel ? 'border-[var(--blue)] bg-[var(--orange)] text-white shadow-lg scale-[1.03]' : 'border-[var(--blue)] bg-white text-[var(--ink)] hover:bg-[var(--sky)]'}`}>
            {o.color ? <span className="mx-auto block h-14 w-14 rounded-full border-4 border-white shadow" style={{ background: o.color }} /> : null}
            <span className="display mt-1 block text-2xl font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-3xl">{o.label}</span>
            {o.hint && <span className={`mt-1 block text-xs font-extrabold ${isSel ? 'text-white' : 'text-[var(--muted)]'}`}>{o.hint}</span>}
            <span className={`mt-2 inline-flex items-center gap-1 text-xs font-extrabold ${isSel ? 'text-white' : 'text-[var(--blue)]'}`}><Volume2 className="h-4 w-4" /> {isSel ? 'SELECIONADA ✓' : 'TOQUE PARA OUVIR'}</span>
          </button>;
        })}
      </div>
      <button onClick={answer} disabled={selected === null || feedback !== 'idle' || outOfHearts} className={`mt-5 flex w-full items-center justify-center gap-3 rounded-full border-4 border-[var(--blue)] px-6 py-5 text-2xl font-extrabold transition-all ${selected === null ? 'cursor-not-allowed bg-[#FFD9A8] text-white/80 opacity-60' : 'bg-[var(--orange)] text-white shadow-xl active:scale-[.98]'}`}>
        <Check className="h-8 w-8" /> RESPONDER
      </button>
      <p className="mt-2 text-center text-xs font-bold text-[var(--muted)]">{selected === null ? 'Escolha uma opção para o botão acender 🧡' : 'Você escolheu uma opção. Agora aperte RESPONDER!'}</p>
    </div>
    <Fireworks show={fire} />
  </div>;
}

/* ---------- DADOS DOS JOGOS ---------- */
function build3<T>(list: T[], idx: number): [T, T, T] { return [list[idx], list[(idx + 1) % list.length], list[(idx + 2) % list.length]]; }
const animalEmoji: Record<string, string> = { DOG: '🐶', CAT: '🐱', BIRD: '🐦', FISH: '🐟', LION: '🦁', MONKEY: '🐵', ELEPHANT: '🐘', PIG: '🐷', COW: '🐮', DUCK: '🦆', FROG: '🐸', BEAR: '🐻', HORSE: '🐴', BEE: '🐝', MOUSE: '🐭' };
const animalNames = ['DOG', 'CAT', 'BIRD', 'FISH', 'LION', 'MONKEY', 'ELEPHANT', 'PIG', 'COW', 'DUCK', 'FROG', 'BEAR', 'HORSE', 'BEE', 'MOUSE'];
const animalRounds: Round[] = animalNames.map((name, idx) => {
  const opts = build3(animalNames, idx);
  const shuffled = [opts[1], opts[0], opts[2]];
  // OUVIR fala SÓ a palavra: "DOG". O emoji aparece na tela.
  return { prompt: name, promptLang: 'en-US', displayText: animalEmoji[name] || '🐶', options: shuffled.map(n => ({ label: n, speak: n, lang: 'en-US' as const, hint: 'Animal em inglês' })), answer: shuffled.indexOf(name) };
});
const colorData = [
  { n: 'RED', c: '#FF2D2D' }, { n: 'BLUE', c: '#1E6BFF' }, { n: 'YELLOW', c: '#FFD400' }, { n: 'GREEN', c: '#22C55E' }, { n: 'ORANGE', c: '#FF8C00' },
  { n: 'PURPLE', c: '#9333EA' }, { n: 'PINK', c: '#FF6FB5' }, { n: 'BROWN', c: '#8B5A2B' }, { n: 'BLACK', c: '#111111' }, { n: 'WHITE', c: '#FFFFFF' },
  { n: 'GRAY', c: '#9CA3AF' }, { n: 'GOLD', c: '#FFC700' }, { n: 'LIGHT BLUE', c: '#7DD3FC' }, { n: 'LIGHT GREEN', c: '#86EFAC' }, { n: 'DARK BLUE', c: '#1E3A8A' },
];
const colorRounds: Round[] = colorData.map((col, idx) => {
  const opts = build3(colorData, idx); const shuffled = [opts[1], opts[0], opts[2]];
  // OUVIR fala SÓ a cor: "RED". A bolinha de cor aparece na tela.
  return { prompt: col.n, promptLang: 'en-US', displayColor: col.c, options: shuffled.map(o => ({ label: o.n, speak: o.n, lang: 'en-US' as const, color: o.c, hint: 'Cor em inglês' })), answer: shuffled.findIndex(o => o.n === col.n) };
});
const syllables30 = [
  ['BA', 'BANANA', 'CASA', 'GATO'], ['BO', 'BOLA', 'CASA', 'PATO'], ['CA', 'CASA', 'BOLA', 'GATO'], ['CO', 'COCO', 'BOLA', 'PATO'],
  ['DA', 'DADO', 'GATO', 'CASA'], ['DO', 'DOCE', 'BOLA', 'PATO'], ['FA', 'FACA', 'CASA', 'BOLA'], ['FE', 'FELIZ', 'GATO', 'PATO'],
  ['GA', 'GATO', 'CASA', 'BOLA'], ['GO', 'GOL', 'PATO', 'CASA'], ['LA', 'LATA', 'BOLA', 'GATO'], ['LO', 'LOBO', 'CASA', 'PATO'],
  ['MA', 'MACACO', 'BOLA', 'GATO'], ['ME', 'MESA', 'CASA', 'PATO'], ['MI', 'MICO', 'BOLA', 'GATO'], ['MO', 'MOEDA', 'CASA', 'PATO'],
  ['PA', 'PATO', 'BOLA', 'GATO'], ['PE', 'PEIXE', 'CASA', 'BOLA'], ['PI', 'PIPA', 'GATO', 'PATO'], ['PO', 'POTE', 'BOLA', 'CASA'],
  ['SA', 'SAPO', 'BOLA', 'GATO'], ['SE', 'SELO', 'CASA', 'PATO'], ['SO', 'SOL', 'BOLA', 'GATO'], ['TA', 'TATU', 'CASA', 'PATO'],
  ['TO', 'TOURO', 'BOLA', 'GATO'], ['VA', 'VACA', 'CASA', 'PATO'], ['VO', 'VOVÓ', 'BOLA', 'GATO'], ['JA', 'JACA', 'CASA', 'PATO'],
  ['JU', 'JUBA', 'BOLA', 'GATO'], ['ZA', 'ZABUMBA', 'CASA', 'PATO'],
];
const quemRounds: Round[] = syllables30.map(([s, target, d1, d2]) => {
  const opts = [d1, target, d2];
  // OUVIR fala SÓ a sílaba inteira: "ba" — nunca "B. A."
  return { prompt: s.toLowerCase(), promptLang: 'pt-BR', syllable: true, displayText: s, options: opts.map(w => ({ label: w, speak: w, lang: 'pt-BR' as const, hint: `Começa com ${s}?` })), answer: 1 };
});
const wordEmoji: Record<string, string> = {
  BANANA: '🍌', BOLA: '⚽', CASA: '🏠', GATO: '🐱', MACACO: '🐵',
  PATO: '🦆', SAPO: '🐸', FOCA: '🦭', LOBO: '🐺', DADO: '🎲',
  VACA: '🐮', RATO: '🐭', PIPA: '🪁', BOCA: '👄', CAMA: '🛏️',
  MOEDA: '🪙', TATU: '🦔', SOL: '☀️',
};
const completaData = [
  ['BA', 'NANA', 'BANANA'], ['BO', 'LA', 'BOLA'], ['CA', 'SA', 'CASA'], ['GA', 'TO', 'GATO'], ['MA', 'CACO', 'MACACO'],
  ['PA', 'TO', 'PATO'], ['SA', 'PO', 'SAPO'], ['FO', 'CA', 'FOCA'], ['LO', 'BO', 'LOBO'], ['DA', 'DO', 'DADO'],
  ['VA', 'CA', 'VACA'], ['RA', 'TO', 'RATO'], ['PI', 'PA', 'PIPA'], ['BO', 'CA', 'BOCA'], ['CA', 'MA', 'CAMA'],
] as const;
const completaRounds: Round[] = completaData.map(([syll, rest, word]) => {
  const distract = ['CO', 'TU', 'ME'].filter(x => x !== syll);
  const opts = [distract[0], syll, distract[1]];
  // OUVIR fala SÓ a sílaba inteira que falta: "ba".
  return { prompt: syll.toLowerCase(), promptLang: 'pt-BR', syllable: true, displayText: `___ + ${rest}`, displayEmoji: wordEmoji[word] || '⭐', options: opts.map(s => ({ label: s, speak: s, lang: 'pt-BR' as const, hint: `${s} + ${rest} = ?`, syllable: true })), answer: 1 };
});
const ligaData = [
  ['BA', 'BANANA', 'BOLA', 'CASA'], ['BO', 'BOLA', 'BANANA', 'GATO'], ['CA', 'CASA', 'PATO', 'BOLA'], ['GA', 'GATO', 'CASA', 'PATO'], ['MA', 'MACACO', 'BOLA', 'GATO'],
  ['PA', 'PATO', 'CASA', 'BOLA'], ['SA', 'SAPO', 'GATO', 'PATO'], ['LO', 'LOBO', 'BOLA', 'CASA'], ['VA', 'VACA', 'PATO', 'BOLA'], ['PI', 'PIPA', 'CASA', 'GATO'],
  ['FO', 'FOCA', 'BOLA', 'PATO'], ['DA', 'DADO', 'GATO', 'CASA'], ['MO', 'MOEDA', 'PATO', 'BOLA'], ['TA', 'TATU', 'GATO', 'CASA'], ['SO', 'SOL', 'PATO', 'BOLA'],
];
const ligaRounds: Round[] = ligaData.map(([s, target, d1, d2]) => {
  const opts = [d1, target, d2];
  // OUVIR fala SÓ a sílaba inteira: "ba".
  return { prompt: s.toLowerCase(), promptLang: 'pt-BR', syllable: true, displayText: s, displayEmoji: wordEmoji[target] || '⭐', options: opts.map(w => ({ label: w, speak: w, lang: 'pt-BR' as const, hint: `Liga ${s} com...` })), answer: 1 };
});
/* ---------- SOMA DE VERDADE ---------- */
const somaPairs: [number, number][] = [[2, 3], [1, 4], [3, 2], [1, 1], [2, 2], [4, 1], [1, 3], [3, 3], [2, 4], [1, 2], [4, 2], [3, 1], [2, 1], [1, 5], [2, 5]];
const somaRounds: Round[] = somaPairs.map(([a, b]) => {
  const total = a + b;
  const distract = [total + 1, total + 2, Math.max(1, total - 1)].filter((n, i, arr) => n !== total && arr.indexOf(n) === i).slice(0, 2);
  const opts = [distract[0], total, distract[1]];
  return {
    prompt: `${a} mais ${b}`, promptLang: 'pt-BR', displayText: `${a} + ${b} = ?`,
    options: opts.map(n => ({ label: String(n), speak: String(n), lang: 'pt-BR' as const, hint: `${a} + ${b} = ?` })),
    answer: 1,
  };
});

/* ---------- JOGOS MANTIDOS ---------- */
function Memoria({ onOutOfHearts }: { onOutOfHearts?: () => void }) {
  const emojis = ['🍌', '🐶', '🐱', '🦁', '🐘', '🐸', '🦋', '🐢'];
  const [cards, setCards] = useState(() => shuffle([...emojis, ...emojis].map((e, i) => ({ id: i, e, open: true, done: false }))));
  const [first, setFirst] = useState<number | null>(null); const [pairs, setPairs] = useState(0); const [lock, setLock] = useState(false);
  const [preview, setPreview] = useState(true);
  const [hearts, setHearts] = useState(3);
  const [outOfHearts, setOutOfHearts] = useState(false);
  const [countdown, setCountdown] = useState(3);
  // Mostra TODAS as cartas viradas por 3 segundos e depois tampa todas.
  useEffect(() => {
    const tick = setInterval(() => setCountdown(c => Math.max(0, c - 1)), 1000);
    const t = setTimeout(() => {
      clearInterval(tick);
      setCards(cs => cs.map(c => ({ ...c, open: false })));
      setPreview(false);
    }, 3000);
    return () => { clearTimeout(t); clearInterval(tick); };
  }, []);
  function flip(i: number) {
    if (lock || preview || outOfHearts || cards[i].open || cards[i].done) return;
    const next = cards.map((c, j) => j === i ? { ...c, open: true } : c); setCards(next);
    if (first === null) setFirst(i);
    else {
      if (cards[first].e === cards[i].e) { setCards(next.map((c, j) => (j === first || j === i) ? { ...c, done: true } : c)); setPairs(p => p + 1); ding(); setFirst(null); }
      else {
        setLock(true);
        const left = hearts - 1;
        setHearts(Math.max(0, left));
        setTimeout(() => {
          setCards(cs => cs.map(c => c.done ? c : { ...c, open: false })); setFirst(null); setLock(false); buzz();
          if (left <= 0) { setOutOfHearts(true); setTimeout(() => { onOutOfHearts?.(); }, 1800); }
        }, 900);
      }
    }
  }
  return <div className="mx-auto max-w-3xl"><div className="mb-4 flex items-center justify-between"><h2 className="display text-3xl font-extrabold text-[var(--blue)]">🧠 Jogo da Memória</h2><span className="flex items-center gap-3"><Hearts hearts={hearts} /><span className="rounded-full bg-[var(--peach)] px-4 py-1 font-extrabold text-[var(--orange)]">{pairs} de 8 pares</span></span></div>
    <p className="mb-4 rounded-2xl bg-[var(--sky)] p-3 text-center font-bold">{preview ? `👀 Olhe bem! As cartas vão tampar em ${countdown}...` : 'Toque em duas cartas iguais!'} 👂 Aperte para ouvir: <button onClick={() => speak(preview ? 'Olhe bem para as cartas!' : 'Encontre duas cartas iguais!', 'pt-BR')} className="ml-1 rounded-full bg-[var(--blue)] px-3 py-1 text-white"><Volume2 className="inline h-4 w-4" /> OUVIR</button></p>
    {outOfHearts && <p className="mb-3 rounded-2xl bg-[var(--peach)] p-3 text-center font-extrabold text-[var(--orange)]">💙 Acabaram os corações. Vamos tentar de novo! Voltando para os jogos...</p>}
    {pairs === 8 ? <div className="anim-pop rounded-[2rem] border-4 border-[var(--orange)] bg-white p-6 text-center card-shadow"><div className="text-6xl">🏆</div><p className="display text-3xl font-extrabold">Você achou tudo, Diana Naldi!</p><button onClick={() => window.location.reload()} className="mt-4 rounded-full bg-[var(--orange)] px-6 py-3 font-extrabold text-white">JOGAR DE NOVO</button></div> :
    <div className="grid grid-cols-4 gap-2 sm:gap-3">{cards.map((c, i) => <button key={c.id} onClick={() => flip(i)} className={`aspect-square rounded-2xl border-4 text-3xl sm:text-5xl transition-all ${c.open || c.done ? 'border-[var(--blue)] bg-white' : 'border-[var(--orange)] bg-[var(--blue)] text-white'}`}>{c.open || c.done ? c.e : '⭐'}</button>)}</div>}
  </div>;
}
function Conta({ onOutOfHearts }: { onOutOfHearts?: () => void }) {
  const [count, setCount] = useState(5); const [hearts, setHearts] = useState(3); const [msg, setMsg] = useState(''); const [acertos, setAcertos] = useState(0); const [outOfHearts, setOutOfHearts] = useState(false);
  const options = useMemo(() => shuffle([count - 1, count, count + 1].filter(n => n > 0)), [count]);
  function pick(n: number) {
    if (outOfHearts) return;
    if (n === count) { setAcertos(a => a + 1); setMsg('🎉 Isso mesmo!'); ding(); speak('Muito bem!', 'pt-BR'); setTimeout(() => { setCount(Math.floor(Math.random() * 9) + 1); setMsg(''); }, 1200); }
    else { buzz(); const h = hearts - 1; setHearts(Math.max(0, h)); if (h <= 0) { setOutOfHearts(true); setMsg('💙 Acabaram os corações. Vamos tentar de novo! Voltando para os jogos...'); setTimeout(() => { onOutOfHearts?.(); }, 1800); } else setMsg('Ops! Conte de novo com calma 💙'); }
  }
  return <div className="mx-auto max-w-2xl text-center"><div className="mb-3 flex justify-between"><Hearts hearts={hearts} /><span className="font-extrabold text-[var(--orange)]">⭐ {acertos}</span></div>
    <h2 className="display text-3xl font-extrabold text-[var(--blue)]">🔢 Conta Comigo</h2><p className="mt-1 font-bold">Conte as maçãs e toque no número certo!</p>
    <button onClick={() => speak(`Quantas maçãs tem aqui? Conte comigo.`, 'pt-BR')} className="mt-3 inline-flex items-center gap-2 rounded-full border-4 border-[var(--orange)] bg-[var(--blue)] px-6 py-3 font-extrabold text-white"><Volume2 /> OUVIR</button>
    <div className="mt-5 flex flex-wrap justify-center gap-2 rounded-[2rem] border-4 border-[var(--blue)] bg-white p-5">{Array.from({ length: count }).map((_, i) => <span key={i} className="anim-float text-4xl sm:text-5xl" style={{ animationDelay: `${i * 0.1}s` }}>🍎</span>)}</div>
    <p className="mt-4 font-extrabold">Quantas maçãs?</p><div className="mt-2 grid grid-cols-3 gap-3">{options.map(n => <button key={n} onClick={() => { speak(String(n), 'pt-BR'); pick(n); }} className="rounded-3xl border-4 border-[var(--blue)] bg-white py-5 text-4xl font-extrabold hover:bg-[var(--sky)]">{n}</button>)}</div>
    {msg && <p className="mt-4 rounded-2xl bg-[var(--peach)] p-3 font-extrabold">{msg}</p>}
  </div>;
}

/* ---------- APP ---------- */
const games: { id: Screen; title: string; desc: string; icon: string; tag: string }[] = [
  { id: 'memoria', title: 'Jogo da Memória', desc: 'Olhe, decore e encontre os pares', icon: '🧠', tag: 'FAVORITO' },
  { id: 'conta', title: 'Conta Comigo', desc: 'Conte e descubra o número', icon: '🔢', tag: 'NÚMEROS' },
  { id: 'sominha', title: 'Soma', desc: 'Some e descubra o resultado', icon: '➕', tag: 'SOMA' },
  { id: 'animais', title: 'Animais', desc: 'Ouça, escolha e responda', icon: '🐶', tag: 'INGLÊS • TEXTO' },
  { id: 'cores', title: 'Colors', desc: 'Cores em inglês', icon: '🎨', tag: 'INGLÊS • CORES' },
  { id: 'quem', title: 'Quem Começa Com', desc: '30 desafios de sílabas', icon: '🔤', tag: '30 DESAFIOS' },
  { id: 'completa', title: 'Completa a Palavra', desc: 'Ache a sílaba que falta', icon: '🧩', tag: 'SÍLABAS' },
  { id: 'liga', title: 'Liga a Sílaba', desc: 'Ligue BA com BANANA', icon: '🔗', tag: 'SÍLABAS' },
];

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [installMsg, setInstallMsg] = useState('');
  const [homeNotice, setHomeNotice] = useState('');
  useEffect(() => {
    const h = (e: any) => { e.preventDefault(); setDeferredPrompt(e); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);
  async function install() {
    if (deferredPrompt) { try { deferredPrompt.prompt(); await deferredPrompt.userChoice; setDeferredPrompt(null); } catch { } }
    else setInstallMsg('No celular: toque em Compartilhar / ⋮ e depois em “Adicionar à tela inicial”.');
  }
  function go(id: Screen) { setHomeNotice(''); setScreen(id); window.scrollTo({ top: 0 }); speak(id === 'home' ? 'Mundo da Diana' : games.find(g => g.id === id)?.title || '', 'pt-BR'); }
  function handleOutOfHearts() {
    setScreen('home');
    setHomeNotice('💙 Acabaram os corações. Vamos tentar de novo com calma, Diana Naldi! Escolha outro jogo.');
    window.scrollTo({ top: 0 });
  }

  return <div data-safe-area-inset-root style={{ boxSizing: 'border-box', paddingTop: 'var(--safe-area-inset-top)' }} className="min-h-screen bg-white text-[var(--ink)] overflow-x-clip">
    {/* TOPO */}
    <header data-safe-area-sticky-top style={{ top: 'var(--safe-area-inset-top)' }} className="sticky z-40 border-b-4 border-[var(--orange)] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-5">
        <button onClick={() => go('home')} className="flex items-center gap-2 text-left"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--blue)] text-2xl text-white">🎪</span><span><span className="display block text-lg font-extrabold leading-none text-[var(--blue)]">ARENA ENSINA</span><span className="block text-[11px] font-extrabold tracking-wide text-[var(--orange)]">MUNDO DA DIANA • DIANA NALDI</span></span></button>
        <div className="flex items-center gap-2">
          <button onClick={() => go('home')} className="flex items-center gap-1 rounded-full border-2 border-[var(--blue)] px-3 py-2 text-sm font-extrabold text-[var(--blue)]"><Home className="h-4 w-4" /> Início</button>
          <button onClick={install} className="flex items-center gap-1 rounded-full border-2 border-[var(--blue)] bg-[var(--orange)] px-4 py-2 text-sm font-extrabold text-white shadow"><Download className="h-4 w-4" /> 📲 INSTALAR</button>
        </div>
      </div>
      {installMsg && <p className="border-t px-4 py-2 text-center text-xs font-bold text-[var(--muted)]">{installMsg}</p>}
      <div className="h-1 bg-gradient-to-r from-[var(--blue)] via-[var(--orange)] to-[var(--blue)]" />
    </header>

    <main className="mx-auto max-w-6xl px-3 py-5 sm:px-5 sm:py-8">
      {screen === 'home' && <>
        {homeNotice && <p className="mb-4 rounded-2xl border-2 border-[var(--orange)] bg-[var(--peach)] p-4 text-center font-extrabold text-[var(--orange)]">{homeNotice}</p>}
        <section className="relative overflow-hidden rounded-[2rem] border-4 border-[var(--blue)] bg-[var(--sky)] p-5 sm:p-8 card-shadow">
          <div className="absolute -right-4 -top-4 h-28 w-28 rounded-full bg-[var(--orange)] opacity-20" /><div className="absolute bottom-4 right-24 h-10 w-10 rounded-full bg-[var(--blue)] opacity-20" />
          <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="anim-float flex h-28 w-28 shrink-0 items-center justify-center rounded-[2rem] border-4 border-[var(--orange)] bg-white text-6xl shadow-lg sm:h-36 sm:w-36 sm:text-7xl">👧🏽</div>
            <div className="min-w-0">
              <h1 className="display mt-3 text-[clamp(2.4rem,7vw,4.5rem)] font-extrabold leading-[0.95] text-[var(--blue)]">Mundo<br />da <span className="text-[var(--orange)]">Diana</span></h1>
              <p className="mt-2 text-lg font-extrabold sm:text-xl">Oi, <span className="text-[var(--orange)]">Diana Naldi</span>! Vamos brincar e aprender? 💙🧡</p>
              <p className="mt-1 font-bold text-[var(--muted)]">Para quem ainda não lê: é só ouvir, tocar e responder. Botões grandes, sons e muita alegria.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => { speak('Oi Diana Naldi! Vamos brincar no Mundo da Diana?', 'pt-BR'); }} className="inline-flex items-center gap-2 rounded-full border-4 border-[var(--orange)] bg-[var(--blue)] px-5 py-3 font-extrabold text-white"><Volume2 /> OUVIR MEU NOME</button>
                <button onClick={() => go('animais')} className="inline-flex items-center gap-2 rounded-full border-4 border-[var(--blue)] bg-[var(--orange)] px-5 py-3 font-extrabold text-white"><Gamepad2 /> COMEÇAR A BRINCAR</button>
              </div>
            </div>
          </div>
          <div className="relative mt-5 grid grid-cols-3 gap-2 text-center">
            {[{ n: '8', t: 'Jogos' }, { n: '15+', t: 'Desafios por jogo' }, { n: '3', t: 'Corações' }].map(x => <div key={x.t} className="rounded-2xl border-2 border-[var(--blue)] bg-white px-2 py-3"><p className="display text-2xl font-extrabold text-[var(--orange)]">{x.n}</p><p className="text-xs font-extrabold text-[var(--muted)]">{x.t}</p></div>)}
          </div>
        </section>

        <div className="mt-6 flex items-center justify-between"><h2 className="display text-2xl font-extrabold text-[var(--blue)] sm:text-3xl">Escolha um jogo 🎮</h2><span className="rounded-full bg-[var(--peach)] px-3 py-1 text-xs font-extrabold text-[var(--orange)]">TOQUE PARA ABRIR</span></div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {games.map(g => <button key={g.id} onClick={() => go(g.id)} className="group rounded-[1.8rem] border-4 border-[var(--blue)] bg-white p-4 text-left card-shadow transition hover:-translate-y-1">
            <div className="flex items-start justify-between"><span className="text-5xl">{g.icon}</span><span className="rounded-full bg-[var(--orange)] px-2 py-1 text-[10px] font-extrabold text-white">{g.tag}</span></div>
            <h3 className="display mt-3 text-xl font-extrabold leading-tight text-[var(--blue)]">{g.title}</h3><p className="mt-1 text-sm font-bold text-[var(--muted)]">{g.desc}</p>
            <span className="mt-4 flex items-center gap-1 font-extrabold text-[var(--orange)]">JOGAR AGORA <span aria-hidden="true">→</span></span>
          </button>)}
        </div>

        <section className="mt-6 rounded-[2rem] border-4 border-[var(--orange)] bg-[var(--peach)] p-5">
          <h2 className="display text-2xl font-extrabold text-[var(--blue)]">Como jogar? É fácil! 💙🧡</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-white p-4"><p className="text-3xl">🔊</p><p className="display mt-1 font-extrabold">1. Aperte OUVIR</p><p className="text-sm font-bold text-[var(--muted)]">Ouça a pergunta com calma.</p></div>
            <div className="rounded-2xl bg-white p-4"><p className="text-3xl">👆</p><p className="display mt-1 font-extrabold">2. Toque nas opções</p><p className="text-sm font-bold text-[var(--muted)]">Cada opção fala o que está escrito.</p></div>
            <div className="rounded-2xl bg-white p-4"><p className="text-3xl">✅</p><p className="display mt-1 font-extrabold">3. Aperte RESPONDER</p><p className="text-sm font-bold text-[var(--muted)]">Só depois de ouvir tudo!</p></div>
          </div>
          <div className="mt-4 rounded-2xl border-2 border-[var(--blue)] bg-white p-4 text-sm font-bold"><span className="text-[var(--orange)]">Dica para a escola:</span> BA = BANANA 🍌 e BO = BOLA ⚽. Agora ficou fácil de lembrar!</div>
        </section>
      </>}

      {screen !== 'home' && <div className="mb-4"><button onClick={() => go('home')} className="inline-flex items-center gap-2 rounded-full border-2 border-[var(--blue)] bg-white px-4 py-2 font-extrabold text-[var(--blue)]"><ArrowLeft className="h-4 w-4" /> Voltar para os jogos</button></div>}
      {screen === 'memoria' && <Memoria key="memoria" onOutOfHearts={handleOutOfHearts} />}
      {screen === 'conta' && <Conta key="conta" onOutOfHearts={handleOutOfHearts} />}
      {screen === 'sominha' && <ListenGame key="soma" title="Soma" icon="➕" instruction="Some! Ouça a conta, toque no resultado e aperte RESPONDER." rounds={somaRounds} finishText="Você já sabe somar! Que orgulho!" onOutOfHearts={handleOutOfHearts} />}
      {screen === 'animais' && <ListenGame key="animais" title="Animais" icon="🐶" instruction="Olhe o animal, aperte OUVIR para ouvir só a palavra em inglês, toque e responda!" rounds={animalRounds} finishText="Você aprendeu muitos animais em inglês!" onOutOfHearts={handleOutOfHearts} />}
      {screen === 'cores' && <ListenGame key="cores" title="Colors" icon="🎨" instruction="Olhe a cor, aperte OUVIR para ouvir só a cor em inglês, toque e responda!" rounds={colorRounds} finishText="Você já sabe muitas cores em inglês!" onOutOfHearts={handleOutOfHearts} />}
      {screen === 'quem' && <ListenGame key="quem" title="Quem Começa Com" icon="🔤" instruction="Ouça só a sílaba e descubra quem começa com ela. São 30 desafios!" rounds={quemRounds} finishText="Você é craque nas sílabas!" onOutOfHearts={handleOutOfHearts} />}
      {screen === 'completa' && <ListenGame key="completa" title="Completa a Palavra" icon="🧩" instruction="Ouça a sílaba que falta e complete a palavra. Lembre: BA = BANANA e BO = BOLA." rounds={completaRounds} finishText="Você completou todas as palavras!" onOutOfHearts={handleOutOfHearts} />}
      {screen === 'liga' && <ListenGame key="liga" title="Liga a Sílaba" icon="🔗" instruction="Ouça só a sílaba e ligue com a palavra certa. BA vai com BANANA!" rounds={ligaRounds} finishText="Você ligou todas as sílabas!" onOutOfHearts={handleOutOfHearts} />}
    </main>

    <footer className="border-t-4 border-[var(--blue)] bg-[var(--sky)]">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 py-6 text-center">
        <p className="display text-xl font-extrabold text-[var(--blue)]">🎪 ARENA ENSINA • Mundo da Diana</p>
        <p className="font-extrabold">Feito com carinho para <span className="text-[var(--orange)]">Diana Naldi</span> 💙🧡</p>
        <a href="https://wa.me/5512982373034" target="_blank" rel="noopener" className="rounded-full bg-[#25D366] px-5 py-2 font-extrabold text-white">💬 WhatsApp (12) 98237-3034</a>
        <p className="text-xs font-bold text-[var(--muted)]">Azul, laranja e branco • Ouvir + Selecionar + Responder</p>
      </div>
    </footer>
  </div>;
}
