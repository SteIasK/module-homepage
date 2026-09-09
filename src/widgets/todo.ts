/** 待办模块：输入即存（支持 @YYYY-MM-DD 设截止日），勾选完成，自动归档过期已完成项 */
import { Notice, setIcon } from 'obsidian';
import { el } from '../lib/dom';
import { todayKey } from '../lib/dates';
import type { WidgetModule } from '../core/widget-types';
import type { TodoItem } from '../core/storage';

const DUE_INPUT_RE = /\s*@(\d{4}-\d{2}-\d{2})\s*$/;

export const todoWidget: WidgetModule = {
	id: 'todo',
	title: '待办事项',
	zone: 'grid',
	defaultSpan: 1,

	create(container, ctx) {
		const s = ctx.settings;
		const head = el('div', 'nh-card-head', container);
		const title = el('div', 'nh-card-title', head);
		title.textContent = '待办事项';
		const countEl = el('span', 'nh-card-count', head);
		const archiveBtn = el('button', 'nh-icon-btn', head);
		archiveBtn.title = '归档已完成';
		setIcon(archiveBtn, 'lucide-archive');
		const openBtn = el('button', 'nh-icon-btn', head);
		openBtn.title = '打开待办笔记';
		setIcon(openBtn, 'lucide-file-text');
		openBtn.addEventListener('click', () => ctx.app.workspace.openLinkText(s.todoPath, '', false));

		const inputWrap = el('div', 'nh-input-wrap', container);
		const input = el('input', 'nh-input', inputWrap) as HTMLInputElement;
		input.type = 'text';
		input.placeholder = '添加待办，回车保存（@2026-09-10 设截止日）…';
		const list = el('div', 'nh-todo-list', container);

		archiveBtn.addEventListener('click', async () => {
			const n = await ctx.plugin.noteStore.archiveDone();
			new Notice(n ? `已归档 ${n} 条已完成待办` : '没有可归档的已完成待办');
			await render();
		});

		let hlOpen = 0;
		let hlDoneToday = 0;

		async function render(): Promise<void> {
			list.empty();
			let items = await ctx.plugin.noteStore.readTodos();

			// 自动归档：仅清理「已完成且完成日在今天之前」的项
			if (s.todoAutoArchive) {
				const stale = items.filter((t) => t.done && t.doneDate && t.doneDate < todayKey());
				if (stale.length) {
					await ctx.plugin.noteStore.archiveDone();
					items = await ctx.plugin.noteStore.readTodos();
				}
			}

			const open = items.filter((t) => !t.done);
			const doneToday = items.filter((t) => t.done && t.doneDate === todayKey());
			hlOpen = open.length;
			hlDoneToday = doneToday.length;
			countEl.textContent = doneToday.length
				? `${open.length} 项待办 · 今天已完成 ${doneToday.length}`
				: `${open.length} 项待办`;

			if (!items.length) {
				el('div', 'nh-empty-hint', list).textContent = '暂无待办';
				return;
			}
			const sorted = [...open, ...items.filter((t) => t.done)];
			for (const item of sorted.slice(0, 12)) renderItem(item);
		}

		function renderItem(item: TodoItem): void {
			const row = el('div', 'nh-todo-item' + (item.done ? ' is-done' : ''), list);
			const box = el('input', 'nh-todo-check', row) as HTMLInputElement;
			box.type = 'checkbox';
			box.checked = item.done;
			box.addEventListener('change', async () => {
				await ctx.plugin.noteStore.setTodoDone(item, box.checked);
				await render();
			});
			const text = el('div', 'nh-todo-text', row);
			text.textContent = item.text;
			if (item.due) {
				const overdue = !item.done && item.due < todayKey();
				const chip = el('span', 'nh-todo-due' + (overdue ? ' is-overdue' : ''), row);
				chip.textContent = item.due.slice(5);
				if (overdue) chip.title = '已逾期';
			}
			const del = el('button', 'nh-icon-btn nh-item-del', row);
			del.textContent = '×';
			del.title = '删除';
			del.addEventListener('click', async () => {
				await ctx.plugin.noteStore.removeTodoRaw(item.raw);
				await render();
			});
		}

		input.addEventListener('keydown', async (e: KeyboardEvent) => {
			if (e.key !== 'Enter') return;
			let text = input.value.trim();
			if (!text) return;
			let due = '';
			const m = text.match(DUE_INPUT_RE);
			if (m) {
				due = m[1];
				text = text.replace(DUE_INPUT_RE, '').trim();
			}
			if (!text) return;
			input.value = '';
			try {
				await ctx.plugin.noteStore.addTodo(text, due);
			} catch (err) {
				console.error(err);
				new Notice('保存待办失败，请检查待办文件路径');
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
			getHighlight: () =>
				hlOpen || hlDoneToday
					? `${hlOpen} 项待办${hlDoneToday ? ` · 今日完成 ${hlDoneToday}` : ''}`
					: '',
		};
	},
};
