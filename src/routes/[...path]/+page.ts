import { error } from '@sveltejs/kit';

import { KATAS, pathTo, readPath, SECTIONS } from '#lib/components/wall/content.js';

import type { EntryGenerator, PageLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () =>
	[...SECTIONS, ...KATAS].map(({ id }) => ({ path: pathTo(id) }));

export const load: PageLoad = ({ params }) => readPath(params.path) ?? error(404, 'Not found');
