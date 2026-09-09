/** 统计模块：统计行 + 折线图（近 N 天新增笔记）+ 柱状图（近 7 天待办完成） */
import { el, formatSize } from '../lib/dom';
import { dateKeyOf, todayKey } from '../lib/dates';
import { lineChart, barChart } from '../lib/svg-chart';
import type { WidgetModule } from '../core/widget-types';

function shiftDay(base: Date, delta: number): Date {
	const d = new Date(base);
	d.setDate(d.getDate() + delta);
	return d;
}

export const statsWidget: WidgetModule = {
	id: 'stats',
	title: '高效统计',
	zone: 'grid',
	defaultSpan: 2,

	create(container, ctx) {
		const s = ctx.settings;
		const head = el('div', 'nh-card-head', container);
		el('div', 'nh-card-title', head).textContent = '高效统计';
		const body = el('div', 'nh-stats', container);
		const chips = el('div', 'nh-stats-chips', body);
		const charts = el('div', 'nh-stats-charts', body);
		const lineHost = el('div', 'nh-stats-chart', charts);
		const barHost = el('div', 'nh-stats-chart', charts);

		let hlNotes = 0;
		let hlWeekDone = 0;
		let hlUsageDays = 0;

		async function render(): Promise<void> {
			chips.empty();
			lineHost.empty();
			barHost.empty();

			const files = ctx.app.vault.getFiles() as Array<{ stat: { ctime: number; size: number } }>;
			let totalSize = 0;
			let earliest = Infinity;
			const dayBuckets = new Map<string, number>();
			const days = s.statChartDays;
			const today = new Date();
			for (let i = days - 1; i >= 0; i--) {
				dayBuckets.set(todayKey(shiftDay(today, -i)), 0);
			}
			for (const f of files) {
				totalSize += f.stat.size;
				if (f.stat.ctime < earliest) earliest = f.stat.ctime;
				const key = dateKeyOf(f.stat.ctime);
				if (dayBuckets.has(key)) dayBuckets.set(key, dayBuckets.get(key)! + 1);
			}
			const usageDays = earliest === Infinity ? 1 : Math.floor((Date.now() - earliest) / 86_400_000) + 1;
			hlNotes = files.length;
			hlUsageDays = usageDays;

			// 待办完成（近 7 天）
			const todoByDay = await ctx.plugin.noteStore.todoDoneByDay(7);
			let weekDone = 0;
			const todoValues: number[] = [];
			const todoTips: string[] = [];
			for (let i = 6; i >= 0; i--) {
				const d = shiftDay(today, -i);
				const key = todayKey(d);
				const n = todoByDay.get(key) ?? 0;
				if (i < 7) weekDone += n;
				todoValues.push(n);
				todoTips.push(`${key}：完成 ${n} 项`);
			}
			hlWeekDone = weekDone;

			const chipData: Array<[string, string]> = [
				['笔记', String(files.length)],
				['使用天数', String(usageDays)],
				['仓库体积', formatSize(totalSize)],
				['本周完成待办', String(weekDone)],
			];
			for (const [label, value] of chipData) {
				const chip = el('div', 'nh-stat-chip', chips);
				const v = el('div', 'nh-stat-value', chip);
				v.textContent = value;
				const l = el('div', 'nh-stat-label', chip);
				l.textContent = label;
			}

			// 折线图：近 N 天新增
			const lineTitle = el('div', 'nh-chart-title', lineHost);
			lineTitle.textContent = `近 ${days} 天新增笔记`;
			const lineValues: number[] = [];
			const lineTips: string[] = [];
			for (let i = days - 1; i >= 0; i--) {
				const key = todayKey(shiftDay(today, -i));
				const n = dayBuckets.get(key) ?? 0;
				lineValues.push(n);
				lineTips.push(`${key}：新增 ${n}`);
			}
			lineChart(lineHost, lineValues, { tooltips: lineTips, height: 90 });

			// 柱状图：近 7 天待办完成
			const barTitle = el('div', 'nh-chart-title', barHost);
			barTitle.textContent = '近 7 天完成待办';
			barChart(barHost, todoValues, { tooltips: todoTips, height: 90 });
		}

		void render();
		const unsub = ctx.store.on('settings', () => void render());
		return { destroy() { unsub(); }, getHighlight: (wide) =>
				wide
					? `笔记 ${hlNotes} · 使用 ${hlUsageDays} 天 · 本周待办 ${hlWeekDone}`
					: `笔记 ${hlNotes} · 本周待办 ${hlWeekDone}` };
	},
};
