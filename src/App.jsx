import * as React from 'react';
import { createPortal } from 'react-dom';
import {
  Play,
  Pause,
  Square,
  Zap,
  Wind,
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
  Maximize2,
  Minimize2,
  Brain,
  Flame,
  ChevronRight,
  List,
  BarChart2,
  Calendar,
  Plus,
  Trash2,
  Volume2,
  VolumeX,
  Target,
  Battery,
  Sun,
  CheckSquare,
  Bell,
  BellOff,
  Settings,
  Download,
  AlertOctagon,
  RotateCcw,
  Save,
  Headphones,
  Hash,
  Command,
  Trophy,
  X,
  Coffee,
  ArrowRight,
  User,
  Cloud,
  CloudOff,
  Loader,
  MoreHorizontal,
  Archive,
  ArrowUpCircle
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithCustomToken, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot, collection } from 'firebase/firestore';

// --- DESIGN SYSTEM CONFIGURATION ---
const fontLink = document.createElement("link");
fontLink.href = "https://fonts.googleapis.com/css2?family=Montserrat:wght@100;300;400;500;600;700;800&display=swap";
fontLink.rel = "stylesheet";
document.head.appendChild(fontLink);

if (typeof window !== 'undefined') {
  window.tailwind = window.tailwind || {};
  window.tailwind.config = window.tailwind.config || {};
  window.tailwind.config.theme = window.tailwind.config.theme || {};
  window.tailwind.config.theme.extend = window.tailwind.config.theme.extend || {};

  window.tailwind.config.theme.extend.colors = {
    brand: {
      black: '#1D1B1C',
      lime: '#C8FA3D',
      purple: '#B59DE9',
      white: '#FFFFFF',
      darkGray: '#2A2829',
      lightGray: '#F2F2F2',
    }
  };
  window.tailwind.config.theme.extend.fontFamily = {
    sans: ['Montserrat', 'sans-serif'],
  };
  window.tailwind.config.theme.extend.borderRadius = {
    '4xl': '2.5rem',
  };
  window.tailwind.config.theme.extend.animation = {
    'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
    'breathing': 'breathing 4s ease-in-out infinite',
  };
  window.tailwind.config.theme.extend.keyframes = {
    breathing: {
      '0%, 100%': { transform: 'scale(1)' },
      '50%': { transform: 'scale(1.02)' },
    }
  }
}

const { useState, useEffect, useRef, useReducer, useMemo } = React;

// --- FIREBASE INIT ---
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || ''
};

const app = firebaseConfig.apiKey ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;
const appId = import.meta.env.VITE_APP_ID || 'execution-cofounder';

// --- NOTIFICATION ENGINE ---
const NotificationEngine = {
  requestPermission: () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission !== 'granted') {
        Notification.requestPermission();
      }
    }
  },
  send: (title, body) => {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body, icon: 'https://lucide.dev/favicon.ico', silent: true });
    }
  }
};

// --- AUDIO ENGINE ---
const AudioEngine = {
  ctx: null,
  noiseNode: null,
  gainNode: null,
  init: () => {
    if (!AudioEngine.ctx) {
      AudioEngine.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  },
  playTone: (freq, type, duration) => {
    if (!AudioEngine.ctx) AudioEngine.init();
    const osc = AudioEngine.ctx.createOscillator();
    const gain = AudioEngine.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, AudioEngine.ctx.currentTime);
    gain.gain.setValueAtTime(0.1, AudioEngine.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, AudioEngine.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(AudioEngine.ctx.destination);
    osc.start();
    osc.stop(AudioEngine.ctx.currentTime + duration);
  },
  playStart: () => {
    AudioEngine.playTone(440, 'sine', 0.1);
    setTimeout(() => AudioEngine.playTone(880, 'square', 0.4), 100);
  },
  playComplete: () => {
    AudioEngine.playTone(523.25, 'sine', 0.2);
    setTimeout(() => AudioEngine.playTone(659.25, 'sine', 0.2), 200);
    setTimeout(() => AudioEngine.playTone(783.99, 'sine', 0.4), 400);
  },
  playCountdown: () => AudioEngine.playTone(220, 'triangle', 0.1),
  playAlert: () => {
    AudioEngine.playTone(150, 'sawtooth', 0.3);
    setTimeout(() => AudioEngine.playTone(100, 'sawtooth', 0.3), 150);
  },
  toggleNoise: (enable) => {
    if (!AudioEngine.ctx) AudioEngine.init();
    if (enable) {
      if (AudioEngine.noiseNode) return;
      const bufferSize = AudioEngine.ctx.sampleRate * 2;
      const buffer = AudioEngine.ctx.createBuffer(1, bufferSize, AudioEngine.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + (0.02 * white)) / 1.02;
        data[i] = lastOut * 3.5;
      }
      const noise = AudioEngine.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const gain = AudioEngine.ctx.createGain();
      gain.gain.value = 0.05;
      noise.connect(gain);
      gain.connect(AudioEngine.ctx.destination);
      noise.start();
      AudioEngine.noiseNode = noise;
      AudioEngine.gainNode = gain;
    } else {
      if (AudioEngine.noiseNode) {
        AudioEngine.gainNode.gain.exponentialRampToValueAtTime(0.001, AudioEngine.ctx.currentTime + 0.5);
        AudioEngine.noiseNode.stop(AudioEngine.ctx.currentTime + 0.5);
        AudioEngine.noiseNode = null;
        AudioEngine.gainNode = null;
      }
    }
  }
};

// --- NARS POLICIES ---
const COACH_MODES = { GENTLE: 'gentle', BLUNT: 'blunt', URGENT: 'urgent' };
const NARS_POLICIES = {
  getPreferredMode: (history) => {
    if (!history || history.length < 3) return null;
    const stats = history.reduce((acc, sess) => {
      if (!acc[sess.mode]) acc[sess.mode] = { sum: 0, count: 0 };
      acc[sess.mode].sum += sess.rating;
      acc[sess.mode].count += 1;
      return acc;
    }, {});
    let bestMode = null;
    let maxAvg = -1;
    Object.entries(stats).forEach(([mode, data]) => {
      const avg = data.sum / data.count;
      if (avg > maxAvg) { maxAvg = avg; bestMode = mode; }
    });
    return maxAvg > 3.5 ? bestMode : null;
  },
  decideInitialMode: (latencySeconds, userPreference, history) => {
    if (userPreference) return userPreference;
    const learnedMode = NARS_POLICIES.getPreferredMode(history);
    if (learnedMode && latencySeconds < 10) return learnedMode;
    if (latencySeconds > 5) return COACH_MODES.BLUNT;
    return COACH_MODES.GENTLE;
  },
  getEnergyWindow: (settings) => {
    const hour = new Date().getHours();
    const { peakStart, peakEnd, dipStart, dipEnd } = settings || { peakStart: 9, peakEnd: 11, dipStart: 14, dipEnd: 16 };
    if (hour >= peakStart && hour <= peakEnd) return { label: 'Peak Flow', icon: Zap, color: 'text-brand-lime' };
    if (hour >= dipStart && hour <= dipEnd) return { label: 'Energy Dip', icon: Battery, color: 'text-orange-400' };
    if (hour >= 19) return { label: 'Wind Down', icon: Sun, color: 'text-brand-purple' };
    return { label: 'Steady State', icon: Activity, color: 'text-blue-400' };
  },
  getAgentNudge: (mode, taskName, userName) => {
    const name = userName ? `, ${userName}` : '';
    const messages = {
      [COACH_MODES.GENTLE]: [`Flow into "${taskName}"${name}.`, `Breathe. Focus on "${taskName}".`, `Steady progress.`],
      [COACH_MODES.BLUNT]: [`Stop stalling${name}. "${taskName}". Now.`, `Just execute.`, `Focus is a choice. Choose "${taskName}".`],
      [COACH_MODES.URGENT]: [`Critical window! Attack "${taskName}"!`, `Time is ticking${name}. Move!`, `Lock in NOW.`]
    };
    return messages[mode][taskName.length % messages[mode].length];
  },
  getDistractionNudge: (mode, userName) => {
    const name = userName ? ` ${userName}` : '';
    if (mode === COACH_MODES.GENTLE) return `Hey${name}, noticed you drifted. Let's come back.`;
    if (mode === COACH_MODES.BLUNT) return `Stop switching tabs. I'm watching. Focus.`;
    return `NO! Don't lose the streak! Come back!`;
  },
  getLevel: (totalMinutes) => Math.floor(totalMinutes / 60) + 1,
  getLevelProgress: (totalMinutes) => ((totalMinutes % 60) / 60) * 100,
  getRecommendedBreak: (sessionDurationSec) => {
    const mins = Math.floor(sessionDurationSec / 60);
    if (mins >= 45) return 15;
    if (mins >= 20) return 5;
    return 2;
  },
  // Helper to format duration nicely (e.g. 2h 30m or 45m)
  formatDurationDisplay: (minutes) => {
    if (!minutes) return '';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h > 0) {
      return `${h}h ${m > 0 ? m + 'm' : ''}`;
    }
    return `${m}m`;
  }
};

