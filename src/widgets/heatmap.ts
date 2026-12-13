/** 热力图模块：按 ctime/mtime 日聚合，格子尺寸自适应卡片宽度，最新一周在最右 */
import { el } from '../lib/dom';
import { dateKeyOf, todayKey } from '../lib/dates';
import type { WidgetModule } from '../core/widget-types';

export const heatmapWidget: WidgetModule = {
	id: 'heatmap',
	title: '活跃热力图',
	zone: 'grid',
	defaultSpan: 2,

	create(container, ctx) {
		const s = ctx.settings;
		const head = el('div', 'nh-card-head', container);
		const title = el('div', 'nh-card-title', head);
		title.textContent = '活跃热力图';
		const body = el('div', 'nh-heatmap', container);
		const scroll = el('div', 'nh-heatmap-scroll', body);
		const months = el('div', 'nh-heatmap-months', scroll);
		const grid = el('div', 'nh-heatmap-grid', scroll);
		const legend = el('div', 'nh-heatmap-legend', body);

		let hlToday = 0;
		let hlWeeks = s.heatmapWeeks;
		let lastWidth = -1;

		function render(): void {
			const cw = container.clientWidth;
			if (cw <= 0) return;
			lastWidth = cw;
			grid.empty();
			legend.empty();
			months.empty();

			// 自适应：按容器宽度计算格子尺寸（12-22px）与周数（尊重设置的下限，上限 52 周）
			const width = Math.max(120, cw - 2);
			let cell = Math.floor((width + 3) / Math.max(4, s.heatmapWeeks)) - 3;
			cell = Math.max(12, Math.min(22, cell));
			const weeks = Math.max(Math.min(52, s.heatmapWeeks), Math.min(52, Math.floor((width + 3) / (cell + 3))));
			hlWeeks = weeks;
			scroll.style.setProperty('--nh-hm-cell', `${cell}px`);

			const today = new Date();
			// 结束于本周周日；从最旧铺到最新，最新一周在最右侧
			const endOffset = 6 - ((today.getDay() + 6) % 7);
			const buckets = new Map<string, number>();
			for (const f of ctx.app.vault.getFiles()) {
				const ts = s.heatmapSource === 'mtime' ? f.stat.mtime : f.stat.ctime;
				const key = dateKeyOf(ts);
				buckets.set(key, (buckets.get(key) ?? 0) + 1);
			}

			const todayStr = todayKey();
			const cells: Array<{ key: string; count: number; ts: number; month: number }> = [];
			let max = 0;
			for (let i = 0; i < weeks * 7; i++) {
				const d = new Date(today);
				d.setDate(d.getDate() + endOffset - (weeks * 7) + 1 + i);
				const ts = d.getTime();
				const key = dateKeyOf(ts);
				const count = buckets.get(key) ?? 0;
				if (key === todayStr) hlToday = count;
				if (count > max) max = count;
				cells.push({ key, count, ts, month: d.getMonth() });
			}

			// 月份标尺：某列首日进入新月份时，在该列上方标注
			let lastMonth = -1;
			for (let w = 0; w < weeks; w++) {
				const label = el('span', '', months);
				const m = cells[w * 7].month;
				if (m !== lastMonth) {
					label.textContent = `${m + 1}月`;
					lastMonth = m;
				}
			}

			const levelOf = (c: number): number => {
				if (c <= 0) return 0;
				const r = c / Math.max(1, max);
				if (r <= 0.25) return 1;
				if (r <= 0.5) return 2;
				if (r <= 0.75) return 3;
				return 4;
			};

			for (const cellInfo of cells) {
				const c = el('span', `nh-heatmap-cell lv-${levelOf(cellInfo.count)}`, grid);
				const dt = new Date(cellInfo.ts);
				c.title = `${dt.getMonth() + 1}月${dt.getDate()}日：${cellInfo.count} 个文件` + (cellInfo.key === todayStr ? '（今天）' : '');
			}

			const min = el('span', '', legend);
			min.textContent = '少';
			for (let i = 0; i < 5; i++) el('span', `nh-heatmap-cell lv-${i}`, legend);
			const maxEl = el('span', '', legend);
			maxEl.textContent = '多';
		}

		render();

		// 容器尺寸变化时重算（半宽↔全宽、窗口缩放）；宽度未明显变化或折叠隐藏时跳过
		let raf = 0;
		const ro = new ResizeObserver(() => {
			const cw = container.clientWidth;
			if (cw <= 0 || Math.abs(cw - lastWidth) < 4) return;
			if (raf) return;
			raf = requestAnimationFrame(() => {
				raf = 0;
				render();
			});
		});
		ro.observe(container);

		return {
			destroy() {
				ro.disconnect();
				if (raf) cancelAnimationFrame(raf);
			},
			getHighlight: () => `近 ${hlWeeks} 周 · 今日 ${hlToday} 个文件`,
		};
	},
};
