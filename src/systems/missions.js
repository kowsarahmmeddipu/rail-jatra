/* Rail Jatra — Missions, Driver Rank, XP & Badges System (localStorage safe) */
(function () {
  const KEY = 'rail_jatra_career_v1';

  const RANKS = [
    { lvl: 1, minXp: 0,    bn: 'শিক্ষানবিশ চালক' },
    { lvl: 2, minXp: 200,  bn: 'সহকারী লোকোমাস্টার' },
    { lvl: 3, minXp: 550,  bn: 'লোকোমাস্টার' },
    { lvl: 4, minXp: 1100, bn: 'সিনিয়র লোকোমাস্টার' },
    { lvl: 5, minXp: 1900, bn: 'প্রধান চালক' },
    { lvl: 6, minXp: 3000, bn: 'রেলওয়ে কিংবদন্তি' }
  ];

  const BADGES = [
    { id: 'first_stop',    ico: '🚉', nm: 'প্রথম থামা',         desc: 'যেকোনো স্টেশনে সফলভাবে থামুন' },
    { id: 'perfect_stop',  ico: '🎯', nm: 'নিখুঁত ব্রেকিং',      desc: '৩.৫ মিটারের ভেতরে ★★★ স্টপ' },
    { id: 'horn_hero',     ico: '📯', nm: 'সতর্ক চালক',         desc: 'হর্ন দিয়ে ৫টি বিপদ সরান' },
    { id: 'sabotage_stop', ico: '🚨', nm: 'নাশকতা প্রতিরোধক',   desc: 'লাল ফ্লেয়ারের আগে থেমে রিপোর্ট করুন' },
    { id: 'tree_clear',    ico: '🪓', nm: 'লাইন রক্ষক',         desc: 'পড়ে থাকা গাছের আগে থেমে সরান' },
    { id: 'bridge_safe',   ico: '🌉', nm: 'যমুনা যোদ্ধা',       desc: 'সীমার ভেতরে যমুনা সেতু পার হন' },
    { id: 'zero_damage',   ico: '🛡️', nm: 'অক্ষত যাত্রা',       desc: '১০০% অক্ষত থেকে একটি মিশন শেষ করুন' },
    { id: 'return_ace',    ico: '🔄', nm: 'ফিরতি ওস্তাদ',       desc: 'ফিরতি ট্রেনে মিশন বা যাত্রা শেষ করুন' },
    { id: 'mission_master',ico: '👑', nm: 'রেল সম্রাট',         desc: 'সব ৬টি মিশন সম্পন্ন করুন' }
  ];

  const MISSIONS = [
    {
      id: 'm1',
      no: '০১',
      title: 'বিমানবন্দর এক্সপ্রেস রান',
      diff: 'সহজ',
      diffKey: 'easy',
      trainIdx: 1, // বনলতা
      rev: false,
      targetStop: 1, // কমলাপুর -> বিমানবন্দর
      xp: 150,
      reqStars: 0,
      storm: false,
      brakeMult: 1.0,
      bridgeLimit: 23,
      timeLimitMin: 10,
      desc: 'বনলতা এক্সপ্রেস নিয়ে কমলাপুর থেকে বিমানবন্দরে নিরাপদে পৌঁছান। রেলগেটে আটকে পড়া গাড়ি থেকে সাবধান!',
      obj: ['বিমানবন্দর স্টেশনে থামুন', 'রেলগেটের বিপদে হর্ন দিন বা থামুন', 'ইঞ্জিন অক্ষত রাখুন'],
      hazards: [
        { type: 'cross', leg: 1, frac: 0.48 }
      ]
    },
    {
      id: 'm2',
      no: '০২',
      title: 'রেলগেট বিপদ ও জরুরি ব্রেক',
      diff: 'মাঝারি',
      diffKey: 'med',
      trainIdx: 2, // সিল্কসিটি
      rev: false,
      targetStop: 2, // কমলাপুর -> বিমানবন্দর -> জয়দেবপুর
      xp: 260,
      reqStars: 0,
      storm: false,
      brakeMult: 1.0,
      bridgeLimit: 23,
      timeLimitMin: 16,
      desc: 'ব্যস্ত ঢাকা–জয়দেবপুর লাইনে ঝড়ে গাছ পড়েছে এবং রেলগেটে গাড়ি আটকে আছে। দ্রুত প্রতিক্রিয়া দেখান!',
      obj: ['বিমানবন্দর ও জয়দেবপুরে থামুন', 'পড়া গাছের আগে থেমে E চেপে সরান', 'সংঘর্ষ এড়িয়ে পৌঁছান'],
      hazards: [
        { type: 'cross', leg: 1, frac: 0.45 },
        { type: 'tree',  leg: 2, frac: 0.56 }
      ]
    },
    {
      id: 'm3',
      no: '০৩',
      title: 'নাশকতা অ্যালার্ট: লাল ফ্লেয়ার',
      diff: 'কঠিন',
      diffKey: 'hard',
      trainIdx: 0, // ধূমকেতু
      rev: false,
      targetStop: 3, // কমলাপুর -> বিমানবন্দর -> জয়দেবপুর -> টাঙ্গাইল
      xp: 360,
      reqStars: 1,
      storm: false,
      brakeMult: 1.0,
      bridgeLimit: 23,
      timeLimitMin: 24,
      desc: 'কন্ট্রোল রুম থেকে খবর এসেছে—সামনে লাইনে নাশকতা ও ভাঙা পাত! লাল ফ্লেয়ার দেখলেই জরুরি ব্রেক করে রিপোর্ট করুন।',
      obj: ['টাঙ্গাইল পর্যন্ত পৌঁছান', 'লাল ফ্লেয়ারের আগে থেমে রিপোর্ট করুন (E)', 'ইঞ্জিনের ক্ষতি ৫০%-এর কম রাখুন'],
      hazards: [
        { type: 'tree', leg: 2, frac: 0.5 },
        { type: 'sabotage', leg: 3, frac: 0.55 }
      ]
    },
    {
      id: 'm4',
      no: '০৪',
      title: 'যমুনার রাতের ঝড়',
      diff: 'কঠিন',
      diffKey: 'hard',
      trainIdx: 3, // পদ্মা (রাতের যাত্রা)
      rev: false,
      targetStop: 5, // কমলাপুর -> ... -> ইব্রাহিমাবাদ -> মনসুর আলী
      xp: 480,
      reqStars: 3,
      storm: true,
      brakeMult: 0.92,
      bridgeLimit: 22.5,
      timeLimitMin: 34,
      desc: 'তুমুল বৃষ্টি, বজ্রপাত ও ঘন রাতের অন্ধকারে যমুনা রেল সেতু পার হয়ে শহীদ এম. মনসুর আলী স্টেশনে পৌঁছান।',
      obj: ['যমুনা সেতু ৮০ কিমি/ঘণ্টার নিচে পার হন', 'রাতে নাশকতা ও গাছের বাধা এড়ান', 'মনসুর আলী স্টেশনে থামুন'],
      hazards: [
        { type: 'cross', leg: 2, frac: 0.48 },
        { type: 'tree',  leg: 3, frac: 0.58 },
        { type: 'sabotage', leg: 4, frac: 0.55 }
      ]
    },
    {
      id: 'm5',
      no: '০৫',
      title: 'ফিরতি ঝড় ও দুর্বল ব্রেক',
      diff: 'এক্সট্রিম',
      diffKey: 'ext',
      trainIdx: 2, // সিল্কসিটি ফিরতি (রাজশাহী -> ঢাকা)
      rev: true,
      targetStop: 2, // রাজশাহী -> আব্দুলপুর -> ঈশ্বরদী বাইপাস
      xp: 580,
      reqStars: 5,
      storm: true,
      brakeMult: 0.72,
      bridgeLimit: 22,
      timeLimitMin: 18,
      desc: 'ফিরতি সিল্কসিটি এক্সপ্রেসের এয়ার ব্রেক চাপ কম (৭২% দক্ষতা)। আগে থেকেই ব্রেক ধরে নাশকতা ও গাছ সামলে ঈশ্বরদী পৌঁছান!',
      obj: ['ফিরতি পথে আব্দুলপুর ও ঈশ্বরদী থামুন', 'দুর্বল ব্রেক সামলে ফ্লেয়ারে থামুন', 'ডিরেইল না হয়ে পৌঁছান'],
      hazards: [
        { type: 'tree', leg: 1, frac: 0.52 },
        { type: 'sabotage', leg: 2, frac: 0.48 }
      ]
    },
    {
      id: 'm6',
      no: '০৬',
      title: 'চূড়ান্ত পরীক্ষা: নন-স্টপ বনলতা',
      diff: 'মাস্টার',
      diffKey: 'ext',
      trainIdx: 1, // বনলতা
      rev: false,
      targetStop: 2, // কমলাপুর -> বিমানবন্দর -> রাজশাহী
      xp: 850,
      reqStars: 7,
      storm: true,
      brakeMult: 0.88,
      bridgeLimit: 22,
      timeLimitMin: 40,
      desc: 'ঢাকা থেকে রাজশাহী পর্যন্ত চূড়ান্ত হাই-টেনশন অভিযান—ঝড়, রেলগেট বিপদ, পড়া গাছ, নাশকতা ও যমুনা সেতু সব একসাথে!',
      obj: ['বিমানবন্দর হয়ে রাজশাহী পৌঁছান', 'সব নাশকতা ও বাধা নিরাপদে মোকাবিলা করুন', 'কমপক্ষে ৪০% অক্ষত থেকে শেষ করুন'],
      hazards: [
        { type: 'cross', leg: 1, frac: 0.46 },
        { type: 'sabotage', leg: 2, frac: 0.25 },
        { type: 'tree', leg: 2, frac: 0.72 }
      ]
    }
  ];

  const defaultState = () => ({
    xp: 0,
    completed: {}, // { m1: { stars, bestScore } }
    badges: [],
    stats: {
      stops: 0,
      perfectStops: 0,
      hornsSaved: 0,
      sabotagesStopped: 0,
      treesCleared: 0,
      bridgesSafe: 0,
      crashes: 0,
      returnWins: 0,
      freeDrives: 0
    }
  });

  let state = defaultState();
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && typeof raw === 'object') {
      state.xp = typeof raw.xp === 'number' ? raw.xp : 0;
      if (raw.completed && typeof raw.completed === 'object') state.completed = raw.completed;
      if (Array.isArray(raw.badges)) state.badges = raw.badges.filter(x => typeof x === 'string');
      if (raw.stats && typeof raw.stats === 'object') {
        Object.assign(state.stats, raw.stats);
      }
    }
  } catch (_) {}

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {}
  }

  function getTotalStars() {
    let s = 0;
    for (const k in state.completed) s += state.completed[k].stars || 0;
    return s;
  }

  function getRank() {
    let cur = RANKS[0];
    for (const r of RANKS) if (state.xp >= r.minXp) cur = r;
    return cur;
  }

  function getNextRank() {
    const cur = getRank();
    return RANKS.find(r => r.lvl === cur.lvl + 1) || null;
  }

  function isUnlocked(m) {
    return getTotalStars() >= (m.reqStars || 0);
  }

  function grantXp(amount) {
    const oldRank = getRank().lvl;
    state.xp = Math.max(0, Math.round(state.xp + amount));
    save();
    const newRank = getRank();
    return { leveledUp: newRank.lvl > oldRank, rank: newRank, xp: state.xp };
  }

  function unlockBadge(id) {
    if (state.badges.includes(id)) return null;
    const b = BADGES.find(x => x.id === id);
    if (!b) return null;
    state.badges.push(id);
    save();
    return b;
  }

  function incStat(k, amt = 1) {
    state.stats[k] = (state.stats[k] || 0) + amt;
    save();
    const unlocked = [];
    if (k === 'stops' && state.stats.stops >= 1) { const b = unlockBadge('first_stop'); if (b) unlocked.push(b); }
    if (k === 'perfectStops' && state.stats.perfectStops >= 1) { const b = unlockBadge('perfect_stop'); if (b) unlocked.push(b); }
    if (k === 'hornsSaved' && state.stats.hornsSaved >= 5) { const b = unlockBadge('horn_hero'); if (b) unlocked.push(b); }
    if (k === 'sabotagesStopped' && state.stats.sabotagesStopped >= 1) { const b = unlockBadge('sabotage_stop'); if (b) unlocked.push(b); }
    if (k === 'treesCleared' && state.stats.treesCleared >= 1) { const b = unlockBadge('tree_clear'); if (b) unlocked.push(b); }
    if (k === 'bridgesSafe' && state.stats.bridgesSafe >= 1) { const b = unlockBadge('bridge_safe'); if (b) unlocked.push(b); }
    if (k === 'returnWins' && state.stats.returnWins >= 1) { const b = unlockBadge('return_ace'); if (b) unlocked.push(b); }
    return unlocked;
  }

  function completeMission(id, stars, score, intact) {
    const m = MISSIONS.find(x => x.id === id);
    if (!m) return { xpGain: 0, badges: [], rankRes: { leveledUp: false, rank: getRank() } };
    const prev = state.completed[id];
    const firstTime = !prev;
    const newBestStars = Math.max(prev ? prev.stars : 0, stars);
    state.completed[id] = {
      stars: newBestStars,
      bestScore: Math.max(prev ? prev.bestScore : 0, Math.round(score))
    };
    const xpGain = firstTime ? m.xp + stars * 30 : Math.max(40, (newBestStars - (prev.stars || 0)) * 60 + 40);
    const rankRes = grantXp(xpGain);
    const badges = [];
    if (intact) { const b = unlockBadge('zero_damage'); if (b) badges.push(b); }
    if (m.rev) { badges.push(...incStat('returnWins', 1)); }
    if (MISSIONS.every(x => state.completed[x.id])) {
      const b = unlockBadge('mission_master');
      if (b) badges.push(b);
    }
    save();
    return { xpGain, firstTime, badges, rankRes };
  }

  function getLocoUnlocked(id) {
    if (id === '6602') return true;
    const stars = getTotalStars();
    if (id === '3005') return stars >= 3;
    if (id === '6500') return stars >= 7;
    return false;
  }

  window.RailMissions = {
    MISSIONS,
    RANKS,
    BADGES,
    state,
    getTotalStars,
    getRank,
    getNextRank,
    isUnlocked,
    grantXp,
    unlockBadge,
    incStat,
    completeMission,
    getLocoUnlocked
  };
})();
