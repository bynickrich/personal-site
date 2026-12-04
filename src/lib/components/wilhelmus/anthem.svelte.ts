import { dockSound } from '#lib/components/dock/dock-sound.svelte.js';

/*
 * Het Wilhelmus, first verse, synthesized: no audio file. Melody from Valerius's
 * Nederlandtsche Gedenck-clanck (1626, public domain), in G as usually sung.
 * Each note is `pitch:beats`; a beat is a quarter note at ~85 bpm.
 */
const BEAT = 0.706;
const LINE_A =
	'D4:1 G4:1 G4:1 A4:.5 B4:.5 C5:.5 A4:.5 B4:1 A4:.5 B4:.5 C5:1 B4:1 A4:.5 G4:.5 A4:1 G4:3';
const VERSE = [
	LINE_A,
	LINE_A,
	'B4:.5 C5:.5 D5:2 E5:1 D5:2 C5:1 B4:1 A4:.5 B4:.5 C5:1 B4:1 A4:1 G4:1 A4:3',
	'D4:1 G4:.5 F#4:.5 G4:.5 A4:.5 B4:1 A4:2 G4:1 F#4:1 D4:1 E4:.5 F#4:.5 G4:1 G4:1 F#4:1 G4:3'
].join(' ');

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

interface Note {
	frequency: number;
	beats: number;
}

const parse = (score: string): Note[] =>
	score.split(' ').map((token) => {
		const [pitch, beats] = token.split(':');
		const match = /^([A-G])(#?)(\d)$/.exec(pitch);
		if (!match) throw new Error(`Bad note: ${token}`);
		const midi = 12 * (Number(match[3]) + 1) + SEMITONES[match[1]] + (match[2] ? 1 : 0);
		return { frequency: 440 * 2 ** ((midi - 69) / 12), beats: Number(beats) };
	});

const NOTES = parse(VERSE);

/* A brassy lead: a sawtooth and a square an octave down, through a low-pass. */
const LEVEL = 0.9;

class Anthem {
	playing = $state(false);
	/** Set when ⇧1 was pressed with sound switched off. */
	muted = $state(false);

	#bus: GainNode | null = null;
	#mutedTimer = 0;

	toggle(): void {
		if (this.playing) this.stop();
		else this.play();
	}

	play(): void {
		const channel = dockSound.channel();
		if (!channel) {
			this.muted = true;
			clearTimeout(this.#mutedTimer);
			this.#mutedTimer = window.setTimeout(() => (this.muted = false), 4000);
			return;
		}

		const { ctx, output } = channel;
		const bus = ctx.createGain();
		bus.gain.value = LEVEL;
		const tone = ctx.createBiquadFilter();
		tone.type = 'lowpass';
		tone.frequency.value = 2200;
		tone.Q.value = 0.7;
		tone.connect(bus).connect(output);

		let at = ctx.currentTime + 0.05;
		let last: OscillatorNode | null = null;
		for (const { frequency, beats } of NOTES) {
			const length = beats * BEAT;
			const envelope = ctx.createGain();
			envelope.gain.setValueAtTime(0, at);
			envelope.gain.linearRampToValueAtTime(0.3, at + 0.02);
			envelope.gain.setTargetAtTime(0.2, at + 0.02, 0.15);
			envelope.gain.setTargetAtTime(0, at + length - 0.06, 0.03);
			envelope.connect(tone);

			for (const [type, ratio, gain] of [
				['sawtooth', 1, 1],
				['square', 0.5, 0.35]
			] as const) {
				const osc = ctx.createOscillator();
				const level = ctx.createGain();
				osc.type = type;
				osc.frequency.value = frequency * ratio;
				level.gain.value = gain;
				osc.connect(level).connect(envelope);
				osc.start(at);
				osc.stop(at + length);
				last = osc;
			}
			at += length;
		}

		/* End on the audio clock, not a timer: if the context is suspended or
		   interrupted, the verse (and `playing`) waits with it. A stopped or
		   replaced verse no longer owns #bus, so its late `ended` is ignored. */
		if (last) {
			last.onended = () => {
				if (this.#bus === bus) this.#release();
			};
		}

		this.#bus = bus;
		this.playing = true;
		this.muted = false;
	}

	stop(): void {
		const bus = this.#bus;
		if (bus) {
			/* A short fade, then drop the graph; scheduled oscillators die with it. */
			bus.gain.setTargetAtTime(0, bus.context.currentTime, 0.03);
			window.setTimeout(() => bus.disconnect(), 200);
		}
		this.#release();
	}

	#release(): void {
		this.#bus = null;
		this.playing = false;
	}
}

export const anthem = new Anthem();
