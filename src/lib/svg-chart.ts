/** 手写轻量 SVG 图表：折线 / 柱状。颜色取自 CSS 变量，自动跟随主题。 */

function svgEl(tag: string, attrs: Record<string, string | number>): SVGElement {
	const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
	for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
	return node;
}

export interface ChartOpts {
	width?: number;
	height?: number;
	/** 悬浮提示文案，与数据点一一对应 */
	tooltips?: string[];
}

/** 面积折线图 */
export function lineChart(container: HTMLElement, values: number[], opts: ChartOpts = {}): void {
	const W = opts.width ?? 300;
	const H = opts.height ?? 90;
	const pad = 6;
	const svg = svgEl('svg', {
		class: 'nh-chart nh-chart-line',
		viewBox: `0 0 ${W} ${H}`,
		preserveAspectRatio: 'none',
	});
	container.appendChild(svg);
	if (!values.length) return;

	const max = Math.max(1, ...values);
	const n = values.length;
	const x = (i: number) => (n === 1 ? W / 2 : pad + ((W - pad * 2) * i) / (n - 1));
	const y = (v: number) => H - pad - ((H - pad * 2) * v) / max;

	// 面积
	const areaPts: string[] = [];
	values.forEach((v, i) => areaPts.push(`${x(i)},${y(v)}`));
	const area = svgEl('path', {
		d: `M ${pad},${H - pad} L ${areaPts.join(' L ')} L ${x(n - 1)},${H - pad} Z`,
		fill: 'var(--nh-accent)',
		opacity: '0.12',
		stroke: 'none',
	});
	svg.appendChild(area);
	// 线
	const line = svgEl('polyline', {
		points: areaPts.join(' '),
		fill: 'none',
		stroke: 'var(--nh-accent)',
		'stroke-width': '2',
		'stroke-linejoin': 'round',
		'stroke-linecap': 'round',
		'vector-effect': 'non-scaling-stroke',
	});
	svg.appendChild(line);
	// 悬浮点 + 提示
	values.forEach((v, i) => {
		const c = svgEl('circle', {
			cx: x(i),
			cy: y(v),
			r: 8,
			fill: 'transparent',
			class: 'nh-chart-hit',
		});
		const title = svgEl('title', {});
		title.textContent = opts.tooltips?.[i] ?? String(v);
		c.appendChild(title);
		svg.appendChild(c);
	});
}

/** 柱状图 */
export function barChart(container: HTMLElement, values: number[], opts: ChartOpts = {}): void {
	const W = opts.width ?? 300;
	const H = opts.height ?? 90;
	const gap = 4;
	const svg = svgEl('svg', {
		class: 'nh-chart nh-chart-bar',
		viewBox: `0 0 ${W} ${H}`,
		preserveAspectRatio: 'none',
	});
	container.appendChild(svg);
	if (!values.length) return;

	const max = Math.max(1, ...values);
	const n = values.length;
	const bw = Math.max(2, (W - gap * (n - 1)) / n);
	values.forEach((v, i) => {
		const h = ((H - 8) * v) / max;
		const rect = svgEl('rect', {
			x: i * (bw + gap),
			y: H - 4 - h,
			width: bw,
			height: Math.max(v > 0 ? 2 : 0, h),
			rx: Math.min(2, bw / 3),
			fill: 'var(--nh-accent)',
			opacity: v > 0 ? '0.75' : '0.15',
		});
		const title = svgEl('title', {});
		title.textContent = opts.tooltips?.[i] ?? String(v);
		rect.appendChild(title);
		svg.appendChild(rect);
	});
}
