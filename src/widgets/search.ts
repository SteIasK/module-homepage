/** 搜索模块：文件模糊搜索 + 引擎下拉菜单（连体式搜索栏，避免风格割裂与遮挡） */
import { prepareFuzzySearch, setIcon, TFile } from 'obsidian';
import { el, debounce } from '../lib/dom';
import type { WidgetModule, WidgetInstance } from '../core/widget-types';

export const searchWidget: WidgetModule = {
	id: 'search',
	title: '搜索栏',
	zone: 'hero',
	fixed: true,
	defaultSpan: 1,

	create(container, ctx): WidgetInstance {
		const s = ctx.settings;
		const engines = s.searchEngines;
		const wrap = el('div', 'nh-search', container);

		// 连体搜索栏：输入框 | 分隔线 | 引擎下拉
		const bar = el('div', 'nh-search-bar', wrap);
		const input = el('input', 'nh-search-input', bar) as HTMLInputElement;
		input.type = 'text';
		input.placeholder = '搜索笔记…';
		el('div', 'nh-search-divider', bar);
		const engineBtn = el('button', 'nh-search-engine', bar);
		const engineLabel = el('span', '', engineBtn);
		const engineChevron = el('span', 'nh-search-chevron', engineBtn);
		setIcon(engineChevron, 'lucide-chevron-down');

		const menu = el('div', 'nh-search-menu', wrap);
		const results = el('div', 'nh-search-results', wrap);

		let mode = 'file'; // 'file' | 引擎名

		function renderMenu(): void {
			menu.empty();
			const options: Array<{ value: string; label: string }> = [
				{ value: 'file', label: '📁 搜索文件' },
				...engines.map((e) => ({ value: e.name, label: `🌐 ${e.name}` })),
			];
			for (const opt of options) {
				const item = el('div', 'nh-search-menu-item' + (opt.value === mode ? ' is-active' : ''), menu);
				item.textContent = opt.label;
				item.addEventListener('click', () => {
					mode = opt.value;
					engineLabel.textContent = mode === 'file' ? '文件' : mode;
					input.placeholder = mode === 'file' ? '搜索笔记…' : `用 ${mode} 搜索…`;
					closeMenu();
					if (mode === 'file') runSearch();
					else renderResults([]);
					input.focus();
				});
			}
		}

		function openMenu(): void {
			renderMenu();
			menu.addClass('is-open');
		}

		function closeMenu(): void {
			menu.removeClass('is-open');
		}

		engineLabel.textContent = '文件';
		engineBtn.addEventListener('click', (e) => {
			e.stopPropagation();
			menu.hasClass('is-open') ? closeMenu() : openMenu();
		});
		const onDocClick = (e: MouseEvent) => {
			if (!wrap.contains(e.target as Node)) closeMenu();
		};
		document.addEventListener('click', onDocClick);

		let current: Array<{ file: TFile; score: number }> = [];
		let activeIdx = -1;

		function runSearch(): void {
			const q = input.value.trim();
			if (!q || mode !== 'file') {
				renderResults([]);
				return;
			}
			const fuzzy = prepareFuzzySearch(q);
			const scored: Array<{ file: TFile; score: number }> = [];
			for (const f of ctx.app.vault.getMarkdownFiles()) {
				const mBase = fuzzy(f.basename);
				const mPath = mBase ? null : fuzzy(f.path);
				const m = mBase || mPath;
				if (m) scored.push({ file: f, score: m.score + (mBase ? 20 : 0) });
			}
			scored.sort((a, b) => b.score - a.score);
			current = scored.slice(0, 10);
			activeIdx = current.length ? 0 : -1;
			renderResults(current, true);
		}

		function renderResults(list: Array<{ file: TFile; score: number }>, withActive = false): void {
			results.empty();
			if (!list.length) {
				results.removeClass('is-open');
				return;
			}
			list.forEach((item, i) => {
				const rowEl = el('div', 'nh-search-result' + (withActive && i === activeIdx ? ' is-active' : ''), results);
				const name = el('div', 'nh-search-result-name', rowEl);
				name.textContent = item.file.basename;
				const path = el('div', 'nh-search-result-path', rowEl);
				path.textContent = item.file.parent?.path ?? '/';
				// mousedown + preventDefault，避免输入框先失焦清空结果
				rowEl.addEventListener('mousedown', (e) => {
					e.preventDefault();
					openItem(item);
				});
			});
			results.addClass('is-open');
		}

		function openItem(item: { file: TFile }): void {
			ctx.app.workspace.openLinkText(item.file.path, '', false);
			input.value = '';
			renderResults([]);
		}

		function webSearch(engineName: string): void {
			const engine = engines.find((e) => e.name === engineName) ?? engines[0];
			if (!engine) return;
			const url = engine.url.replace('%s', encodeURIComponent(input.value.trim()));
			window.open(url, '_blank');
			input.value = '';
			renderResults([]);
		}

		const debouncedSearch = debounce(() => runSearch(), 80);
		input.addEventListener('input', () => {
			if (!input.value.trim()) renderResults([]);
			else debouncedSearch();
		});
		input.addEventListener('focus', () => runSearch());
		input.addEventListener('keydown', (e: KeyboardEvent) => {
			if (e.key === 'ArrowDown' && current.length) {
				activeIdx = (activeIdx + 1) % current.length;
				renderResults(current, true);
				e.preventDefault();
			} else if (e.key === 'ArrowUp' && current.length) {
				activeIdx = (activeIdx - 1 + current.length) % current.length;
				renderResults(current, true);
				e.preventDefault();
			} else if (e.key === 'Enter') {
				if (e.shiftKey && engines.length) {
					webSearch(engines[0].name);
					return;
				}
				if (mode !== 'file') {
					webSearch(mode);
					return;
				}
				if (activeIdx >= 0 && current[activeIdx]) openItem(current[activeIdx]);
			} else if (e.key === 'Escape') {
				input.value = '';
				closeMenu();
				renderResults([]);
				input.blur();
			}
		});

		const onBlur = (e: FocusEvent) => {
			if (!wrap.contains(e.relatedTarget as Node)) renderResults([]);
		};
		input.addEventListener('blur', onBlur);

		return {
			destroy() {
				document.removeEventListener('click', onDocClick);
			},
		};
	},
};
