/** 时间进度模块：年 / 月 / 周的流逝进度条 */
import { el } from '../lib/dom';
import { startOfWeek } from '../lib/dates';
import type { WidgetModule } from '../core/widget-types';

function renderBar(host: HTMLElement, label: string, pct: number, detail: string): void {
	const row = el('div', 'nh-progress-row', host);
	el('span', 'nh-progress-label', row).textContent = label;
	const track = el('div', 'nh-progress-track', row);
	el('div', 'nh-progress-fill', track).style.width = `${Math.min(100, pct).toFixed(1)}%`;
	el('span', 'nh-progress-pct', row).textContent = detail;
}

export const yearProgressWidget: WidgetModule = {
	id: 'yearProgress',
	title: '时间进度',
	zone: 'grid',
	defaultSpan: 1,

	create(container, ctx) {
		const head = el('div', 'nh-card-head', container);
		el('div', 'nh-card-title', head).textContent = '时间进度';
		const body = el('div', 'nh-progress', container);

		let hlYear = 0;

		function render(): void {
			body.empty();
			const now = new Date();
			const yearStart = new Date(now.getFullYear(), 0, 1);
			const yearEnd = new Date(now.getFullYear() + 1, 0, 1);
			const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
			const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
			const weekStart = startOfWeek(now);
			const weekEnd = new Date(weekStart);
			weekEnd.setDate(weekEnd.getDate() + 7);

			const yearPct = ((now.getTime() - yearStart.getTime()) / (yearEnd.getTime() - yearStart.getTime())) * 100;
			hlYear = yearPct;
			const monthPct = ((now.getTime() - monthStart.getTime()) / (monthEnd.getTime() - monthStart.getTime())) * 100;
			const weekPct = ((now.getTime() - weekStart.getTime()) / (weekEnd.getTime() - weekStart.getTime())) * 100;

			renderBar(body, '年', yearPct, `${yearPct.toFixed(1)}%`);
			renderBar(body, '月', monthPct, `${monthPct.toFixed(1)}%`);
			renderBar(body, '周', weekPct, `${weekPct.toFixed(0)}%`);
		}

		render();
		const timer = window.setInterval(render, 600_000);
		const unsub = ctx.store.on('settings', render);
		return {
			destroy() {
				window.clearInterval(timer);
				unsub();
			},
			getHighlight: () => `年 ${hlYear.toFixed(0)}%`,
		};
	},
};
