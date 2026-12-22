import { error } from '@sveltejs/kit';

import { SECTIONS } from '#lib/components/wall/content.js';
import { pathTo, readPath, STORIES } from '#lib/components/wall/stories.js';

import type { EntryGenerator, PageLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () =>
	[...SECTIONS, ...STORIES].map(({ id }) => ({ path: pathTo(id) }));

export const load: PageLoad = ({ params }) => readPath(params.path) ?? error(404, 'Not found');
