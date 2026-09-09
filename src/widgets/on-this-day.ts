/** 历史上今天：往年同一天创建的笔记 */
import { TFile } from 'obsidian';
import { el } from '../lib/dom';
import type { WidgetModule } from '../core/widget-types';

export const onThisDayWidget: WidgetModule = {
	id: 'onThisDay',
	title: '历史上今天',
	zone: 'grid',
	defaultSpan: 1,

	create(container, ctx) {
		const head = el('div', 'nh-card-head', container);
		el('div', 'nh-card-title', head).textContent = '历史上今天';
		const list = el('div', 'nh-otd', container);
		const now = new Date();
		const mmdd = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

		let hlCount = 0;

		function render(): void {
			list.empty();
			const matches: Array<{ file: TFile; year: number }> = [];
			for (const f of ctx.app.vault.getMarkdownFiles() as TFile[]) {
				const m = f.basename.match(/(\d{4})-\d{2}-\d{2}/);
				if (m && Number(m[1]) < now.getFullYear() && f.basename.includes(mmdd)) {
					matches.push({ file: f, year: Number(m[1]) });
				}
			}
			hlCount = matches.length;
			if (!matches.length) {
				el('div', 'nh-empty-hint', list).textContent = '往年这一天没有笔记';
				return;
			}
			matches.sort((a, b) => b.year - a.year);
			for (const { file, year } of matches.slice(0, 6)) {
				const row = el('div', 'nh-otd-row', list);
				const y = el('span', 'nh-otd-year', row);
				y.textContent = String(year);
				const name = el('span', 'nh-otd-name', row);
				name.textContent = file.basename.replace(/\d{4}-\d{2}-\d{2}\s*/, '');
				row.addEventListener('click', () => ctx.app.workspace.openLinkText(file.path, '', false));
			}
		}

		render();
		return {
			getHighlight: () => (hlCount ? `${hlCount} 条回忆` : ''),
		};
	},
};
