import type { IconName } from '#lib/components/icon/Icon.svelte';

/*
 * About page lists. Copy is verbatim from Pencil "About — Desktop / Tablet /
 * Mobile"; prose lives in the section components.
 */

/** `YYYY-MM`. */
export type YearMonth = `${number}-${number}`;

export interface Commit {
	hash: string;
	type: string;
	message: string;
	age: string;
}

export const commits: readonly Commit[] = [
	{
		hash: 'a3f9c21',
		type: 'feat(work)',
		message: 'shipping Catalyst 2.0 components, one package at a time',
		age: '2h ago'
	},
	{
		hash: '7be0d4e',
		type: 'chore(home)',
		message: 'based in Greater Indianapolis, working remote',
		age: 'pinned'
	},
	{
		hash: 'c41f8aa',
		type: 'perf(desk)',
		message: 're-lubed the switches on the QK Alice Duo',
		age: '3d ago'
	},
	{ hash: 'e92d17b', type: 'fix(sleep)', message: 'dad of one — player 2 loading', age: 'wip' }
];

export const currentTags: readonly string[] = [
	'Multi-brand tokens',
	'Radix / Shadcn',
	'Isolated packages',
	'Fumadocs'
];

export interface Role {
	id: string;
	years: string;
	title: string;
	org: string;
	flag: string;
	/** Past roles fade as they recede, as in Pencil (75% → 45%). */
	fade: number;
	start: YearMonth;
	end: YearMonth;
	place?: string;
	summary: string;
}

/* Dates, places and summaries from Nick's LinkedIn profile, tightened for the page. */
export const roles: readonly Role[] = [
	{
		id: 'pmi-ds',
		years: '2023 — 2024',
		title: 'Product Designer, Design Systems',
		org: 'PMI · Contract — lead designer on next-gen Catalyst',
		flag: 'Catalyst',
		fade: 0.75,
		start: '2023-07',
		end: '2024-09',
		place: 'Remote',
		summary:
			'Lead designer for the next-gen Catalyst design system. Built a shared design language with developers on React, Tailwind CSS and Radix UI, and introduced a composable Figma library so product designers could shape it to their own projects.'
	},
	{
		id: 'allegion-zentra',
		years: '2022 — 2023',
		title: 'Senior UI Designer',
		org: 'Allegion · Zentra brand, web & mobile; company-wide DS',
		flag: 'Zentra',
		fade: 0.75,
		start: '2022-02',
		end: '2023-07',
		summary:
			"The designer behind Zentra's brand, web and mobile platform for multifamily access control. Led visual design for the Digital Product Design team, mentored designers and oversaw a design system for the whole company."
	},
	{
		id: 'quality-counts',
		years: '2021 — 2022',
		title: 'UI/UX Designer',
		org: 'Quality Counts · DataPoint SaaS + Cardinal design system',
		flag: 'DataPoint',
		fade: 0.75,
		start: '2021-09',
		end: '2022-07',
		summary:
			"Rebuilt the DataPoint SaaS product around a new brand and a design system made to grow. Shaped features for city engineers and transportation departments through to launch, and helped stand up the company's software team."
	},
	{
		id: 'thermo-fisher',
		years: '2021',
		title: 'UX Designer',
		org: 'Thermo Fisher Scientific · Contract — PCR software to web, Komodo DS',
		flag: 'Komodo',
		fade: 0.7,
		start: '2021-06',
		end: '2021-10',
		summary:
			'Moved legacy desktop software for COVID-19 PCR testing to the web. Worked with the internal design team on Komodo, a cross-platform design system, and guided the move from Sketch to Figma.'
	},
	{
		id: 'amazon',
		years: '2021',
		title: 'UX Designer',
		org: 'Amazon · Contract — AWS Fintech P&L forecasting tool',
		flag: 'AWS',
		fade: 0.65,
		start: '2021-01',
		end: '2021-06',
		summary:
			'Designed an internal tool for AWS Fintech that forecasts profit and loss for every AWS service, so teams can fund and staff for changing customer needs quickly.'
	},
	{
		id: 'wells-fargo',
		years: '2020 — 2021',
		title: 'Senior Visual Designer, Design Systems',
		org: 'Wells Fargo · Contract — commercial design system v3',
		flag: 'WF DS v3',
		fade: 0.6,
		start: '2020-09',
		end: '2021-01',
		summary:
			"Worked on version three of Wells Fargo's commercial design system, built for inclusivity, accessibility and scale, with Sketch libraries for both web and embedded systems."
	},
	{
		id: 'okcoin',
		years: '2020',
		title: 'Product Designer',
		org: 'OKCoin · purchase & swap flows, multi-region DS research',
		flag: 'OKCoin',
		fade: 0.55,
		start: '2020-03',
		end: '2020-07',
		place: 'San Francisco Bay Area',
		summary:
			'Streamlined the purchase and swap flows with product owners, guided designers on a shared design system, and researched what a multilingual, multi-regional system would take.'
	},
	{
		id: 'allegion-phoenix',
		years: '2018 — 2020',
		title: 'Product Designer II',
		org: 'Allegion · created Phoenix, the first Allegion design system',
		flag: 'Phoenix',
		fade: 0.5,
		start: '2018-07',
		end: '2020-03',
		place: 'Carmel, Indiana',
		summary:
			"Created Phoenix, Allegion's first design system, and worked across product teams to bring design thinking into how they built. Advised leadership on the shift from a manufacturing mindset to a technology-driven one."
	},
	{
		id: 'allegion-origin',
		years: '2016 — 2018',
		title: 'Product Designer',
		org: 'Allegion · co-founded digital product design; first web standards',
		flag: 'Origin',
		fade: 0.45,
		start: '2016-05',
		end: '2018-07',
		place: 'Carmel, Indiana',
		summary:
			"Co-founded Allegion's digital product design team and its interface and experience practice. Led projects on the Rapid Response and Innovation team, and wrote the company's first digital web standards."
	}
];

/** The oldest role's fade: the floor PastRole's text recedes to. */
export const OLDEST_FADE = Math.min(...roles.map((role) => role.fade));

export const tools: readonly string[] = ['Figma / Pencil', 'React', 'Svelte', 'TypeScript', 'CSS'];

export interface Sector {
	name: string;
	delta: string;
	/** Faster than the reference lap: the delta shows in ember. */
	gain: boolean;
}

/** Deltas only: the times come from SECTOR_TIMES in lap-replay. */
export const sectors: readonly Sector[] = [
	{ name: 'S1', delta: '−0.084', gain: true },
	{ name: 'S2', delta: '+0.112', gain: false },
	{ name: 'S3', delta: '−0.031', gain: true }
];

export const keycaps: readonly string[] = ['T', 'H', 'O', 'C', 'K'];

export const shieldStats: readonly { icon: IconName; label: string }[] = [
	{ icon: 'crosshair', label: 'K/D 1.42' },
	{ icon: 'users', label: 'Co-op · Legendary' },
	{ icon: 'rotate-ccw', label: 'Recharge 2.1s' }
];
