/** Everything worth arguing about when judging how this feels. Times are in milliseconds. */
export const FEEL = { open: 400, turn: 520, hold: 4100, tilt: 7, curl: true };
export type Feel = typeof FEEL;

export type Tone = 'quiet' | 'next' | 'paper' | 'ink' | 'empty' | 'photo' | 'bare';

export const SECTIONS = [
	{ id: 'home', title: 'Design engineer' },
	{ id: 'katas', title: 'Katas' },
	{ id: 'ai', title: 'How I work with AI' },
	{ id: 'learning', title: 'How I learn' },
	{ id: 'work', title: 'Work' },
	{ id: 'about', title: 'About' },
	{ id: 'contact', title: 'Contact' }
] as const;

export type Section = (typeof SECTIONS)[number];

export interface Kata {
	id: string;
	number: number;
	name: string;
	brief: string;
	idea: string;
	/** Chapters worth writing, with the question each should answer. Only seen while developing. */
	plan: [title: string, question: string][];
	/** The part worth reading, copied from svelte-practice. */
	code?: string;
	note?: string;
}

export const TOTAL = 40;
export const DONE = 10;

const KATA_LIST: Omit<Kata, 'number'>[] = [
	{
		id: 'counter',
		plan: [
			[
				'Tabular numbers',
				'Why does the number jiggle without tabular-nums? Show both side by side.'
			],
			[
				'Disabled, or just quiet?',
				'When is aria-disabled kinder than disabled? What happens to focus at zero?'
			]
		],
		name: 'Counter',
		brief: 'A counter with − and + buttons. It can’t drop below 0, and − is disabled at 0.',
		idea: '$state turns a plain variable into something the template watches.'
	},
	{
		id: 'textarea',
		plan: [
			['Store less', 'What goes wrong if you store the count instead of deriving it?'],
			[
				'A box that fits its words',
				'field-sizing: content. What did it take before, and who supports it now?'
			],
			[
				'Telling people they’re running out',
				'When should a live region speak, so it helps and doesn’t nag?'
			]
		],
		name: 'Textarea',
		brief: 'A 140-character textarea that says how many are left, and warns you under 20.',
		idea: '$derived is a formula, like a spreadsheet cell. Store the text and derive the rest.',
		code: `const MAX_CHARS = 140;
let comments = $state('');
let remainingChars = $derived(MAX_CHARS - comments.length);
let status = $derived(
	remainingChars <= 0 ? 'danger' : remainingChars < 20 ? 'warning' : 'ok'
);`
	},
	{
		id: 'temperature',
		plan: [
			[
				'One truth, two inputs',
				'Why keep only Celsius? What does the class’s getter and setter buy you?'
			],
			[
				'Rounding without lying',
				'How do you show one decimal place without the other input drifting?'
			]
		],
		name: 'Temperature',
		brief: 'Celsius and Fahrenheit inputs. Typing in either one updates the other.',
		idea: 'Pick one value as the truth and convert on the way in and out.',
		code: `export class Temp {
	#celsius = $state<number | null>(0);

	get f(): number | null {
		return this.#celsius == null ? null : round((this.#celsius * 9) / 5 + 32);
	}
	set f(v: number | null) {
		this.#celsius = v == null ? null : ((v - 32) * 5) / 9;
	}
}`
	},
	{
		id: 'loot',
		plan: [
			[
				'Rows that know who they are',
				'What breaks when the each block has no key? Make it visible.'
			],
			['Moving house', 'View transitions or animate:flip when a row is ticked and moves?'],
			['Styling the parent', ':has(:checked), and what it replaced.']
		],
		name: 'Loot list',
		brief: 'A checklist of loot with a running total, and an input that adds more on Enter.',
		idea: '$state arrays are deep proxies, so push() and item.done = true just work.',
		code: `function addLoot(event: SubmitEvent) {
	event.preventDefault();
	const title = dirtyTitle.trim();

	if (!title) return;

	loot.push({ id: crypto.randomUUID(), title, isCompleted: false });
	dirtyTitle = '';
}`
	},
	{
		id: 'accent',
		plan: [
			['A theme in one line', 'How far can one custom property reach?'],
			[
				'Colours from one colour',
				'Relative color syntax and color-mix(): hover, border and tint from a single value.'
			],
			[
				'Readable on anything',
				'contrast-color(), its support, and what to do until it’s everywhere.'
			]
		],
		name: 'Accent picker',
		brief: 'Four swatches. The one you pick recolours the card’s border, heading and button.',
		idea: 'Custom properties inherit. Set one at the top and everything inside can use it.',
		code: `<input
	type="radio"
	name="colors"
	value={hex}
	bind:group={accent}
	style:--color={hex}
/>

<div class="card" style:--accent={accent}>`
	},
	{
		id: 'badge',
		plan: [
			['Let TypeScript hold the line', 'What happens when someone types variant="mythic"?'],
			['Leaving the door open', 'Why do rest props matter to whoever uses the component next?']
		],
		name: 'Badge',
		brief: 'One badge, four rarities: common, rare, epic and legendary.',
		idea: 'A component’s API is its props. Rest props keep it open for things you didn’t plan for.',
		code: `interface Props extends HTMLAttributes<HTMLSpanElement> {
	variant?: 'common' | 'rare' | 'epic' | 'legendary';
	children: Snippet;
}

let { variant = 'common', children, ...rest }: Props = $props();

<span data-variant={variant} {...rest}>{@render children()}</span>`
	},
	{
		id: 'panel',
		plan: [
			['Slots for grown-ups', 'What can a snippet do that a string prop can’t?'],
			['No header, no element', 'Why not hide it with CSS? What would a screen reader find?']
		],
		name: 'Panel',
		brief: 'A panel with an optional header and footer. No header passed means no header element.',
		idea: 'Snippets are chunks of markup you pass like props.',
		code: `<section {...rest}>
	{#if header}
		<header>{@render header()}</header>
	{/if}

	<div class="body">{@render children()}</div>

	{#if footer}
		<footer>{@render footer()}</footer>
	{/if}
</section>`
	},
	{
		id: 'accordion',
		plan: [
			['The browser did it first', 'What do details and summary give you for free?'],
			[
				'Animating to auto',
				'interpolate-size, calc-size() and ::details-content. What happens without them?'
			],
			['One at a time', 'The name attribute, and when an exclusive accordion annoys people.'],
			['Turning the chevron', 'Timing it against the panel, and reduced motion.']
		],
		name: 'Accordion',
		brief: 'Three questions with a rotating chevron and a smooth open.',
		idea: 'The platform already ships the behaviour. Your job is the feel.',
		code: `let { summary, children, open = $bindable(false), ...rest }: Props = $props();

<details bind:open {...rest}>
	<summary>{@render summary()}</summary>
	<div class="content">
		{@render children()}
	</div>
</details>`
	},
	{
		id: 'stepper',
		plan: [],
		name: 'Stepper',
		brief: 'A stepper the parent can bind to, with limits and arrow keys.',
		idea: 'Props flow down by default. $bindable is opting in to letting a child write back.',
		code: `{#key value}
	<span
		class="digits"
		in:fly={{ y: \`\${direction * 100}%\`, duration: rollDuration, easing: cubicOut }}
		out:fly={{ y: \`\${direction * -100}%\`, duration: rollDuration, easing: cubicOut }}
	>
		{value}
	</span>
{/key}`
	},
	{
		id: 'tabs',
		plan: [
			['The pattern, by the book', 'What does the APG ask for, and why each piece?'],
			[
				'One stop on the Tab key',
				'What does moving focus feel like without it? Let people try both.'
			],
			['Hidden, but findable', 'hidden="until-found" and what it does for find in page.']
		],
		name: 'Tabs',
		brief: 'Three tabs you can arrow between, with only the active one in the tab order.',
		idea: 'Accessibility is mostly copying a known pattern exactly.',
		note: 'I had AI build the core of this one, so I’m redoing it by hand.'
	},
	{
		id: 'stopwatch',
		plan: [
			[
				'What time is it, really?',
				'Why does counting ticks drift, and what do you measure instead?'
			],
			['Saying a duration', 'Intl.DurationFormat: what it handles that padStart doesn’t.'],
			['Digits that hold still', 'Showing hundredths without the layout shaking.']
		],
		name: 'Stopwatch',
		brief: 'Start, stop, reset and lap, with the newest lap first.',
		idea: 'An $effect keeps the outside world in sync with your state. Return a function to undo it.',
		note: 'On the bench now.'
	}
];