// --- STATE MACHINE ---
const STATES = { IDLE: 'IDLE', PREPARING: 'PREPARING', COUNTDOWN: 'COUNTDOWN', ACTIVE: 'ACTIVE', PAUSED: 'PAUSED', INTERRUPTED: 'INTERRUPTED', REVIEW: 'REVIEW', BREAK: 'BREAK' };

const defaultState = {
  status: STATES.IDLE,
  task: '',
  duration: 120,
  elapsed: 0,
  coachMode: COACH_MODES.GENTLE,
  prepStartTime: null,
  agentMessage: '',
  streak: 0,
  history: [],
  totalFocusMinutes: 0,
  isWidgetMode: false,
  isPaletteOpen: false,
  overrideMode: null,
  viewMode: 'FOCUS',
  dailyPlan: [],
  parkingLot: [],
  soundEnabled: true,
  noiseEnabled: false,
  notificationsEnabled: false,
  customDuration: 25,
  energySettings: { peakStart: 9, peakEnd: 11, dipStart: 14, dipEnd: 16 },
  isOnboarded: false,
  userName: '',
  isSyncing: true
};

const STORAGE_KEY = 'execution_cofounder_data_v4';

const init = (initial) => {
  try {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...initial, ...parsed, status: STATES.IDLE, task: '', elapsed: 0, isPaletteOpen: false };
      }
    }
  } catch (e) {
    console.error("Failed to load state", e);
  }
  return initial;
};

function reducer(state, action) {
  switch (action.type) {
    case 'SYNC_FROM_CLOUD':
      return { ...state, ...action.payload, status: state.status, elapsed: state.elapsed, isSyncing: false };
    case 'COMPLETE_ONBOARDING':
      return { ...state, isOnboarded: true, userName: action.payload };
    case 'SET_VIEW_MODE':
      return { ...state, viewMode: action.payload };
    case 'SET_CUSTOM_DURATION':
      return { ...state, customDuration: action.payload };
    case 'UPDATE_SETTINGS':
      return { ...state, energySettings: { ...state.energySettings, ...action.payload } };
    case 'RESET_DATA':
      return { ...defaultState, viewMode: 'SETTINGS', isSyncing: false };
    case 'ADD_TASK':
      const newId = Math.max(0, ...state.dailyPlan.map(t => t.id), 0) + 1;
      const payload = typeof action.payload === 'string' ? { text: action.payload, duration: 25 } : action.payload;

      return {
        ...state,
        dailyPlan: [...state.dailyPlan, {
          id: newId,
          task: payload.text,
          duration: payload.duration || 25,
          completed: false,
          addedAt: Date.now()
        }]
      };
    case 'PARK_THOUGHT':
      const newParkId = Math.max(0, ...state.parkingLot.map(t => t.id), 0) + 1;
      return {
        ...state,
        parkingLot: [...state.parkingLot, { id: newParkId, text: action.payload, addedAt: Date.now() }]
      };
    case 'PROMOTE_PARKED':
      const itemToPromote = state.parkingLot.find(t => t.id === action.payload);
      if (!itemToPromote) return state;
      const promotedId = Math.max(0, ...state.dailyPlan.map(t => t.id), 0) + 1;
      return {
        ...state,
        parkingLot: state.parkingLot.filter(t => t.id !== action.payload),
        dailyPlan: [...state.dailyPlan, { id: promotedId, task: itemToPromote.text, duration: 25, completed: false, addedAt: Date.now() }]
      };
    case 'DELETE_PARKED':
      return { ...state, parkingLot: state.parkingLot.filter(t => t.id !== action.payload) };
    case 'DELETE_TASK':
      return { ...state, dailyPlan: state.dailyPlan.filter(t => t.id !== action.payload) };
    case 'UPDATE_TASK_DURATION':
      return {
        ...state,
        dailyPlan: state.dailyPlan.map(t => t.id === action.payload.id ? { ...t, duration: action.payload.duration } : t)
      };
    case 'TOGGLE_TASK_COMPLETION':
      return { ...state, dailyPlan: state.dailyPlan.map(t => t.id === action.payload ? { ...t, completed: !t.completed } : t) };
    case 'TOGGLE_SOUND':
      return { ...state, soundEnabled: !state.soundEnabled };
    case 'TOGGLE_NOISE':
      const newNoiseState = !state.noiseEnabled;
      if (state.status === STATES.ACTIVE) AudioEngine.toggleNoise(newNoiseState);
      return { ...state, noiseEnabled: newNoiseState };
    case 'ENABLE_NOTIFICATIONS':
      return { ...state, notificationsEnabled: true };
    case 'TOGGLE_PALETTE':
      return { ...state, isPaletteOpen: !state.isPaletteOpen };
    case 'SET_INTENTION':
      if (state.notificationsEnabled) NotificationEngine.requestPermission();
      return {
        ...state,
        status: STATES.PREPARING,
        task: action.payload.task,
        duration: action.payload.duration || (state.customDuration * 60),
        prepStartTime: Date.now(),
        elapsed: 0,
        viewMode: 'FOCUS',
        isPaletteOpen: false
      };
    case 'PANIC_START':
      if (state.notificationsEnabled) NotificationEngine.requestPermission();
      if (state.soundEnabled) AudioEngine.playStart();
      if (state.noiseEnabled) AudioEngine.toggleNoise(true);
      return {
        ...state,
        status: STATES.ACTIVE,
        task: 'EMERGENCY FOCUS',
        duration: 600,
        elapsed: 0,
        coachMode: COACH_MODES.URGENT,
        agentMessage: NARS_POLICIES.getAgentNudge(COACH_MODES.URGENT, 'EMERGENCY FOCUS', state.userName),
        viewMode: 'FOCUS',
        isPaletteOpen: false
      };
    case 'START_COUNTDOWN':
      if (state.soundEnabled) AudioEngine.playStart();
      const latency = (Date.now() - state.prepStartTime) / 1000;
      const determinedMode = NARS_POLICIES.decideInitialMode(latency, state.overrideMode, state.history);
      return {
        ...state,
        status: STATES.COUNTDOWN,
        coachMode: determinedMode,
        agentMessage: NARS_POLICIES.getAgentNudge(determinedMode, state.task, state.userName),
        elapsed: 3,
      };
    case 'TICK_COUNTDOWN':
      if (state.soundEnabled && state.elapsed > 0) AudioEngine.playCountdown();
      return { ...state, elapsed: state.elapsed - 1 };
    case 'START_ACTIVE':
      if (state.noiseEnabled) AudioEngine.toggleNoise(true);
      return { ...state, status: STATES.ACTIVE, elapsed: 0 };
    case 'TICK_SESSION':
      return { ...state, elapsed: state.elapsed + 1 };
    case 'PAUSE':
      if (state.noiseEnabled) AudioEngine.toggleNoise(false);
      return { ...state, status: STATES.PAUSED };
    case 'INTERRUPT':
      if (state.soundEnabled) AudioEngine.playAlert();
      if (state.notificationsEnabled) NotificationEngine.send('Focus Lost!', `Get back to: ${state.task}`);
      if (state.noiseEnabled) AudioEngine.toggleNoise(false);
      return {
        ...state,
        status: STATES.INTERRUPTED,
        agentMessage: NARS_POLICIES.getDistractionNudge(state.coachMode, state.userName)
      };
    case 'RESUME':
      if (state.noiseEnabled) AudioEngine.toggleNoise(true);
      return {
        ...state,
        status: STATES.ACTIVE,
        agentMessage: NARS_POLICIES.getAgentNudge(state.coachMode, state.task, state.userName)
      };
    case 'COMPLETE':
      if (state.soundEnabled) AudioEngine.playComplete();
      if (state.notificationsEnabled) NotificationEngine.send('Session Complete', `Well done on: ${state.task}`);
      if (state.noiseEnabled) AudioEngine.toggleNoise(false);
      const minutesEarned = Math.floor(state.duration / 60);
      return { ...state, status: STATES.REVIEW, totalFocusMinutes: (state.totalFocusMinutes || 0) + minutesEarned };
    case 'ABORT':
      if (state.noiseEnabled) AudioEngine.toggleNoise(false);
      return { ...state, status: STATES.IDLE, task: '' };
    case 'START_BREAK':
      return {
        ...state,
        status: STATES.BREAK,
        duration: action.payload * 60,
        elapsed: 0,
        agentMessage: "Recharge. Step away from the screen."
      };
    case 'TICK_BREAK':
      return { ...state, elapsed: state.elapsed + 1 };
    case 'FINISH_BREAK':
      if (state.soundEnabled) AudioEngine.playStart();
      return { ...state, status: STATES.IDLE, task: '' };
    case 'FINISH_REVIEW':
      const updatedPlan = state.dailyPlan.map(slot =>
        slot.task === state.task ? { ...slot, completed: true } : slot
      );
      return {
        ...state,
        status: action.payload.takeBreak ? STATES.IDLE : STATES.IDLE,
        task: '',
        streak: state.streak + 1,
        dailyPlan: updatedPlan,
        history: [{ task: state.task, rating: action.payload.rating, mode: state.coachMode, timestamp: Date.now(), duration: state.duration }, ...state.history]
      };
    case 'TOGGLE_WIDGET':
      return { ...state, isWidgetMode: !state.isWidgetMode };
    case 'SET_OVERRIDE_MODE':
      return { ...state, overrideMode: action.payload, coachMode: action.payload, isPaletteOpen: false };
    default:
      return state;
  }
}

