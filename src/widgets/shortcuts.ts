/** 快捷操作模块：command / file / url 三类圆角方块按钮 + 页内编辑（可搜索的命令与图标选择） */
import { Modal, setIcon, Notice } from 'obsidian';
import { el, uid } from '../lib/dom';
import type { WidgetModule, WidgetInstance } from '../core/widget-types';
import type { ShortcutItem } from '../types';

/** 常用 lucide 图标（选择器内置，支持搜索） */
const COMMON_ICONS = [
	'house', 'search', 'calendar', 'calendar-days', 'clock', 'timer', 'alarm-clock', 'hourglass',
	'pen-line', 'notebook-pen', 'file-text', 'file-plus', 'folder', 'folder-open', 'star', 'bookmark',
	'tag', 'inbox', 'archive', 'trash-2', 'settings', 'command', 'layers', 'layout-dashboard',
	'layout-grid', 'list-todo', 'square-check-big', 'circle-check-big', 'book-open', 'book-marked',
	'library', 'newspaper', 'rss', 'cloud', 'cloud-sun', 'umbrella', 'thermometer', 'activity',
	'bar-chart-3', 'pie-chart', 'trending-up', 'flame', 'zap', 'sparkles', 'heart', 'smile',
	'coffee', 'moon', 'sun', 'palette', 'brush', 'music', 'headphones', 'camera', 'image', 'video',
	'mic', 'download', 'upload', 'link', 'external-link', 'globe', 'mail', 'message-circle',
	'map-pin', 'compass', 'rocket', 'target', 'trophy', 'medal', 'gift', 'shopping-cart', 'wallet',
	'credit-card', 'calculator', 'database', 'terminal', 'code', 'braces', 'box', 'package', 'key',
	'lock', 'shield', 'user', 'users', 'bot', 'play', 'pause', 'refresh-cw', 'plus', 'dices',
	'gamepad-2', 'puzzle', 'flag', 'bell', 'feather', 'leaf', 'sprout', 'bird', 'cat', 'dog',
];

class ShortcutEditModal extends Modal {
	constructor(
		private plugin: any,
		private item: ShortcutItem | null, // null = 新建
		private onDone: () => void
	) {
		super(plugin.app);
	}

