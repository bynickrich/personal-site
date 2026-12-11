const $ = (s) => document.querySelector(s);
const sample = $('.sample'),
	range = $('#range'),
	handle = $('#handle'),
	example = $('#example'),
	result = $('#result');
const mobile = matchMedia('(max-width:720px)');
function setCode(value) {
	range.value = value;
	const n = Number(range.value);
	sample.style.setProperty('--split', 100 - n + '%');
	range.setAttribute('aria-valuetext', n + '% code');
	$('.preview').inert = n > (mobile.matches ? 0 : 43);
	handle.style.visibility = n === 100 || n === 0 ? 'hidden' : 'visible';
}
function update() {
	setCode(mobile.matches ? 0 : 43);
}
mobile.addEventListener('change', update);
update();
range.oninput = () => setCode(range.value);
$('#ui').onclick = () => setCode(0);
$('#code').onclick = () => setCode(100);
let start;
handle.onpointerdown = (e) => {
	start = e.clientX;
	handle.setPointerCapture(e.pointerId);
	sample.classList.add('drag');
};
handle.onpointermove = (e) => {
	if (!handle.hasPointerCapture(e.pointerId)) return;
	const box = sample.getBoundingClientRect();
	setCode(Math.min(99, Math.max(1, (100 * (box.right - e.clientX)) / box.width)));
};
handle.onlostpointercapture = () => sample.classList.remove('drag');
handle.onclick = (e) => {
	if (!e.detail || Math.abs(e.clientX - start) < 4) {
		setCode(range.value > 50 ? 43 : 100);
		range.focus({ preventScroll: true });
	}
};
const lines = [
	'<Dialog.Root>',
	'  <Dialog.Content>',
	'    <Dialog.Title>',
	'      Publish this release?',
	'    </Dialog.Title>',
	'    <Dialog.Description>',
	'      {description}',
	'    </Dialog.Description>',
	'    <Button onClick={publish}>',
	'      Publish',
	'    </Button>',
	'  </Dialog.Content>',
	'</Dialog.Root>'
];
for (const line of lines) {
	let el = document.createElement('span');
	el.textContent = line;
	$('pre').append(el);
}
for (const [selector, idx] of [
	['#example strong', 3],
	['#example p', 6],
	['#publish', 9]
]) {
	const el = $(selector),
		line = $('pre').children[idx];
	for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur'])
		el.addEventListener(event, () =>
			line.classList.toggle('lit', ['focus', 'pointerenter'].includes(event))
		);
}
for (const id of ['publish', 'cancel', 'close'])
	$('#' + id).onclick = () => {
		example.hidden = true;
		result.hidden = false;
		$('#result strong').textContent =
			id === 'publish' ? 'Demo release published.' : 'Release canceled.';
		$('#reset').focus({ preventScroll: true });
	};
$('#reset').onclick = () => {
	result.hidden = true;
	example.hidden = false;
	$('#publish').focus({ preventScroll: true });
};
document
	.querySelectorAll('[data-open]')
	.forEach((b) => (b.onclick = () => $('#' + b.dataset.open).showModal()));
document.querySelectorAll('dialog').forEach(
	(d) =>
		(d.onclick = (e) => {
			if (e.target === d && !d.matches(':hover')) d.close();
		})
);
function syncNav() {
	const active = $('#work').getBoundingClientRect().top < 100 ? '#work' : '#home';
	document
		.querySelectorAll('nav a')
		.forEach((a) =>
			a.hash === active ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')
		);
}
window.addEventListener('scroll', syncNav, { passive: true });
syncNav();
range.addEventListener('pointerdown', () => sample.classList.add('drag'));
window.addEventListener('pointerup', () => sample.classList.remove('drag'));
window.addEventListener('pointercancel', () => sample.classList.remove('drag'));
