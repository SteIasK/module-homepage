/** 备忘录模块：输入即存，写入 markdown 笔记 */
import { Notice, setIcon } from 'obsidian';
import { el } from '../lib/dom';
import type { WidgetModule } from '../core/widget-types';
import type { MemoItem } from '../core/storage';

export const memoWidget: WidgetModule = {
	id: 'memo',
	title: '备忘录',
	zone: 'grid',
	defaultSpan: 1,

	create(container, ctx) {
		const s = ctx.settings;
		const head = el('div', 'nh-card-head', container);
		const title = el('div', 'nh-card-title', head);
		title.textContent = '备忘录';
		const openBtn = el('button', 'nh-icon-btn', head);
		openBtn.title = '打开备忘录笔记';
		setIcon(openBtn, 'lucide-file-text');
		openBtn.addEventListener('click', () => {
			ctx.app.workspace.openLinkText(s.memoPath, '', false);
		});

		const inputWrap = el('div', 'nh-input-wrap', container);
		const input = el('input', 'nh-input', inputWrap) as HTMLInputElement;
		input.type = 'text';
		input.placeholder = '记一条备忘，回车保存…';
		const list = el('div', 'nh-memo-list', container);

		let memoCount = 0;

		async function render(): Promise<void> {
			list.empty();
			const items = await ctx.plugin.noteStore.readMemos();
			memoCount = items.length;
			if (!items.length) {
				const empty = el('div', 'nh-empty-hint', list);
				empty.textContent = '暂无备忘';
				return;
			}
			for (const item of items.slice(0, s.memoMaxVisible)) {
				renderItem(item);
			}
			if (items.length > s.memoMaxVisible) {
				const more = el('div', 'nh-empty-hint', list);
				more.textContent = `还有 ${items.length - s.memoMaxVisible} 条，点击右上角查看全部`;
			}
		}

		function renderItem(item: MemoItem): void {
			const row = el('div', 'nh-memo-item', list);
			const text = el('div', 'nh-memo-text', row);
			text.textContent = item.text;
			if (item.ts) {
				const ts = el('div', 'nh-memo-ts', row);
				ts.textContent = item.ts;
			}
			const del = el('button', 'nh-icon-btn nh-item-del', row);
			del.textContent = '×';
			del.title = '删除';
			del.addEventListener('click', async () => {
				await ctx.plugin.noteStore.removeMemo(item.raw);
				await render();
			});
		}

		input.addEventListener('keydown', async (e: KeyboardEvent) => {
			if (e.key !== 'Enter') return;
			const text = input.value.trim();
			if (!text) return;
			input.value = '';
			try {
				await ctx.plugin.noteStore.addMemo(text);
			} catch (err) {
				console.error(err);
				new Notice('保存备忘失败，请检查备忘录文件路径');
				return;
			}
			await render();
		});

		void render();
		const unsub = ctx.store.on('settings', () => void render());
		return {
			destroy() {
				unsub();
			},
			getHighlight: () => (memoCount ? `${memoCount} 条备忘` : ''),
		};
	},
};