// --- COMPONENTS (REDESIGNED) ---

const OnboardingModal = ({ dispatch }) => {
  const [name, setName] = useState('');
  return (
    <div className="absolute inset-0 z-50 bg-brand-black/90 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in font-sans">
      <div className="w-full max-w-md text-center bg-brand-darkGray p-10 rounded-4xl border border-white/5 shadow-2xl">
        <div className="mb-8 flex justify-center relative">
          <div className="w-20 h-20 bg-brand-lime/20 rounded-full flex items-center justify-center absolute animate-ping opacity-50"></div>
          <div className="w-20 h-20 bg-brand-lime rounded-full flex items-center justify-center relative z-10 shadow-[0_0_30px_rgba(200,250,61,0.4)]">
            <Brain size={40} className="text-brand-black" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">Co-founder</h1>
        <p className="text-gray-400 mb-10 text-lg font-light">I adapt to your energy levels to help you execute.</p>

        <div className="space-y-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && name && dispatch({ type: 'COMPLETE_ONBOARDING', payload: name })}
            className="w-full bg-brand-black border border-white/10 rounded-2xl px-6 py-4 text-white text-lg focus:border-brand-lime focus:outline-none transition-all placeholder:text-gray-600 focus:ring-2 focus:ring-brand-lime/50"
            placeholder="What should I call you?"
            autoFocus
          />
          <button
            disabled={!name}
            onClick={() => dispatch({ type: 'COMPLETE_ONBOARDING', payload: name })}
            className="w-full bg-brand-lime hover:bg-[#b3e035] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-brand-black text-lg px-6 py-4 rounded-2xl font-bold transition-all transform hover:scale-[1.02]"
          >
            Start Session
          </button>
        </div>
      </div>
    </div>
  );
};

