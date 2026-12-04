/*
 * Synthesized keycap sounds for the dock: no audio files, just Web Audio nodes.
 *
 * - The AudioContext is created on the first press, which is a user gesture, so
 *   autoplay rules are met and pages that never touch the dock never create one.
 * - `navigator.audioSession.type = 'ambient'` (Safari) respects the iPhone silent
 *   switch and doesn't pause music the visitor is already playing.
 * - On by default; the choice persists in localStorage.
 */
const STORAGE_KEY = 'dock-sound';
const MASTER_GAIN = 0.4;

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

/* Stem and keycap partials: inharmonic, so they read as plastic rather than a note. */
const CLACK_PARTIALS = [
	{ frequency: 1450, gain: 0.22, decay: 0.032 },
	{ frequency: 2650, gain: 0.14, decay: 0.02 },
	{ frequency: 4100, gain: 0.08, decay: 0.011 }
] as const;

/* A random factor within ±amount of 1. */
const vary = (amount: number): number => 1 + (Math.random() * 2 - 1) * amount;

/**
 * A key's own character, fixed for its lifetime: on a real board every key sounds
 * a little different (position on the plate, cap shape, how the stem sits).
 */
export interface KeyVoice {
	/** Pitch of the whole clack. */
	pitch: number;
	/** Cutoff of the tick: higher is brighter and sharper. */
	brightness: number;
	/** How long the partials ring. */
	ring: number;
	/** Detune of each partial, so keys differ in timbre, not only pitch. */
	partials: readonly number[];
}

export const createKeyVoice = (): KeyVoice => ({
	pitch: vary(0.06),
	brightness: vary(0.15),
	ring: vary(0.15),
	partials: CLACK_PARTIALS.map(() => vary(0.04))
});

/* For sounds with no key behind them, like the confirm when sound is switched on. */
const NEUTRAL_VOICE: KeyVoice = {
	pitch: 1,
	brightness: 1,
	ring: 1,
	partials: CLACK_PARTIALS.map(() => 1)
};

/* The audio graph, built together on the first press so nothing is half-ready. */
interface Audio {
	ctx: AudioContext;
	output: GainNode;
	/** 50ms of white noise, reused by every tick. */
	noise: AudioBuffer;
}

/* One sound event: when it starts, its peak gain and how long it takes to die away. */
interface Burst {
	at: number;
	frequency: number;
	gain: number;
	decay: number;
}

class DockSound {
	enabled = $state(true);

	#audio: Audio | null = null;

	/** Read the stored choice and follow changes from other tabs. Returns a cleanup. */
	sync(): () => void {
		this.#apply(readStored());
		const onStorage = (event: StorageEvent): void => {
			if (event.key === STORAGE_KEY || event.key === null) this.#apply(readStored());
		};
		window.addEventListener('storage', onStorage);
		return () => window.removeEventListener('storage', onStorage);
	}

	setEnabled(enabled: boolean): void {
		this.#apply(enabled);
		try {
			if (enabled) localStorage.removeItem(STORAGE_KEY);
			else localStorage.setItem(STORAGE_KEY, 'off');
		} catch {
			/* Storage blocked: the choice still holds for this page view. */
		}
		/* Confirm that sound is back on. */
		if (enabled) {
			this.press(NEUTRAL_VOICE);
			this.release(NEUTRAL_VOICE, 0.07);
		}
	}