	onOpen(): void {
		const { contentEl } = this;
		contentEl.addClass('nh-modal');
		const item: ShortcutItem = this.item ?? {
			id: uid(),
			icon: 'lucide-circle',
			name: '',
			kind: 'command',
			commandId: '',
		};

		const form = el('div', 'nh-shortcut-form', contentEl);

		// 类型
		const kindRow = el('label', 'nh-form-row', form);
		el('span', 'nh-form-label', kindRow).textContent = '类型';
		const kindSel = el('select', 'dropdown', kindRow) as HTMLSelectElement;
		for (const [v, label] of [
			['command', '命令'],
			['file', '文件'],
			['url', '网址'],
		] as const) {
			const opt = el('option', '', kindSel) as HTMLOptionElement;
			opt.value = v;
			opt.textContent = label;
			if (item.kind === v) opt.selected = true;
		}

		// 名称
		const nameRow = el('label', 'nh-form-row', form);
		el('span', 'nh-form-label', nameRow).textContent = '名称';
		const nameInput = el('input', 'text-input', nameRow) as HTMLInputElement;
		nameInput.type = 'text';
		nameInput.value = item.name;

		// 图标：输入 + 预览 + 可搜索图标网格
		const iconRow = el('div', 'nh-form-col', form);
		const iconHead = el('div', 'nh-form-row', iconRow);
		el('span', 'nh-form-label', iconHead).textContent = '图标 (lucide)';
		const iconInput = el('input', 'text-input', iconHead) as HTMLInputElement;
		iconInput.type = 'text';
		iconInput.value = item.icon;
		iconInput.placeholder = '输入名称或点下方选择';
		const iconPreview = el('div', 'nh-icon-preview', iconHead);
		const renderIcon = () => {
			iconPreview.empty();
			setIcon(iconPreview, iconInput.value || 'lucide-circle');
		};
		iconInput.addEventListener('input', renderIcon);
		renderIcon();

		const iconSearchWrap = el('div', 'nh-picker', iconRow);
		const iconSearch = el('input', 'nh-picker-filter', iconSearchWrap) as HTMLInputElement;
		iconSearch.type = 'text';
		iconSearch.placeholder = '搜索图标…';
		const iconGrid = el('div', 'nh-icon-grid', iconSearchWrap);
		function renderIconGrid(): void {
			iconGrid.empty();
			const q = iconSearch.value.trim().toLowerCase().replace(/^lucide-/, '');
			let n = 0;
			for (const name of COMMON_ICONS) {
				if (q && !name.includes(q)) continue;
				if (n++ >= 48) break;
				const cell = el('button', 'nh-icon-cell' + (iconInput.value === name ? ' is-active' : ''), iconGrid);
				cell.title = name;
				setIcon(cell, 'lucide-' + name);
				cell.addEventListener('click', () => {
					iconInput.value = 'lucide-' + name;
					renderIcon();
					renderIconGrid();
				});
			}
			if (!n) {
				iconGrid.append('无匹配图标，可直接输入完整名称');
			}
		}
		iconSearch.addEventListener('input', renderIconGrid);
		renderIconGrid();

		// 目标
		const targetRow = el('div', 'nh-form-row', form);
		el('span', 'nh-form-label', targetRow).textContent = '目标';
		const targetHost = el('div', 'nh-form-target nh-picker', targetRow);
		const commands = Object.values(
			(this.plugin.app as any).commands.commands as Record<string, any>
		).sort((a: any, b: any) => String(a.name).localeCompare(String(b.name), 'zh'));

		function renderTarget(): void {
			targetHost.empty();
			const kind = kindSel.value as ShortcutItem['kind'];
			if (kind === 'command') {
				// 可搜索命令选择器
				const filter = el('input', 'nh-picker-filter', targetHost) as HTMLInputElement;
				filter.type = 'text';
				filter.placeholder = '搜索命令…';
				const listEl = el('div', 'nh-cmd-list', targetHost);
				let selected = item.commandId ?? '';
				const renderCmdList = () => {
					listEl.empty();
					const q = filter.value.trim().toLowerCase();
					const matched = commands
						.filter((cmd: any) => !q || String(cmd.name).toLowerCase().includes(q) || String(cmd.id).toLowerCase().includes(q))
						.slice(0, 30);
					for (const cmd of matched) {
						const row = el('div', 'nh-cmd-item' + (cmd.id === selected ? ' is-active' : ''), listEl);
						row.textContent = cmd.name;
						row.addEventListener('click', () => {
							selected = cmd.id;
							item.commandId = cmd.id;
							renderCmdList();
						});
					}
					if (!matched.length) {
						el('div', 'nh-empty-hint', listEl).textContent = '没有匹配的命令';
					}
				};
				filter.addEventListener('input', renderCmdList);
				renderCmdList();
			} else {
				const input = el('input', 'text-input', targetHost) as HTMLInputElement;
				input.type = 'text';
				input.value = (kind === 'file' ? item.path : item.url) ?? '';
				input.placeholder = kind === 'file' ? 'vault 内路径，如 notes/读书.md' : 'https://…';
				input.addEventListener('change', () => {
					if (kind === 'file') item.path = input.value;
					else item.url = input.value;
				});
			}
		}
		kindSel.addEventListener('change', renderTarget);
		renderTarget();

		const btnRow = el('div', 'nh-form-btns', form);
		if (this.item) {
			const delBtn = el('button', 'nh-btn-danger', btnRow);
			delBtn.textContent = '删除';
			delBtn.addEventListener('click', () => {
				const list = this.plugin.settings.shortcuts;
				const idx = list.findIndex((x: ShortcutItem) => x.id === item.id);
				if (idx !== -1) list.splice(idx, 1);
				this.plugin.saveSettings();
				this.close();
			});
		}
		const saveBtn = el('button', 'mod-cta', btnRow);
		saveBtn.textContent = '保存';
		saveBtn.addEventListener('click', () => {
			const kind = kindSel.value as ShortcutItem['kind'];
			item.kind = kind;
			item.name = nameInput.value.trim();
			item.icon = iconInput.value.trim() || 'lucide-circle';
			if (kind === 'command' && !item.commandId) {
				new Notice('请先在列表中选择一个命令');
				return;
			}
			if (!item.name) {
				new Notice('请填写名称');
				return;
			}
			const list = this.plugin.settings.shortcuts;
			const idx = list.findIndex((x: ShortcutItem) => x.id === item.id);
			if (idx === -1) list.push(item);
			else list[idx] = item;
			this.plugin.saveSettings();
			this.close();
		});
	}

	onClose(): void {
		this.contentEl.empty();
		this.onDone();
	}
}

export const shortcutsWidget: WidgetModule = {
	id: 'shortcuts',
	title: '快捷操作',
	zone: 'hero',
	fixed: true,
	defaultSpan: 1,

	create(container, ctx): WidgetInstance {
		const row = el('div', 'nh-shortcuts', container);

		function render(): void {
			row.empty();
			for (const item of ctx.settings.shortcuts) {
				const btnWrap = el('div', 'nh-shortcut', row);
				const btn = el('button', 'nh-shortcut-btn', btnWrap);
				setIcon(btn, item.icon || 'lucide-circle');
				const label = el('div', 'nh-shortcut-label', btnWrap);
				label.textContent = item.name;
				btn.addEventListener('click', () => {
					if (item.kind === 'command' && item.commandId) {
						(ctx.app.commands as any).executeCommandById(item.commandId);
					} else if (item.kind === 'file' && item.path) {
						ctx.app.workspace.openLinkText(item.path, '', false);
					} else if (item.kind === 'url' && item.url) {
						window.open(item.url, '_blank');
					}
				});
				btn.addEventListener('contextmenu', (e) => {
					e.preventDefault();
					new ShortcutEditModal(ctx.plugin, item, render).open();
				});
			}
			const add = el('button', 'nh-shortcut nh-shortcut-add', row);
			setIcon(add, 'lucide-plus');
			el('div', 'nh-shortcut-label', add).textContent = '添加';
			add.addEventListener('click', () => new ShortcutEditModal(ctx.plugin, null, render).open());
		}

		render();
		const unsub = ctx.store.on('settings', render);
		return {
			destroy() {
				unsub();
			},
		};
	},
};