const CommandPalette = ({ isOpen, dispatch, plan }) => {
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 50);
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredPlan = plan.filter(p => !p.completed && p.task.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="absolute inset-0 z-50 bg-brand-black/60 backdrop-blur-md flex items-start justify-center pt-32 animate-fade-in font-sans">
      <div className="w-full max-w-lg bg-brand-darkGray border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col ring-1 ring-white/5">
        <div className="flex items-center p-5 border-b border-white/5">
          <Command size={24} className="text-brand-lime mr-4" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') dispatch({ type: 'TOGGLE_PALETTE' });
              if (e.key === 'Enter' && query) {
                dispatch({ type: 'ADD_TASK', payload: query });
                dispatch({ type: 'SET_INTENTION', payload: { task: query } });
              }
            }}
            placeholder="What needs to be done?"
            className="bg-transparent flex-1 text-xl text-white outline-none placeholder-gray-500 font-light"
          />
          <button onClick={() => dispatch({ type: 'TOGGLE_PALETTE' })} className="p-2 hover:bg-white/5 rounded-full active:scale-95 transition-transform"><X size={20} className="text-gray-500" /></button>
        </div>

        <div className="max-h-80 overflow-y-auto p-3 space-y-1">
          {query === '' && (
            <>
              <div className="text-xs uppercase text-gray-500 font-bold px-3 py-2 tracking-wider">Quick Actions</div>
              <button onClick={() => dispatch({ type: 'PANIC_START' })} className="w-full text-left px-4 py-3 text-white hover:bg-white/5 active:bg-white/10 rounded-xl flex items-center gap-3 transition-colors group active:scale-95 transform duration-100">
                <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center group-hover:bg-red-500/30">
                  <AlertOctagon size={16} className="text-red-400" />
                </div>
                <span>Panic Mode (10m Urgent)</span>
              </button>
              <button onClick={() => dispatch({ type: 'SET_OVERRIDE_MODE', payload: COACH_MODES.BLUNT })} className="w-full text-left px-4 py-3 text-white hover:bg-white/5 active:bg-white/10 rounded-xl flex items-center gap-3 transition-colors group active:scale-95 transform duration-100">
                <div className="w-8 h-8 rounded-full bg-brand-lime/20 flex items-center justify-center group-hover:bg-brand-lime/30">
                  <Zap size={16} className="text-brand-lime" />
                </div>
                <span>Switch to Blunt Coach</span>
              </button>
            </>
          )}

          {filteredPlan.length > 0 && (
            <>
              <div className="text-xs uppercase text-gray-500 font-bold px-3 py-2 mt-2 tracking-wider">Tasks</div>
              {filteredPlan.map(t => (
                <button key={t.id} onClick={() => dispatch({ type: 'SET_INTENTION', payload: { task: t.task, duration: (t.duration || 25) * 60 } })} className="w-full text-left px-4 py-3 text-white hover:bg-white/5 active:bg-white/10 rounded-xl flex items-center gap-3 transition-colors group active:scale-95 transform duration-100">
                  <div className="w-8 h-8 rounded-full bg-brand-purple/20 flex items-center justify-center group-hover:bg-brand-purple/30">
                    <Play size={16} className="text-brand-purple" />
                  </div>
                  <span className="font-medium flex-1">{t.task}</span>
                  <span className="text-xs text-gray-500 font-mono">{NARS_POLICIES.formatDurationDisplay(t.duration || 25)}</span>
                </button>
              ))}
            </>
          )}

          {query && (
            <button onClick={() => {
              dispatch({ type: 'ADD_TASK', payload: query });
              dispatch({ type: 'SET_INTENTION', payload: { task: query } });
            }} className="w-full text-left px-4 py-3 text-brand-lime hover:bg-brand-lime/10 active:bg-brand-lime/20 rounded-xl flex items-center gap-3 transition-colors active:scale-95 transform duration-100">
              <Plus size={18} />
              <span className="font-semibold">Start "{query}" (25m)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const ProgressBar = ({ progress, colorClass }) => (
  <div className="h-2 w-full bg-brand-black rounded-full overflow-hidden border border-white/5">
    <div className={`h-full transition-all duration-1000 ease-linear ${colorClass} shadow-[0_0_10px_currentColor]`} style={{ width: `${progress}%` }} />
  </div>
);

const AgentBubble = ({ message, mode }) => {
  const colors = {
    [COACH_MODES.GENTLE]: 'bg-brand-purple/10 text-brand-purple border-brand-purple/20',
    [COACH_MODES.BLUNT]: 'bg-red-500/10 text-red-400 border-red-500/20',
    [COACH_MODES.URGENT]: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  };
  return (
    <div className={`px-6 py-4 rounded-3xl border mb-6 animate-fade-in backdrop-blur-sm ${colors[mode]}`}>
      <div className="flex items-center gap-3 mb-2 opacity-80">
        <Brain size={18} />
        <span className="text-xs font-bold uppercase tracking-widest">Agent • {mode}</span>
      </div>
      <p className="text-lg font-medium leading-relaxed">"{message}"</p>
    </div>
  );
};

const SettingsView = ({ settings, dispatch, user }) => {
  const [localSettings, setLocalSettings] = useState(settings);

  const handleSave = () => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: localSettings });
  };

  return (
    <div className="p-8 flex-1 flex flex-col animate-fade-in h-full overflow-y-auto custom-scrollbar font-sans">
      <h2 className="text-3xl font-light text-white mb-8 flex items-center gap-3">
        <Settings size={28} className="text-gray-400" />
        Settings
      </h2>

      <div className="space-y-6">
        <div className="bg-brand-darkGray rounded-3xl p-6 border border-white/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-lime/5 rounded-full filter blur-3xl -translate-y-1/2 translate-x-1/2"></div>

          <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-wider flex items-center gap-2 relative z-10">
            <Cloud size={16} className="text-brand-purple" /> Cloud Sync
          </h3>
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs text-gray-500 uppercase tracking-widest mb-1">User Identifier</span>
              <span className="font-mono text-white bg-black/30 px-3 py-1 rounded-lg border border-white/5">{user?.uid?.slice(0, 8) || 'Local'}...</span>
            </div>
            <div className="flex items-center gap-2 text-brand-lime bg-brand-lime/10 px-4 py-2 rounded-full border border-brand-lime/20">
              <div className="w-2 h-2 rounded-full bg-brand-lime animate-pulse"></div>
              <span className="text-xs font-bold">Active</span>
            </div>
          </div>
        </div>

        <div className="bg-brand-darkGray rounded-3xl p-6 border border-white/5">
          <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-wider flex items-center gap-2">
            <Zap size={16} className="text-brand-lime" /> Energy Profile
          </h3>
          <div className="space-y-6">
            <div className="bg-brand-black/50 p-4 rounded-2xl border border-white/5">
              <label className="text-xs text-gray-400 block mb-2 uppercase tracking-wider font-bold">Peak Flow (Start - End)</label>
              <div className="flex gap-4 items-center">
                <input type="number" min="0" max="23" value={localSettings.peakStart} onChange={e => setLocalSettings({ ...localSettings, peakStart: parseInt(e.target.value) })} className="bg-brand-black border border-gray-700 rounded-xl p-3 w-20 text-center text-white text-lg font-bold focus:border-brand-lime focus:ring-1 focus:ring-brand-lime outline-none" />
                <span className="text-gray-600">—</span>
                <input type="number" min="0" max="23" value={localSettings.peakEnd} onChange={e => setLocalSettings({ ...localSettings, peakEnd: parseInt(e.target.value) })} className="bg-brand-black border border-gray-700 rounded-xl p-3 w-20 text-center text-white text-lg font-bold focus:border-brand-lime focus:ring-1 focus:ring-brand-lime outline-none" />
              </div>
            </div>
            <div className="bg-brand-black/50 p-4 rounded-2xl border border-white/5">
              <label className="text-xs text-gray-400 block mb-2 uppercase tracking-wider font-bold">Energy Dip (Start - End)</label>
              <div className="flex gap-4 items-center">
                <input type="number" min="0" max="23" value={localSettings.dipStart} onChange={e => setLocalSettings({ ...localSettings, dipStart: parseInt(e.target.value) })} className="bg-brand-black border border-gray-700 rounded-xl p-3 w-20 text-center text-white text-lg font-bold focus:border-orange-400 focus:ring-1 focus:ring-orange-400 outline-none" />
                <span className="text-gray-600">—</span>
                <input type="number" min="0" max="23" value={localSettings.dipEnd} onChange={e => setLocalSettings({ ...localSettings, dipEnd: parseInt(e.target.value) })} className="bg-brand-black border border-gray-700 rounded-xl p-3 w-20 text-center text-white text-lg font-bold focus:border-orange-400 focus:ring-1 focus:ring-orange-400 outline-none" />
              </div>
            </div>
            <button onClick={handleSave} className="w-full py-4 bg-brand-white hover:bg-gray-200 active:scale-95 rounded-2xl text-brand-black font-bold flex items-center justify-center gap-2 transition-all">
              <Save size={18} /> Update Profile
            </button>
          </div>
        </div>

        <div className="bg-red-500/5 rounded-3xl p-6 border border-red-500/10">
          <h3 className="text-sm font-bold text-red-400 mb-2 uppercase tracking-wider">Zone Danger</h3>
          <button onClick={() => { if (confirm('Are you sure? This cannot be undone.')) dispatch({ type: 'RESET_DATA' }) }} className="text-sm text-red-400 hover:text-red-300 flex items-center gap-2 border border-red-900/50 px-4 py-3 rounded-xl hover:bg-red-500/10 active:scale-95 w-full justify-center transition-all mt-4">
            <RotateCcw size={16} /> Factory Reset App
          </button>
        </div>
      </div>
    </div>
  );
};