	/**
	 * Key bottoming out: the full Type R clack. Returns whether it sounded, so the
	 * caller can skip the matching release (e.g. when this press turns sound on).
	 */
	press(voice: KeyVoice): boolean {
		const audio = this.#ready();
		if (!audio) return false;
		this.#clack(audio, voice, {
			at: audio.ctx.currentTime,
			level: 1,
			pitch: 1,
			length: 1,
			body: true
		});
		return true;
	}

	/** Key coming back up: the long pole hitting the top housing, higher and lighter. */
	release(voice: KeyVoice, delay = 0): void {
		const audio = this.#ready();
		if (!audio) return;
		this.#clack(audio, voice, {
			at: audio.ctx.currentTime + delay,
			level: 0.5,
			pitch: 1.22,
			length: 0.7,
			body: false
		});
	}

	/** A light click for switches and segments: the upstroke alone. */
	click(): void {
		this.release(NEUTRAL_VOICE);
	}

	/**
	 * The shared audio context and output for other synthesized sounds (the
	 * Wilhelmus), so they follow the same mute switch.
	 * Null while sound is off. Call it from a user gesture.
	 */
	channel(): { ctx: AudioContext; output: GainNode } | null {
		const audio = this.#ready();
		return audio && { ctx: audio.ctx, output: audio.output };
	}

	#apply(enabled: boolean): void {
		this.enabled = enabled;
	}

	#ready(): Audio | null {
		if (!this.enabled || typeof window === 'undefined' || !window.AudioContext) return null;

		if (!this.#audio) {
			const session = (navigator as AudioSessionNavigator).audioSession;
			if (session) session.type = 'ambient';

			const ctx = new AudioContext({ latencyHint: 'interactive' });
			const output = ctx.createGain();
			output.gain.value = MASTER_GAIN;
			output.connect(ctx.destination);

			const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.05), ctx.sampleRate);
			const samples = noise.getChannelData(0);
			for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

			this.#audio = { ctx, output, noise };
		}

		/* A touch pointerdown isn't a user activation, so the very first tap's press can
		   be refused here; the release (pointerup) then resumes it. Nothing to report. */
		if (this.#audio.ctx.state === 'suspended') this.#audio.ctx.resume().catch(() => {});
		return this.#audio;
	}

	/*
	 * A Type R-style clack (Gateron x Sillyworks: long-pole POM stem, 3mm travel,
	 * no pre-travel). The pole striking the housing gives a bright tick; the stem
	 * and cap ring for a few tens of milliseconds at inharmonic, plasticky partials;
	 * a little low body keeps it from sounding tinny. `pitch` and `length` scale the
	 * partials so the upstroke reads as the same switch.
	 *
	 * Variance comes in two layers: the key's voice (stable, so each key keeps its
	 * own sound) and a smaller per-stroke wobble in force, pitch, brightness and
	 * ring, so no two presses of the same key are identical.
	 */
	#clack(
		audio: Audio,
		voice: KeyVoice,
		{
			at,
			level,
			pitch,
			length,
			body
		}: { at: number; level: number; pitch: number; length: number; body: boolean }
	): void {
		/* How hard this stroke landed: louder strokes ring a touch longer. */
		const force = vary(0.15);
		const tune = pitch * voice.pitch * vary(0.025);
		const ring = length * voice.ring * (0.9 + force * 0.1);
		const strike = level * force;

		this.#tick(audio, {
			at,
			frequency: 3200 * tune * voice.brightness * vary(0.1),
			gain: 0.5 * strike * vary(0.2),
			decay: 0.006 * ring * vary(0.2)
		});
		CLACK_PARTIALS.forEach((partial, index) => {
			this.#ring(audio, {
				/* Up to 0.6ms of spread, so the partials don't always start in phase. */
				at: at + Math.random() * 0.0006,
				frequency: partial.frequency * tune * (voice.partials[index] ?? 1) * vary(0.01),
				gain: partial.gain * strike * vary(0.2),
				decay: partial.decay * ring * vary(0.15)
			});
		});
		if (body) {
			this.#ring(audio, {
				at,
				frequency: 230 * tune * vary(0.05),
				gain: 0.1 * strike * vary(0.2),
				decay: 0.028 * vary(0.15)
			});
		}
	}

	/** High-passed noise burst: the hard edge of plastic on plastic. */
	#tick(audio: Audio, burst: Burst): void {
		const { ctx, noise } = audio;
		const source = ctx.createBufferSource();
		source.buffer = noise;
		source.playbackRate.value = vary(0.04);

		const filter = ctx.createBiquadFilter();
		filter.type = 'highpass';
		filter.frequency.value = burst.frequency;
		filter.Q.value = 0.7;

		source.connect(filter).connect(this.#envelope(audio, burst, 0.0005));
		source.start(burst.at);
		source.stop(burst.at + burst.decay + 0.01);
	}

	/** A decaying sine that sags slightly in pitch, like a struck piece of plastic. */
	#ring(audio: Audio, burst: Burst): void {
		const { at, frequency, decay } = burst;
		const oscillator = audio.ctx.createOscillator();
		oscillator.frequency.setValueAtTime(frequency, at);
		oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.96, at + decay);

		oscillator.connect(this.#envelope(audio, burst, 0.001));
		oscillator.start(at);
		oscillator.stop(at + decay + 0.01);
	}

	/** A gain into the output that rises to `gain` over `attack`, then decays away. */
	#envelope({ ctx, output }: Audio, { at, gain, decay }: Burst, attack: number): GainNode {
		const envelope = ctx.createGain();
		envelope.gain.setValueAtTime(0, at);
		envelope.gain.linearRampToValueAtTime(gain, at + attack);
		envelope.gain.exponentialRampToValueAtTime(0.0001, at + decay);
		envelope.connect(output);
		return envelope;
	}
}

const readStored = (): boolean => {
	try {
		return localStorage.getItem(STORAGE_KEY) !== 'off';
	} catch {
		return true;
	}
};

export const dockSound = new DockSound();
