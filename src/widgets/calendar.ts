/** 日历模块：完整月历卡片，标记今天与有笔记的日子，可点击打开/创建对应笔记 */
import { TFile, setIcon } from 'obsidian';
import { el } from '../lib/dom';
import { monthGrid, WEEKDAYS, lunarText } from '../lib/dates';
import type { WidgetModule } from '../core/widget-types';

function dateKey(d: Date): string {
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const calendarWidget: WidgetModule = {
	id: 'calendar',
	title: '日历',
	zone: 'grid',
	defaultSpan: 1,

	create(container, ctx) {
		const s = ctx.settings;
		const today = new Date();
		let year = today.getFullYear();
		let month = today.getMonth();

		const head = el('div', 'nh-card-head', container);
		const prev = el('button', 'nh-icon-btn', head);
		setIcon(prev, 'lucide-chevron-left');
		prev.title = '上个月';
		const title = el('div', 'nh-card-title nh-cal-title', head);
		const next = el('button', 'nh-icon-btn', head);
		setIcon(next, 'lucide-chevron-right');
		next.title = '下个月';
		const todayBtn = el('button', 'nh-icon-btn', head);
		setIcon(todayBtn, 'lucide-calendar-check');
		todayBtn.title = '回到本月';

		const lunarLine = el('div', 'nh-cal-lunar', container);
		const weekdayRow = el('div', 'nh-cal-weekdays', container);
		for (const w of WEEKDAYS) el('span', '', weekdayRow).textContent = w;
		const grid = el('div', 'nh-cal-grid', container);

		// vault 内按日期命名的笔记（daily notes 风格 YYYY-MM-DD）
		const noteFiles = new Map<string, TFile>();
		for (const f of ctx.app.vault.getMarkdownFiles()) {
			const m = f.basename.match(/(\d{4}-\d{2}-\d{2})/);
			if (m) noteFiles.set(m[1], f);
		}
		const dailyFolder = noteFiles.size
			? (noteFiles.values().next().value as TFile).parent?.path ?? ''
			: '';

		let hl = '';

		function render(): void {
			title.textContent = `${year}年${month + 1}月`;
			lunarLine.textContent = '';
			hl = `${month + 1}月`;
			if (s.lunarEnabled) {
				const lunar = lunarText(new Date(year, month, Math.min(15, today.getDate())));
				if (lunar) {
					lunarLine.textContent = lunar;
					hl += ` · ${lunar}`;
				}
			}
			grid.empty();
			for (const cell of monthGrid(year, month)) {
				const key = dateKey(cell.date);
				const cls = ['nh-cal-cell'];
				if (!cell.inMonth) cls.push('is-out');
				if (key === dateKey(today)) cls.push('is-today');
				const c = el('button', cls.join(' '), grid);
				c.textContent = String(cell.date.getDate());
				const file = noteFiles.get(key);
				if (file) {
					c.addClass('has-note');
					c.title = file.basename;
					c.addEventListener('click', () => ctx.app.workspace.openLinkText(file.path, '', false));
				} else if (s.calendarOpenDaily && cell.inMonth) {
					c.title = '打开/创建这一天的笔记';
					c.addEventListener('click', () => {
						const path = `${dailyFolder ? dailyFolder + '/' : ''}${key}.md`;
						ctx.app.workspace.openLinkText(path, '', false);
					});
				}
			}
		}

		prev.addEventListener('click', () => {
			month--;
			if (month < 0) {
				month = 11;
				year--;
			}
			render();
		});
		next.addEventListener('click', () => {
			month++;
			if (month > 11) {
				month = 0;
				year++;
			}
			render();
		});
		todayBtn.addEventListener('click', () => {
			year = today.getFullYear();
			month = today.getMonth();
			render();
		});

		render();
		const unsub = ctx.store.on('settings', render);
		return {
			destroy() {
				unsub();
			},
			getHighlight: () => hl,
		};
	},
};
