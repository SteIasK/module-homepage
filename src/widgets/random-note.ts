/** 手气不错模块：随机打开一篇笔记 */
import { TFile, setIcon } from 'obsidian';
import { el } from '../lib/dom';
import type { WidgetModule } from '../core/widget-types';

export const randomNoteWidget: WidgetModule = {
	id: 'randomNote',
	title: '手气不错',
	zone: 'grid',
	defaultSpan: 1,

	create(container, ctx) {
		const s = ctx.settings;
		const head = el('div', 'nh-card-head', container);
		el('div', 'nh-card-title', head).textContent = '手气不错';
		const body = el('div', 'nh-random', container);
		const btn = el('button', 'nh-random-btn', body);
		setIcon(btn, 'lucide-dices');
		const label = el('div', 'nh-random-label', body);
		label.textContent = '随机打开一篇笔记';

		btn.addEventListener('click', () => {
			const exclude = new Set(
				[s.memoPath, s.todoPath, s.todoArchivePath, ...s.recentExcludeFolders].filter(Boolean) as string[]
			);
			const files = (ctx.app.vault.getMarkdownFiles() as TFile[]).filter(
				(f) => !exclude.has(f.path) && ![...exclude].some((p) => !p.endsWith('.md') && f.path.startsWith(p + '/'))
			);
			if (!files.length) return;
			const pick = files[Math.floor(Math.random() * files.length)];
			ctx.app.workspace.openLinkText(pick.path, '', false);
		});
	},
};
