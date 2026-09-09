/** 最近编辑模块：按修改时间列出最近动过的笔记 */
import { TFile } from 'obsidian';
import { el } from '../lib/dom';
import type { WidgetModule } from '../core/widget-types';

export const recentNotesWidget: WidgetModule = {
	id: 'recentNotes',
	title: '最近编辑',
	zone: 'grid',
	defaultSpan: 1,

	create(container, ctx) {
		const s = ctx.settings;
		const head = el('div', 'nh-card-head', container);
		el('div', 'nh-card-title', head).textContent = '最近编辑';
		const list = el('div', 'nh-recent', container);

		let hlLatest = '';

		function render(): void {
			list.empty();
			const exclude = new Set(
				[s.memoPath, s.todoPath, s.todoArchivePath, ...s.recentExcludeFolders].filter(Boolean) as string[]
			);
			const files = (ctx.app.vault.getMarkdownFiles() as TFile[])
				.filter((f) => !exclude.has(f.path) && ![...exclude].some((p) => !p.endsWith('.md') && f.path.startsWith(p + '/')))
				.sort((a, b) => b.stat.mtime - a.stat.mtime)
				.slice(0, Math.max(1, s.recentCount));

			hlLatest = files[0]?.basename ?? '';
			if (!files.length) {
				el('div', 'nh-empty-hint', list).textContent = '暂无记录';
				return;
			}
			for (const f of files) {
				const row = el('div', 'nh-recent-row', list);
				const name = el('div', 'nh-recent-name', row);
				name.textContent = f.basename;
				const time = el('div', 'nh-recent-time', row);
				const d = new Date(f.stat.mtime);
				time.textContent = `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(
					d.getMinutes()
				).padStart(2, '0')}`;
				row.addEventListener('click', () => ctx.app.workspace.openLinkText(f.path, '', false));
			}
		}

		render();
		const unsub = ctx.store.on('settings', render);
		return {
			destroy() {
				unsub();
			},
			getHighlight: () => (hlLatest ? `最近：${hlLatest}` : ''),
		};
	},
};
