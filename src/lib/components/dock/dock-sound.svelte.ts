/*
 * Synthesized keycap sounds for the dock: no audio files, just Web Audio nodes.
 *
 * - The AudioContext is created on the first press, which is a user gesture, so
 *   autoplay rules are met and pages that never touch the dock never create one.
 * - `navigator.audioSession.type = 'ambient'` (Safari) respects the iPhone silent
 *   switch and doesn't pause music the visitor is already playing.
 * - On by default; the choice persists in localStorage. The pre-paint script in
 *   app.html mirrors it onto <html data-sound> so the mute key's icon is right
 *   before hydration.
 */
const STORAGE_KEY = 'dock-sound';
const MASTER_GAIN = 0.4;

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

/* ±4% so repeated presses don't sound like a loop. */
const jitter = (): number => 0.96 + Math.random() * 0.08;

class DockSound {
	enabled = $state(true);

	#context: AudioContext | null = null;
	#output: GainNode | null = null;
	#noise: AudioBuffer | null = null;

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
			this.press();
			this.release(0.07);
		}
	}

	/** Key going down: a muted "thock" of filtered noise over a short low thump. */
	press(): void {
		const ctx = this.#ready();
		if (!ctx) return;
		const at = ctx.currentTime;
		this.#hit(ctx, { at, frequency: 2200, q: 1.4, gain: 0.5, decay: 0.035 });
		this.#thump(ctx, { at, from: 140, to: 90, gain: 0.35, decay: 0.07 });
	}

	/** Key coming back up: a lighter, higher click. */
	release(delay = 0): void {
		const ctx = this.#ready();
		if (!ctx) return;
		this.#hit(ctx, {
			at: ctx.currentTime + delay,
			frequency: 3500,
			q: 2,
			gain: 0.18,
			decay: 0.015
		});
	}

	/** Theme switch: a soft slide, then a landing click timed to the thumb's spring. */
	toggle(toDark: boolean): void {
		const ctx = this.#ready();
		if (!ctx || !this.#noise || !this.#output) return;
		const at = ctx.currentTime;
		const [start, end] = toDark ? [3000, 1300] : [1300, 3000];

		const slide = ctx.createBufferSource();
		slide.buffer = this.#noise;
		slide.loop = true;
		const filter = ctx.createBiquadFilter();
		filter.type = 'bandpass';
		filter.Q.value = 0.9;
		filter.frequency.setValueAtTime(start, at);
		filter.frequency.exponentialRampToValueAtTime(end, at + 0.16);
		const gain = ctx.createGain();
		gain.gain.setValueAtTime(0, at);
		gain.gain.linearRampToValueAtTime(0.07, at + 0.03);
		gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.17);
		slide.connect(filter).connect(gain).connect(this.#output);
		slide.start(at);
		slide.stop(at + 0.18);

		const land = at + 0.17;
		this.#hit(ctx, { at: land, frequency: toDark ? 1800 : 2600, q: 1.6, gain: 0.4, decay: 0.03 });
		this.#thump(ctx, { at: land, from: toDark ? 110 : 150, to: 80, gain: 0.2, decay: 0.05 });
	}

	#apply(enabled: boolean): void {
		this.enabled = enabled;
		if (enabled) delete document.documentElement.dataset.sound;
		else document.documentElement.dataset.sound = 'off';
	}

	#ready(): AudioContext | null {
		if (!this.enabled || typeof window === 'undefined' || !window.AudioContext) return null;

		if (!this.#context) {
			const session = (navigator as AudioSessionNavigator).audioSession;
			if (session) session.type = 'ambient';

			const ctx = new AudioContext({ latencyHint: 'interactive' });
			const output = ctx.createGain();
			output.gain.value = MASTER_GAIN;
			output.connect(ctx.destination);

			/* 50ms of white noise, reused by every transient. */
			const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.05), ctx.sampleRate);
			const samples = noise.getChannelData(0);
			for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

			this.#context = ctx;
			this.#output = output;
			this.#noise = noise;
		}

		if (this.#context.state === 'suspended') void this.#context.resume();
		return this.#context;
	}

	/** A band-passed noise transient: the "click" part of a key. */
	#hit(
		ctx: AudioContext,
		{
			at,
			frequency,
			q,
			gain,
			decay
		}: { at: number; frequency: number; q: number; gain: number; decay: number }
	): void {
		if (!this.#noise || !this.#output) return;
		const source = ctx.createBufferSource();
		source.buffer = this.#noise;
		source.playbackRate.value = jitter();

		const filter = ctx.createBiquadFilter();
		filter.type = 'bandpass';
		filter.frequency.value = frequency * jitter();
		filter.Q.value = q;

		const envelope = ctx.createGain();
		envelope.gain.setValueAtTime(0, at);
		envelope.gain.linearRampToValueAtTime(gain, at + 0.001);
		envelope.gain.exponentialRampToValueAtTime(0.0001, at + decay);

		source.connect(filter).connect(envelope).connect(this.#output);
		source.start(at);
		source.stop(at + decay + 0.01);
	}

	/** A falling triangle tone: the body of the key bottoming out. */
	#thump(
		ctx: AudioContext,
		{
			at,
			from,
			to,
			gain,
			decay
		}: { at: number; from: number; to: number; gain: number; decay: number }
	): void {
		if (!this.#output) return;
		const pitch = jitter();
		const oscillator = ctx.createOscillator();
		oscillator.type = 'triangle';
		oscillator.frequency.setValueAtTime(from * pitch, at);
		oscillator.frequency.exponentialRampToValueAtTime(to * pitch, at + decay);

		const envelope = ctx.createGain();
		envelope.gain.setValueAtTime(0, at);
		envelope.gain.linearRampToValueAtTime(gain, at + 0.002);
		envelope.gain.exponentialRampToValueAtTime(0.0001, at + decay);

		oscillator.connect(envelope).connect(this.#output);
		oscillator.start(at);
		oscillator.stop(at + decay + 0.01);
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