export const KATA_TONES: Partial<Record<number, Tone>> = {
	1: 'paper',
	4: 'ink',
	5: 'next',
	6: 'ink',
	8: 'paper',
	9: 'ink',
	11: 'paper'
};

export const KATAS: Kata[] = KATA_LIST.map((kata, index) => ({ ...kata, number: index + 1 }));

/** Topics at each level in svelte-practice/PROGRESS.md, 21 December 2026. */
export const SKILLS = [
	{ level: 3, label: 'From memory', count: 39 },
	{ level: 2, label: 'With help', count: 27 },
	{ level: 1, label: 'Seen it', count: 11 },
	{ level: 0, label: 'Not yet', count: 100 }
] as const;

/** Nick's messages from 21 December 2026, spelling included. */
export const BEATS = [
	{
		title: 'First concepts',
		said: 'Ehhh not feeling any of the concepts the visuals feel off honestly.',
		then: 'I scrapped the first round and sent the AI back to look for better references.'
	},
	{
		title: 'Finding Metro',
		said: 'B might make more sense if the dock is removed and takes heavy inspo from Windows Metro UI',
		then: 'The AI picked A. I saw something in B. Dropping the dock made room for a panorama.'
	},
	{
		title: 'Where to look',
		said: 'the main point is we are controlling where the viewers eye is going',
		then: 'I wanted one moving part to catch your eye. That meant the others had to hold still.'
	},
	{
		title: 'Testing motion',
		said: 'lets made a code demo of this setup so we can see how that animations feel',
		then: 'I took the design out of Figma. I needed to feel the timing in a browser.'
	},
	{
		title: 'Rolling digits',
		said: 'When its counting up the smaller digits get turned into mush its counting so fast lol',
		then: 'I slowed the stepper down. Both digits now roll together and settle before the next count.'
	}
] as const;