const RhythmView = ({ plan, parkingLot, dispatch }) => {
  const [newTask, setNewTask] = useState('');
  const [newDuration, setNewDuration] = useState(25);

  const handleAdd = () => {
    if (!newTask.trim()) return;

    let duration = newDuration;
    let text = newTask;

    // Regex for "2h 30m", "2.5h", "90m"
    const hoursMatch = newTask.match(/(\d+(?:\.\d+)?)h(?:\s*(\d+)m)?/);
    const minsMatch = newTask.match(/(\d+)m/);

    if (hoursMatch) {
      const hours = parseFloat(hoursMatch[1]);
      const mins = hoursMatch[2] ? parseInt(hoursMatch[2]) : 0;
      duration = Math.round(hours * 60 + mins);
      text = newTask.replace(/(\d+(?:\.\d+)?)h(?:\s*(\d+)m)?/, '').trim();
    } else if (minsMatch) {
      duration = parseInt(minsMatch[1]);
      text = newTask.replace(/(\d+)m/, '').trim();
    }

    dispatch({ type: 'ADD_TASK', payload: { text: text, duration: duration } });
    setNewTask('');
  };

  const renderTaskWithTags = (text) => {
    if (!text) return null; // Safety check
    const parts = text.split(/(#\w+)/g);
    return parts.map((part, i) => {
      if (part.startsWith('#')) {
        return <span key={i} className="text-brand-purple font-semibold">{part}</span>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className="p-8 flex-1 flex flex-col animate-fade-in h-full font-sans">
      <h2 className="text-3xl font-light text-white mb-8 flex items-center gap-3">
        <List size={28} className="text-brand-lime" />
        Rhythm
      </h2>

      <div className="flex flex-col gap-3 mb-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar no-scrollbar">
          {[15, 30, 45, 60, 90, 120].map(m => (
            <button
              key={m}
              onClick={() => setNewDuration(m)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all whitespace-nowrap ${newDuration === m ? 'bg-brand-lime text-brand-black border-brand-lime shadow-lg shadow-brand-lime/20 scale-105' : 'bg-brand-darkGray text-gray-400 border-white/10 hover:border-white/30 hover:bg-white/5'}`}
            >
              {NARS_POLICIES.formatDurationDisplay(m)}
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <div className="flex-1 flex bg-brand-darkGray border border-white/10 rounded-2xl focus-within:border-brand-lime focus-within:ring-1 focus-within:ring-brand-lime transition-all shadow-lg">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="Add task (e.g. 'Deep Work 2h 30m')..."
              className="flex-1 bg-transparent px-6 py-4 text-white text-lg focus:outline-none placeholder-gray-600"
            />
            <div className="flex items-center pr-4 border-l border-white/5 pl-4 gap-2 bg-black/20 rounded-r-2xl">
              <Clock size={16} className="text-gray-500" />
              <input
                type="number"
                min="1"
                max="300"
                value={newDuration}
                onChange={(e) => setNewDuration(parseInt(e.target.value) || 25)}
                className="w-12 bg-transparent text-white text-center focus:outline-none font-mono text-sm"
              />
              <span className="text-gray-500 text-sm">m</span>
            </div>
          </div>
          <button
            onClick={handleAdd}
            className="bg-brand-lime hover:bg-[#b3e035] active:scale-95 text-brand-black p-4 rounded-2xl transition-all shadow-lg shadow-brand-lime/20"
          >
            <Plus size={24} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-2 pb-20">
        {plan.length === 0 && (
          <div className="text-center text-gray-600 py-12 text-lg font-light">Your rhythm is empty.<br />Add a task to begin.</div>
        )}
        {plan.map((slot) => (
          <div key={slot.id} className={`group p-5 rounded-2xl border transition-all flex items-center justify-between ${slot.completed ? 'bg-green-900/10 border-green-500/10' : 'bg-brand-darkGray border-white/5 hover:border-white/20 hover:translate-x-1 hover:bg-white/5'}`}>
            <div className="flex items-center gap-4 flex-1 overflow-hidden">
              <button
                onClick={() => dispatch({ type: 'TOGGLE_TASK_COMPLETION', payload: slot.id })}
                className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all active:scale-90 ${slot.completed ? 'bg-green-500 border-green-500 text-brand-black scale-110' : 'border-gray-600 text-transparent hover:border-brand-lime'}`}
              >
                <CheckCircle size={14} fill="currentColor" />
              </button>
              <div className="flex-1 min-w-0">
                <div className={`truncate text-lg font-medium ${slot.completed ? 'text-gray-600 line-through decoration-2' : 'text-white'}`}>
                  {renderTaskWithTags(slot.task)}
                </div>
              </div>

              {!slot.completed && (
                <div className="flex items-center bg-black/20 rounded-lg px-3 py-1.5 border border-white/5 hover:border-white/20 transition-colors">
                  <input
                    type="number"
                    value={slot.duration || 25}
                    onChange={(e) => dispatch({ type: 'UPDATE_TASK_DURATION', payload: { id: slot.id, duration: parseInt(e.target.value) || 25 } })}
                    className="w-12 bg-transparent text-gray-400 text-right focus:outline-none focus:text-white font-mono text-sm"
                  />
                  <span className="text-gray-600 text-xs ml-1">m</span>
                </div>
              )}
            </div>

            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity ml-4">
              {!slot.completed && (
                <button
                  onClick={() => dispatch({ type: 'SET_INTENTION', payload: { task: slot.task, duration: (slot.duration || 25) * 60 } })}
                  className="text-brand-black bg-brand-lime hover:bg-white active:scale-95 p-2 rounded-xl transition-all shadow-lg"
                  title="Focus on this"
                >
                  <Play size={16} fill="currentColor" />
                </button>
              )}
              <button
                onClick={() => dispatch({ type: 'DELETE_TASK', payload: slot.id })}
                className="text-gray-500 hover:text-red-400 p-2 hover:bg-red-500/10 active:scale-95 rounded-xl transition-all"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}

        {/* Parking Lot Section */}
        {parkingLot && parkingLot.length > 0 && (
          <div className="mt-12 pt-6 border-t border-white/5">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Archive size={14} /> Parking Lot
            </h3>
            <div className="space-y-2">
              {parkingLot.map(parked => (
                <div key={parked.id} className="flex items-center justify-between p-4 bg-brand-darkGray/30 rounded-xl border border-white/5 hover:bg-brand-darkGray transition-colors group">
                  <span className="text-gray-400 text-sm truncate">{parked.text}</span>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => dispatch({ type: 'PROMOTE_PARKED', payload: parked.id })}
                      className="p-1.5 text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                      title="Promote to Task"
                    >
                      <ArrowUpCircle size={16} />
                    </button>
                    <button
                      onClick={() => dispatch({ type: 'DELETE_PARKED', payload: parked.id })}
                      className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const StatsView = ({ history, streak, totalMinutes }) => {
  const totalSessions = history.length;
  const preferredMode = useMemo(() => NARS_POLICIES.getPreferredMode(history) || 'Learning...', [history]);
  const currentLevel = NARS_POLICIES.getLevel(totalMinutes || 0);
  const levelProgress = NARS_POLICIES.getLevelProgress(totalMinutes || 0);

  const tagStats = useMemo(() => {
    const tags = {};
    history.forEach(h => {
      const found = h.task.match(/(#\w+)/g);
      if (found) {
        found.forEach(tag => {
          tags[tag] = (tags[tag] || 0) + (h.duration ? Math.floor(h.duration / 60) : 25);
        });
      }
    });
    return Object.entries(tags).sort((a, b) => b[1] - a[1]);
  }, [history]);

  const exportCSV = () => {
    const headers = "Date,Time,Task,Mode,Rating\n";
    const rows = history.map(h =>
      `${new Date(h.timestamp).toLocaleDateString()},${new Date(h.timestamp).toLocaleTimeString()},"${h.task}",${h.mode},${h.rating}`
    ).join("\n");

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `execution_log_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="p-8 flex-1 flex flex-col animate-fade-in overflow-y-auto custom-scrollbar font-sans">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-light text-white flex items-center gap-3">
          <BarChart2 size={28} className="text-brand-purple" />
          Performance
        </h2>
        <button onClick={exportCSV} className="text-xs flex items-center gap-2 bg-brand-darkGray hover:bg-white/10 active:scale-95 border border-white/10 px-4 py-2 rounded-full text-white transition-all font-bold uppercase tracking-wide">
          <Download size={14} /> CSV
        </button>
      </div>

      {/* Gamification Banner */}
      <div className="mb-8 p-6 bg-gradient-to-br from-brand-purple/20 to-brand-black border border-brand-purple/20 rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-brand-purple/20 rounded-full filter blur-3xl -translate-y-1/2 translate-x-1/2"></div>

        <div className="flex justify-between items-end mb-4 relative z-10">
          <div>
            <span className="text-xs font-bold text-brand-purple uppercase tracking-widest mb-1 block">Current Status</span>
            <div className="text-3xl font-bold text-white flex items-center gap-3">Level {currentLevel}</div>
          </div>
          <span className="text-sm text-gray-400 font-mono">{Math.floor(totalMinutes || 0)}m total focus</span>
        </div>

        <div className="h-3 w-full bg-black/50 rounded-full overflow-hidden border border-white/5 relative z-10">
          <div className="h-full bg-brand-purple transition-all duration-1000 ease-out shadow-[0_0_15px_#B59DE9]" style={{ width: `${levelProgress}%` }}></div>
        </div>
        <div className="mt-3 text-xs text-gray-400 text-right font-medium relative z-10">
          {60 - Math.floor(totalMinutes % 60)}m to level up
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="p-6 bg-brand-darkGray rounded-3xl text-center border border-white/5 hover:border-white/10 transition-colors">
          <div className="text-4xl font-bold text-white mb-2">{streak}</div>
          <div className="text-xs uppercase tracking-widest text-gray-500 font-bold">Day Streak</div>
        </div>
        <div className="p-6 bg-brand-darkGray rounded-3xl text-center border border-white/5 hover:border-white/10 transition-colors">
          <div className="text-4xl font-bold text-white mb-2">{totalSessions}</div>
          <div className="text-xs uppercase tracking-widest text-gray-500 font-bold">Sessions</div>
        </div>
      </div>

      {tagStats.length > 0 && (
        <div className="mb-8">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 ml-1">Focus Distribution</h3>
          <div className="flex flex-wrap gap-3">
            {tagStats.map(([tag, mins]) => (
              <div key={tag} className="bg-brand-darkGray px-4 py-2 rounded-xl text-sm text-gray-300 border border-white/5 flex items-center gap-2">
                <span className="text-brand-lime font-bold">{tag}</span>
                <span className="text-gray-500">|</span>
                <span className="font-mono">{mins}m</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mb-6 p-6 bg-brand-lime/5 border border-brand-lime/10 rounded-3xl relative overflow-hidden">
        <div className="flex items-start gap-4 relative z-10">
          <div className="p-3 bg-brand-lime/10 rounded-2xl text-brand-lime">
            <Brain size={24} />
          </div>
          <div>
            <span className="text-xs font-bold text-brand-lime uppercase tracking-wider mb-1 block">NARS Analysis</span>
            <p className="text-lg text-white font-light leading-snug">
              {preferredMode === 'Learning...'
                ? "I'm analyzing your flow patterns. Complete more sessions to unlock adaptive coaching."
                : `You execute best in ${preferredMode.toUpperCase()} mode. I've adapted my default style.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ---

export default function ExecutionCofounder() {
  const [state, dispatch] = useReducer(reducer, defaultState);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef(null);
  const inputRef = useRef(null);
  const [isIdle, setIsIdle] = useState(false);
  const idleTimerRef = useRef(null);
  const [energyWindow, setEnergyWindow] = useState(NARS_POLICIES.getEnergyWindow(state.energySettings));
  const [pipWindow, setPipWindow] = useState(null);

  const togglePiP = async () => {
    if (pipWindow) {
      pipWindow.close();
      setPipWindow(null);
      return;
    }

    if (!window.documentPictureInPicture) {
      alert("Your browser doesn't support Floating Widgets yet. Try Chrome or Edge.");
      return;
    }

    try {
      const pip = await window.documentPictureInPicture.requestWindow({
        width: 200,
        height: 160,
      });

      // Copy styles
      [...document.styleSheets].forEach((styleSheet) => {
        try {
          const cssRules = [...styleSheet.cssRules].map((rule) => rule.cssText).join('');
          const style = document.createElement('style');
          style.textContent = cssRules;
          pip.document.head.appendChild(style);
        } catch (e) {
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.type = styleSheet.type;
          link.media = styleSheet.media;
          link.href = styleSheet.href;
          pip.document.head.appendChild(link);
        }
      });

      // Add custom styles for PiP
      const style = document.createElement('style');
      style.textContent = `
        body { background-color: #1D1B1C; color: white; display: flex; flex-direction: column; height: 100vh; margin: 0; overflow: hidden; }
        .pip-container { flex: 1; display: flex; flex-direction: column; padding: 16px; }
      `;
      pip.document.head.appendChild(style);

      pip.addEventListener('pagehide', () => {
        setPipWindow(null);
      });

      setPipWindow(pip);
    } catch (err) {
      console.error("Failed to open PiP:", err);
    }
  };

  // --- FIREBASE AUTH & SYNC ---

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error("Auth error:", error);
        setLoading(false);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !db) return;
    const unsubscribe = onSnapshot(
      doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'userData'),
      (docSnapshot) => {
        if (docSnapshot.exists()) {
          const data = docSnapshot.data();
          dispatch({ type: 'SYNC_FROM_CLOUD', payload: data });
        } else {
          setLoading(false);
        }
      },
      (error) => console.error("Sync error:", error)
    );
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user || loading || !db) return;

    const { dailyPlan, parkingLot, history, streak, soundEnabled, notificationsEnabled, energySettings, totalFocusMinutes, isOnboarded, userName } = state;

    const saveData = setTimeout(() => {
      setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'userData'), {
        dailyPlan, parkingLot: parkingLot || [], history, streak, soundEnabled, notificationsEnabled, energySettings, totalFocusMinutes, isOnboarded, userName
      }, { merge: true }).catch(err => console.error("Save error:", err));
    }, 1000);

    return () => clearTimeout(saveData);
  }, [state.dailyPlan, state.parkingLot, state.history, state.streak, state.soundEnabled, state.notificationsEnabled, state.energySettings, state.totalFocusMinutes, state.isOnboarded, state.userName, user, loading]);


  // --- UI EFFECTS ---

  const resetIdleTimer = () => {
    setIsIdle(false);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (state.status === STATES.ACTIVE) {
      idleTimerRef.current = setTimeout(() => setIsIdle(true), 3000);
    }
  };

  useEffect(() => {
    window.addEventListener('mousemove', resetIdleTimer);
    window.addEventListener('keydown', resetIdleTimer);
    return () => {
      window.removeEventListener('mousemove', resetIdleTimer);
      window.removeEventListener('keydown', resetIdleTimer);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [state.status]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        dispatch({ type: 'TOGGLE_PALETTE' });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    setEnergyWindow(NARS_POLICIES.getEnergyWindow(state.energySettings));
    if (state.notificationsEnabled) NotificationEngine.requestPermission();
  }, [state.notificationsEnabled, state.energySettings]);

  useEffect(() => {
    if (state.status === STATES.IDLE && state.viewMode === 'FOCUS' && !state.isWidgetMode && !state.isPaletteOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [state.status, state.viewMode, state.isWidgetMode, state.isPaletteOpen]);

  useEffect(() => {
    // Don't add blur listener at all if PiP window is open
    if (pipWindow) return;

    const handleBlur = () => {
      if (state.status === STATES.ACTIVE) {
        dispatch({ type: 'INTERRUPT' });
      }
    };
    window.addEventListener('blur', handleBlur);
    return () => window.removeEventListener('blur', handleBlur);
  }, [state.status, pipWindow]);

  useEffect(() => {
    const runTimer = () => {
      if (state.status === STATES.COUNTDOWN) {
        if (state.elapsed <= 1) dispatch({ type: 'START_ACTIVE' });
        else dispatch({ type: 'TICK_COUNTDOWN' });
      } else if (state.status === STATES.ACTIVE) {
        if (state.elapsed >= state.duration) dispatch({ type: 'COMPLETE' });
        else dispatch({ type: 'TICK_SESSION' });
      } else if (state.status === STATES.BREAK) {
        if (state.elapsed >= state.duration) dispatch({ type: 'FINISH_BREAK' });
        else dispatch({ type: 'TICK_BREAK' });
      }
    };

    if ([STATES.COUNTDOWN, STATES.ACTIVE, STATES.BREAK].includes(state.status)) {
      timerRef.current = setInterval(runTimer, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [state.status, state.elapsed, state.duration]);

  // --- PERSISTENCE ---
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const { dailyPlan, parkingLot, history, streak, soundEnabled, notificationsEnabled, energySettings, totalFocusMinutes, isOnboarded, userName } = state;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        dailyPlan, parkingLot, history, streak, soundEnabled, notificationsEnabled, energySettings, totalFocusMinutes, isOnboarded, userName
      }));
    }
  }, [state]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const getThemeColor = () => {
    if (state.status === STATES.BREAK) return 'text-green-400 bg-green-400';
    if (state.coachMode === COACH_MODES.BLUNT) return 'text-red-500 bg-red-500';
    if (state.coachMode === COACH_MODES.URGENT) return 'text-orange-500 bg-orange-500';
    return 'text-brand-purple bg-brand-purple';
  };

  const getThemeBg = () => {
    return 'bg-brand-black border-white/5';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-black text-white font-sans">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-brand-lime/20 border-t-brand-lime rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Brain size={20} className="text-brand-lime" />
            </div>
          </div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500">Syncing Neural Core...</span>
        </div>
      </div>
    );
  }



  return (
    <div className={`min-h-screen text-white font-sans transition-colors duration-1000 flex flex-col items-center justify-center p-4 sm:p-8 bg-[#121212]`}>
      {!state.isOnboarded && !state.isSyncing && <OnboardingModal dispatch={dispatch} />}

      <div className={`w-full max-w-md bg-brand-black backdrop-blur-2xl border rounded-4xl shadow-2xl overflow-hidden relative flex flex-col transition-all duration-500 ${getThemeBg()}`} style={{ height: '800px', boxShadow: '0 0 50px -12px rgba(0, 0, 0, 0.7)' }}>

        <CommandPalette isOpen={state.isPaletteOpen} dispatch={dispatch} plan={state.dailyPlan} />

        {/* HEADER (Fades in Zen) */}
        <div className={`flex items-center justify-between p-6 transition-opacity duration-700 ${isIdle && state.status === STATES.ACTIVE ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${state.status === STATES.IDLE ? 'bg-gray-600' : 'bg-brand-lime animate-pulse shadow-[0_0_10px_#C8FA3D]'}`}></div>
            <span className="text-xs font-bold tracking-[0.25em] text-gray-400 uppercase font-sans">Cofounder</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => dispatch({ type: 'PANIC_START' })}
              className="p-2.5 rounded-xl text-red-400 hover:text-white hover:bg-red-500/20 active:scale-95 transition-all"
              title="Panic Mode"
            >
              <AlertOctagon size={18} />
            </button>
            <div className="h-4 w-px bg-white/10"></div>
            <button onClick={() => dispatch({ type: 'TOGGLE_SOUND' })} className={`p-2.5 rounded-xl active:scale-95 transition-all ${state.soundEnabled ? 'text-brand-lime bg-brand-lime/10' : 'text-gray-600 hover:text-gray-400'}`}>
              {state.soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button onClick={() => dispatch({ type: 'SET_VIEW_MODE', payload: 'SETTINGS' })} className={`p-2.5 rounded-xl active:scale-95 transition-all ${state.viewMode === 'SETTINGS' ? 'text-white bg-white/10' : 'text-gray-500 hover:text-gray-300'}`}>
              <Settings size={18} />
            </button>
            <button onClick={togglePiP} className="p-2.5 text-gray-500 hover:text-white active:scale-95 transition-all"><Minimize2 size={18} /></button>
          </div>
        </div>

        {/* VIEW CONTENT */}
        <div className="flex-1 flex flex-col relative overflow-hidden">
          {state.viewMode === 'SETTINGS' && <SettingsView settings={state.energySettings} dispatch={dispatch} user={user} />}
          {state.viewMode === 'PLAN' && <RhythmView plan={state.dailyPlan} parkingLot={state.parkingLot} dispatch={dispatch} />}
          {state.viewMode === 'STATS' && <StatsView history={state.history} streak={state.streak} totalMinutes={state.totalFocusMinutes} />}
          {state.viewMode === 'FOCUS' && (
            <>
              {state.status === STATES.IDLE && (
                <div className="flex-1 flex flex-col p-8 animate-fade-in">
                  <div className="flex-1 flex flex-col justify-center gap-8">
                    <div className="flex items-center justify-center gap-2 mb-4">
                      <div className={`px-4 py-1.5 rounded-full border border-white/10 bg-white/5 flex items-center gap-2 backdrop-blur-md`}>
                        <energyWindow.icon size={14} className={energyWindow.color} />
                        <span className={`text-xs font-bold uppercase tracking-widest ${energyWindow.color}`}>{energyWindow.label}</span>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Focus Target</label>
                      <div className="relative group">
                        <input ref={inputRef} type="text" placeholder="What's the mission?"
                          className="w-full bg-brand-darkGray border border-white/10 rounded-2xl px-6 py-5 text-2xl font-light text-white placeholder-gray-600 focus:border-brand-lime focus:outline-none focus:ring-2 focus:ring-brand-lime/20 transition-all shadow-xl"
                          onKeyDown={(e) => { if (e.key === 'Enter' && e.target.value) dispatch({ type: 'SET_INTENTION', payload: { task: e.target.value } }); }} />
                        <button className="absolute right-4 top-4 text-gray-500 hover:text-brand-lime p-2 bg-white/5 rounded-xl active:scale-90 transition-all"
                          onClick={() => {
                            if (inputRef.current && inputRef.current.value) {
                              dispatch({ type: 'SET_INTENTION', payload: { task: inputRef.current.value } });
                            }
                          }}><ChevronRight size={20} /></button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Duration</label>
                      <div className="flex flex-wrap gap-3">
                        {[15, 25, 45, 60].map(m => (
                          <button
                            key={m}
                            onClick={() => dispatch({ type: 'SET_CUSTOM_DURATION', payload: m })}
                            className={`flex-1 py-3 rounded-2xl text-sm font-bold border active:scale-95 transition-all ${state.customDuration === m ? 'bg-white text-brand-black border-white shadow-lg' : 'bg-brand-darkGray border-white/5 text-gray-400 hover:border-white/20 hover:bg-white/5'}`}
                          >
                            {m}m
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between items-center px-1">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Suggestions</span>
                        <span className="text-[10px] text-gray-600 font-mono">CMD+K</span>
                      </div>
                      <div className="grid grid-cols-1 gap-3 max-h-40 overflow-y-auto custom-scrollbar">
                        {state.dailyPlan.filter(p => p.task && !p.completed).slice(0, 3).map(p => (
                          <button key={p.id} onClick={() => dispatch({ type: 'SET_INTENTION', payload: { task: p.task, duration: (p.duration || 25) * 60 } })}
                            className="text-left p-4 rounded-2xl bg-brand-darkGray border border-white/5 hover:border-brand-purple/50 hover:bg-brand-purple/5 active:scale-[0.98] transition-all group flex items-center justify-between">
                            <span className="text-sm text-gray-300 group-hover:text-white truncate mr-2 font-medium">{p.task}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-500 font-mono">{p.duration || 25}m</span>
                              <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-brand-purple/20 transition-colors">
                                <Play size={10} className="text-gray-500 group-hover:text-brand-purple flex-shrink-0 ml-0.5" fill="currentColor" />
                              </div>
                            </div>
                          </button>
                        ))}
                        {state.dailyPlan.filter(p => p.task && !p.completed).length === 0 && (
                          <div className="p-6 text-center border border-dashed border-white/10 rounded-2xl text-gray-600 text-sm">
                            No tasks in rhythm. Enjoy the silence.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {state.status === STATES.PREPARING && (
                <div className="flex-1 flex flex-col p-8 animate-fade-in">
                  <div className="flex-1 flex flex-col justify-center items-center text-center">
                    <div className="mb-8 w-24 h-24 rounded-full bg-brand-lime/10 flex items-center justify-center border border-brand-lime/20 shadow-[0_0_40px_rgba(200,250,61,0.1)] animate-pulse-slow">
                      <Target size={40} className="text-brand-lime" />
                    </div>
                    <h1 className="text-4xl font-bold text-white leading-tight mb-4">{state.task}</h1>
                    <div className="flex items-center gap-2 text-xl text-gray-400 font-light mb-12">
                      <Clock size={20} />
                      <span>{Math.floor(state.duration / 60)} minutes</span>
                    </div>
                    <div className="flex gap-4 w-full">
                      <button onClick={() => dispatch({ type: 'ABORT' })} className="px-8 py-4 rounded-2xl bg-brand-darkGray text-gray-400 font-bold hover:bg-white/5 active:scale-95 border border-white/5 transition-all">Cancel</button>
                      <button onClick={() => dispatch({ type: 'START_COUNTDOWN' })} className="flex-1 px-8 py-4 rounded-2xl bg-brand-lime text-brand-black font-bold text-lg shadow-lg hover:bg-[#b3e035] active:scale-95 transition-all flex items-center justify-center gap-3">
                        <Play size={20} fill="currentColor" /> START
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {state.status === STATES.COUNTDOWN && (
                <div className="absolute inset-0 bg-black/90 z-20 flex items-center justify-center backdrop-blur-sm">
                  <div className="text-[180px] font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-800 animate-ping-short font-sans">{state.elapsed}</div>
                </div>
              )}

              {(state.status === STATES.ACTIVE || state.status === STATES.PAUSED || state.status === STATES.INTERRUPTED) && (
                <div className="flex-1 flex flex-col p-8 relative">
                  <div className={`transition-all duration-1000 ${isIdle ? 'opacity-0 -translate-y-4' : 'opacity-100'}`}>
                    <AgentBubble message={state.agentMessage} mode={state.coachMode} />
                  </div>

                  <div className="flex-1 flex flex-col items-center justify-center relative">
                    <div className={`absolute inset-0 bg-brand-lime/5 rounded-full filter blur-[100px] animate-pulse-slow pointer-events-none transition-opacity duration-1000 ${state.status === STATES.PAUSED ? 'opacity-0' : 'opacity-100'}`}></div>
                    <div className={`font-mono text-8xl font-bold tracking-tighter mb-4 tabular-nums relative z-10 drop-shadow-2xl ${getThemeColor().split(' ')[0]} ${state.status === STATES.ACTIVE ? 'animate-breathing' : ''}`}>{formatTime(state.duration - state.elapsed)}</div>
                    <div className="text-xl text-gray-400 font-light animate-pulse text-center max-w-[80%] truncate relative z-10">{state.task}</div>
                  </div>

                  <div className={`mt-6 mb-6 transition-all duration-700 ${isIdle ? 'opacity-0 translate-y-4 pointer-events-none' : 'opacity-100'}`}>
                    <input
                      type="text"
                      placeholder="Distracting thought? Park it here..."
                      className="w-full bg-brand-darkGray/50 border border-white/5 rounded-xl px-4 py-3 text-sm text-white focus:border-white/20 focus:bg-brand-darkGray outline-none placeholder-gray-600 transition-all text-center"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && e.target.value.trim()) {
                          dispatch({ type: 'PARK_THOUGHT', payload: e.target.value });
                          e.target.value = '';
                        }
                      }}
                    />
                  </div>

                  <div className={`mt-auto space-y-6 transition-all duration-700 ${isIdle ? 'opacity-0 translate-y-4 pointer-events-none' : 'opacity-100'}`}>
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => dispatch({ type: 'TOGGLE_NOISE' })}
                        className={`text-xs flex items-center gap-2 px-4 py-2 rounded-full transition-all border hover:scale-105 active:scale-95 ${state.noiseEnabled ? 'bg-brand-purple/20 border-brand-purple/50 text-brand-purple' : 'bg-gray-800 border-transparent text-gray-500'}`}
                      >
                        <Headphones size={14} /> {state.noiseEnabled ? 'Focus Audio On' : 'Audio Off'}
                      </button>
                      <div className="text-xs text-gray-500 font-mono tracking-widest">{Math.round((state.elapsed / state.duration) * 100)}% COMPLETE</div>
                    </div>
                    <ProgressBar progress={(state.elapsed / state.duration) * 100} colorClass={getThemeColor().split(' ')[1]} />
                    <div className="grid grid-cols-2 gap-4">
                      <button onClick={() => dispatch({ type: state.status === STATES.PAUSED ? 'RESUME' : 'PAUSE' })} className="py-4 bg-brand-darkGray hover:bg-white/10 active:scale-95 text-white rounded-2xl font-bold flex justify-center gap-2 transition-all border border-white/5">
                        {state.status === STATES.PAUSED ? <Play size={20} fill="currentColor" /> : <Pause size={20} fill="currentColor" />} {state.status === STATES.PAUSED ? 'Resume' : 'Pause'}
                      </button>
                      <button onClick={() => dispatch({ type: 'COMPLETE' })} className="py-4 bg-brand-white hover:bg-gray-200 active:scale-95 text-brand-black rounded-2xl font-bold flex justify-center gap-2 transition-all"><Square size={20} fill="currentColor" /> Finish</button>
                    </div>
                  </div>
                </div>
              )}

              {state.status === STATES.REVIEW && (
                <div className="flex-1 flex flex-col p-8 animate-fade-in text-center">
                  <div className="w-20 h-20 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/30 shadow-[0_0_30px_rgba(74,222,128,0.2)] animate-bounce"><CheckCircle size={40} /></div>
                  <h2 className="text-3xl font-bold text-white mb-2">Session Complete</h2>
                  <p className="text-gray-400 text-sm mb-10 font-light">How was your focus? <span className="text-brand-lime">Recommended Break: {NARS_POLICIES.getRecommendedBreak(state.duration)}m</span></p>

                  <div className="grid grid-cols-1 gap-3 mb-8">
                    {[{ label: 'High Energy Flow', icon: Zap, color: 'text-brand-lime', rating: 5 }, { label: 'Steady / Good', icon: Activity, color: 'text-blue-400', rating: 3 }, { label: 'Distracted / Low', icon: AlertTriangle, color: 'text-red-400', rating: 1 }].map(opt => (
                      <button key={opt.rating} onClick={() => dispatch({ type: 'FINISH_REVIEW', payload: { rating: opt.rating, takeBreak: false } })} className="flex items-center justify-between p-5 bg-brand-darkGray border border-white/5 hover:border-white/20 hover:bg-white/5 active:scale-[0.98] rounded-2xl group transition-all">
                        <div className="flex items-center gap-4"><opt.icon className={opt.color} size={24} /><span className="font-bold text-white text-lg">{opt.label}</span></div>
                        <span className="text-gray-600 group-hover:text-white text-xs uppercase font-bold tracking-widest">Log</span>
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-white/10 pt-6">
                    <button
                      onClick={() => dispatch({ type: 'START_BREAK', payload: NARS_POLICIES.getRecommendedBreak(state.duration) })}
                      className="w-full py-4 bg-brand-black border border-white/10 hover:bg-white/5 active:scale-95 text-white font-bold rounded-2xl flex items-center justify-center gap-3 transition-all"
                    >
                      <Coffee size={20} className="text-brand-purple" /> Take {NARS_POLICIES.getRecommendedBreak(state.duration)}m Break
                    </button>
                  </div>
                </div>
              )}

              {state.status === STATES.BREAK && (
                <div className="flex-1 flex flex-col p-8 animate-fade-in items-center justify-center text-center">
                  <div className="mb-8 animate-bounce text-brand-purple bg-brand-purple/10 p-6 rounded-full">
                    <Coffee size={48} />
                  </div>
                  <h2 className="text-4xl font-bold text-white mb-4">Recharge</h2>
                  <p className="text-brand-purple mb-12 text-xl font-light italic max-w-xs mx-auto">{state.agentMessage}</p>
                  <div className="font-mono text-7xl font-bold text-white mb-16">
                    {formatTime(state.duration - state.elapsed)}
                  </div>
                  <button onClick={() => dispatch({ type: 'FINISH_BREAK' })} className="px-10 py-4 border border-brand-purple/30 hover:bg-brand-purple/10 active:scale-95 text-brand-purple rounded-full flex items-center gap-3 transition-all font-bold uppercase tracking-wider text-sm">
                    Skip Break <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* BOTTOM NAV (Fades in Zen) */}
        <div className={`p-4 flex justify-center transition-opacity duration-700 ${isIdle && state.status === STATES.ACTIVE ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
          <div className="bg-brand-darkGray/80 backdrop-blur-md border border-white/10 rounded-full p-1.5 flex shadow-2xl">
            {[
              { id: 'PLAN', label: 'Rhythm', icon: List },
              { id: 'FOCUS', label: 'Focus', icon: Target },
              { id: 'STATS', label: 'Stats', icon: BarChart2 },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => dispatch({ type: 'SET_VIEW_MODE', payload: tab.id })}
                className={`px-6 py-3 rounded-full flex items-center gap-2 transition-all active:scale-90 ${state.viewMode === tab.id ? 'bg-brand-black text-white shadow-lg border border-white/5' : 'text-gray-500 hover:text-gray-300'}`}
              >
                <tab.icon size={18} className={state.viewMode === tab.id ? 'text-brand-lime' : ''} />
                {state.viewMode === tab.id && <span className="text-xs font-bold uppercase tracking-wide">{tab.label}</span>}
              </button>
            ))}
          </div>
        </div>

      </div>

      {pipWindow && createPortal(
        <div className="pip-container bg-brand-black h-full flex flex-col justify-center p-3 gap-3">
          <div className="flex items-center justify-between">
            <div className={`w-2 h-2 rounded-full ${state.status === STATES.ACTIVE ? getThemeColor().split(' ')[0] + ' animate-pulse shadow-[0_0_8px_currentColor]' : 'bg-gray-600'}`}></div>

            <span className="font-mono font-bold text-3xl tracking-tight">
              {state.status === STATES.ACTIVE || state.status === STATES.PAUSED ? formatTime(state.duration - state.elapsed) : `${state.customDuration}m`}
            </span>

            <button onClick={togglePiP} className="p-1.5 hover:bg-white/10 rounded-lg text-gray-500 hover:text-white transition-all">
              <X size={14} />
            </button>
          </div>

          <div className="flex gap-2 justify-center">
            {(state.status === STATES.ACTIVE || state.status === STATES.PAUSED) && (
              <>
                <button
                  onClick={() => dispatch({ type: state.status === STATES.PAUSED ? 'RESUME' : 'PAUSE' })}
                  className="p-2 bg-brand-darkGray hover:bg-white/10 rounded-lg transition-all flex-1"
                  title={state.status === STATES.PAUSED ? 'Resume' : 'Pause'}
                >
                  {state.status === STATES.PAUSED ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
                </button>
                <button
                  onClick={() => dispatch({ type: 'COMPLETE' })}
                  className="p-2 bg-brand-darkGray hover:bg-white/10 rounded-lg transition-all flex-1"
                  title="Finish"
                >
                  <Square size={16} fill="currentColor" />
                </button>
              </>
            )}
          </div>
        </div>,
        pipWindow.document.body
      )}
      <style>{`
        @keyframes ping-short { 0% { transform: scale(0.5); opacity: 0; } 50% { opacity: 1; } 100% { transform: scale(1.5); opacity: 0; } }
        @keyframes pulse-slow { 0%, 100% { opacity: 0.1; } 50% { opacity: 0.2; } }
        .animate-ping-short { animation: ping-short 1s cubic-bezier(0, 0, 0.2, 1) infinite; }
        .animate-pulse-slow { animation: pulse-slow 4s ease-in-out infinite; }
        .animate-fade-in { animation: fadeIn 0.5s ease-out forwards; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        body { background-color: #121212; font-family: 'Montserrat', sans-serif; }
      `}</style>
    </div>
  );
}