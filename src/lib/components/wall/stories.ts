import { dev } from '$app/env';
import type { Snippet } from 'svelte';

import { KATAS, SECTIONS, type Kata, type Section, type Tone } from './content';

/**
 * A story is a page you scroll down, made of chapters. One chapter is one Svelte file:
 *
 *   src/lib/katas/<id>/writeup/1-the-roll.svelte
 *   src/lib/work/<id>/2-the-problem.svelte
 *
 * It exports a `title`, a `line` (its headline, said on the chapter's own tile) and any of these snippets, shown in this order:
 *
 *   text   the reading, as long as you like
 *   demo   something to play with. It becomes a numbered figure, and `caption` names it
 *   code   a code sample
 *   spec   features, links and browser support
 *
 * and `figures`, a list of pictures shown after them. Each one is numbered with the demos and opens
 * full size when you click it.
 *
 * A project's first file is its cover: tiles placed by `wide` and `tall` maps, where every name is
 * a snippet the file exports. Copy src/lib/katas/_template to start a write-up.
 */
export interface Figure {
	src: string;
	alt: string;
	caption: string;
	width: number;
	height: number;
	/** How much of the row it takes. Wide is the whole row, quarter fits four phone screens. */
	size?: 'wide' | 'half' | 'third' | 'quarter';
	/** Show only the top of a long picture until it opens. */
	peek?: boolean;
}

export interface Chapter {
	id: string;
	title: string;
	line?: string;
	caption?: string;
	tones: Partial<Record<string, Tone>>;
	parts: Record<string, unknown>;
	figures?: Figure[];
	tiles?: Pick<Section, 'wide' | 'tall'>;
	/** Only a plan so far. Shown while developing, never on the built site. */
	draft?: string;
}

interface ChapterFile {
	title: string;
	line?: string;
	caption?: string;
	wide?: string[];
	tall?: string[];
	tones?: Partial<Record<string, Tone>>;
	figures?: Figure[];
	[part: string]: unknown;
}

export interface Project {
	id: string;
	name: string;
	summary: string;
}

export interface Story {
	id: string;
	/** The section of the wall it opens from. */
	parent: 'katas' | 'work';
	/** The tile it grows out of. */
	tile: string;
	title: string;
	summary: string;
	kata?: Kata;
	cover?: Chapter;
	chapters: Chapter[];
	next?: { id: string; title: string };
}

export const PROJECTS: Project[] = [
	{
		id: 'datapoint',
		name: 'DataPoint',
		summary: 'Traffic data that city planners, engineers and residents can look up themselves.'
	},
	{
		id: 'zentra',
		name: 'Zentra',
		summary: 'Access control and a design system for apartment buildings that already exist.'
	}
];

const files = import.meta.glob<ChapterFile>(
	['../../katas/*/writeup/*.svelte', '../../work/*/*.svelte', '!../../katas/_template/**'],
	{ eager: true }
);

const written = (folder: string): Chapter[] =>
	Object.entries(files)
		.filter(([path]) => path.includes(folder))
		.sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }))
		.map(([path, file]) => ({
			id: path.slice(path.lastIndexOf('/') + 1, -'.svelte'.length).replace(/^\d+-/, ''),
			title: file.title,
			line: file.line,
			caption: file.caption,
			tones: file.tones ?? {},
			parts: file,
			figures: file.figures,
			tiles: file.wide && { wide: file.wide, tall: file.tall ?? file.wide }
		}));

const planned = (kata: Kata): Chapter[] =>
	dev
		? kata.plan.map(([title, draft], index) => ({
				id: `plan-${index + 1}`,
				title,
				line: title,
				draft,
				tones: {},
				parts: {}
			}))
		: [];

const kataStory = (kata: Kata): Story => {
	const chapters = written(`/katas/${kata.id}/`);
	const after = KATAS[kata.number];
	return {
		id: kata.id,
		parent: 'katas',
		tile: `k${kata.number}`,
		title: kata.name,
		summary: kata.brief,
		kata,
		chapters: chapters.length ? chapters : planned(kata),
		next: after && { id: after.id, title: after.name }
	};
};

const projectStory = (project: Project, index: number): Story => {
	const [cover, ...chapters] = written(`/work/${project.id}/`);
	const after = PROJECTS[index + 1];
	return {
		id: project.id,
		parent: 'work',
		tile: project.id,
		title: project.name,
		summary: project.summary,
		cover,
		chapters,
		next: after && { id: after.id, title: after.name }
	};
};

export const STORIES: Story[] = [...KATAS.map(kataStory), ...PROJECTS.map(projectStory)];

export const findStory = (id: string): Story | undefined =>
	STORIES.find((story) => story.id === id);

/** Everything in the same section, in order. */
export const siblings = ({ parent }: Story): Story[] =>
	STORIES.filter((story) => story.parent === parent);

export const isPart = (part: unknown): part is Snippet<[live: boolean]> =>
	typeof part === 'function';

export const pathTo = (id: string): string => {
	const story = findStory(id);
	if (story) return `${story.parent}/${id}`;
	return id === 'home' ? '' : id;
};

export const readPath = (path = ''): { id: string } | undefined => {
	if (path === '') return { id: 'home' };
	const id = path.slice(path.lastIndexOf('/') + 1);
	const known = !!findStory(id) || SECTIONS.some((section) => section.id === id && id !== 'home');
	return known && pathTo(id) === path ? { id } : undefined;
};
