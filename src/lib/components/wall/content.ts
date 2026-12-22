/** Everything worth arguing about when judging how this feels. Times are in milliseconds. */
export const FEEL = { open: 400, turn: 500, hold: 3500, tilt: 7, curl: true };
export type Feel = typeof FEEL;

export interface Section {
	id: string;
	title: string;
	/** Tile maps, drawn like grid-template-areas: three rows on wide screens, four on tall ones. */
	wide: string[];
	tall: string[];
	/** Room for the intro beside the tiles, on wide screens only. */
	lead?: boolean;
}

export const SECTIONS: Section[] = [
	{
		id: 'home',
		title: 'Nick Richardson',
		lead: true,
		wide: ['hero hero ai', 'hero hero about', 'editor editor contact'],
		tall: ['hero hero', 'hero hero', 'ai about', 'editor contact']
	},
	{
		id: 'katas',
		title: 'Katas',
		wide: ['k1 k2 k2 k7 k8 k8 togo', 'k3 k3 k4 k9 k8 k8 togo', 'k5 k6 k4 k10 k10 k11 k11'],
		tall: [
			'k1 k5 k4 k9 k10 k10',
			'k2 k2 k4 k9 k11 k11',
			'k3 k3 k8 k8 k11 k11',
			'k6 k7 k8 k8 togo togo'
		]
	},
	{
		id: 'ai',
		title: 'How I work with AI',
		wide: ['rule rule ladder ladder map', 'rule rule ladder ladder map', 'log log slip slip map'],
		tall: [
			'rule rule map map',
			'rule rule map map',
			'ladder ladder log log',
			'ladder ladder slip slip'
		]
	},
	{
		id: 'about',
		title: 'About',
		wide: [
			'me me record record clock clock',
			'me me record record school school',
			's1 s1 s2 s2 s3 s3'
		],
		tall: ['me me s1 s1', 'me me s2 s2', 'record record s3 s3', 'record record clock school']
	},
	{
		id: 'contact',
		title: 'Contact',
		wide: ['hello hello', 'hello hello', 'github start'],
		tall: ['hello hello', 'hello hello', 'github github', 'start start']
	}
];

export interface Kata {
	id: string;
	number: number;
	name: string;
	brief: string;
	idea: string;
	/** The part worth reading, copied from svelte-practice. */
	code?: string;
	note?: string;
}

export const TOTAL = 40;
export const DONE = 10;

const KATA_LIST: Omit<Kata, 'number'>[] = [
	{
		id: 'counter',
		name: 'Counter',
		brief: 'A counter with − and + buttons. It can’t drop below 0, and − is disabled at 0.',
		idea: '$state turns a plain variable into something the template watches.'
	},
	{
		id: 'textarea',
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
		name: 'Tabs',
		brief: 'Three tabs you can arrow between, with only the active one in the tab order.',
		idea: 'Accessibility is mostly copying a known pattern exactly.',
		note: 'I had AI build the core of this one, so I’m redoing it by hand.'
	},
	{
		id: 'stopwatch',
		name: 'Stopwatch',
		brief: 'Start, stop, reset and lap, with the newest lap first.',
		idea: 'An $effect keeps the outside world in sync with your state. Return a function to undo it.',
		note: 'On the bench now.'
	}
];

export const KATAS: Kata[] = KATA_LIST.map((kata, index) => ({ ...kata, number: index + 1 }));

/** The address of a section or a kata. */
export const pathTo = (id: string): string =>
	id === 'home' ? '' : findKata(id) ? `katas/${id}` : id;
export const readPath = (path = ''): { id: string; kata?: Kata } | undefined => {
	const kata = path.startsWith('katas/') ? findKata(path.slice(6)) : undefined;
	if (kata) return { id: kata.id, kata };
	const id = path || 'home';
	return path !== 'home' && SECTIONS.some((section) => section.id === id) ? { id } : undefined;
};
export const findKata = (value: string): Kata | undefined =>
	KATAS.find((kata) => kata.id === value);
/** The tile that belongs to a kata on the wall. */
export const kataTile = (kata: Kata): string => `k${kata.number}`;

export const kataPage = (kata: Kata): Section => ({
	id: kata.id,
	title: kata.name,
	...(kata.code
		? {
				wide: [
					'stage stage code code code',
					'stage stage code code code',
					'brief brief write write next'
				],
				tall: [
					'stage stage code code',
					'stage stage code code',
					'brief brief write write',
					'brief brief next next'
				]
			}
		: {
				wide: ['stage stage brief brief', 'stage stage brief brief', 'write write next next'],
				tall: ['stage stage', 'brief brief', 'write write', 'next next']
			})
});

/** The hint ladder from svelte-practice/AGENTS.md. */
export const RUNGS = [
	{ name: 'A question', text: 'It points me at the right area.' },
	{ name: 'The concept', text: 'It names the idea and links the docs.' },
	{ name: 'The shape', text: 'The order of steps, with no real syntax.' },
	{ name: 'A cousin', text: 'The same idea, worked out somewhere else.' },
	{ name: 'One line, with blanks', text: 'return () => ____(id)' }
] as const;

/** Topics at each level in svelte-practice/PROGRESS.md, 21 December 2026. */
export const SKILLS = [
	{ level: 3, label: 'From memory', count: 39 },
	{ level: 2, label: 'With help', count: 27 },
	{ level: 1, label: 'Seen it', count: 11 },
	{ level: 0, label: 'Not yet', count: 100 }
] as const;

export const RECORD = [
	{ from: '2024', role: 'Design Engineer', place: 'Project Management Institute' },
	{ from: '2023', role: 'Product Designer, Design Systems', place: 'Project Management Institute' },
	{ from: '2022', role: 'Senior UI Designer', place: 'Allegion' },
	{ from: '2021', role: 'UI/UX Designer', place: 'Quality Counts' },
	{ from: '2020', role: 'Product engagements', place: 'Thermo Fisher, AWS, Wells Fargo, OKCoin' },
	{ from: '2016', role: 'Product Designer', place: 'Allegion' }
] as const;

export const STRENGTHS = [
	{
		id: 's1',
		title: 'Product judgment',
		text: 'I figure out what needs to be built, who it needs to work for, and which decisions matter most.'
	},
	{
		id: 's2',
		title: 'Systems thinking',
		text: 'When the same problem keeps coming up, I turn the answer into shared patterns, components and docs.'
	},
	{
		id: 's3',
		title: 'Frontend craft',
		text: 'I work in production code, where I can sweat the interaction details, accessibility and responsive behavior.'
	}
] as const;
