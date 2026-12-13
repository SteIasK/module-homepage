/** DashboardRoot：把布局配置渲染为固定顶部区 + 卡片网格，可挂到任意容器 */
import { TFile, normalizePath, setIcon } from 'obsidian';
import type { PluginSettings } from '../types';
import { getWidget } from './registry';
import type { WidgetCtx, WidgetInstance } from './widget-types';
import { el, debounce } from '../lib/dom';

/** 卡片收缩状态（会话内记忆，重建布局时保留） */
const sessionCollapsed = new Map<string, boolean>();

export class DashboardRoot {
	rootEl: HTMLElement;
	private instances: WidgetInstance[] = [];
	private unsub: () => void;
	private ctx: WidgetCtx;

	private constructor(
		container: HTMLElement,
		private plugin: any,
		public mode: 'empty' | 'view'
	) {
		const settings = plugin.settings as PluginSettings;
		this.ctx = {
			plugin,
			app: plugin.app,
			settings,
			store: plugin.store,
			rebuild: () => this.rebuild(),
			mode,
		};

		this.rootEl = el('div', 'nh-root', container);
		this.rootEl.dataset.mode = mode;
		this.applyAppearance(settings);

		this.renderLayout(settings);

		this.unsub = plugin.store.on('settings', () => this.onSettingsChanged());
	}

	static mount(container: HTMLElement, plugin: any, mode: 'empty' | 'view'): DashboardRoot {
		return new DashboardRoot(container, plugin, mode);
	}

	destroy(): void {
		this.unsub?.();
		for (const inst of this.instances) {
			try {
				inst.destroy?.();
			} catch (e) {
				console.error('[module-homepage] widget destroy error:', e);
			}
		}
		this.instances = [];
		this.rootEl.remove();
	}

	private onSettingsChanged = debounce(() => {
		if (!this.rootEl.isConnected) return;
		this.rebuild();
	}, 150);

	private rebuild(): void {
		for (const inst of this.instances) {
			try {
				inst.destroy?.();
			} catch {
				/* 忽略 */
			}
		}
		this.instances = [];
		this.rootEl.empty();
		const settings = this.plugin.settings as PluginSettings;
		this.applyAppearance(settings);
		this.renderLayout(settings);
	}

	/** 外观变量全部由主题变量派生，保证任何主题/明暗模式下成立 */
	private applyAppearance(s: PluginSettings): void {
		const style = this.rootEl.style;
		this.rootEl.dataset.glass = s.glassEnabled ? '1' : '0';
		style.setProperty('--nh-accent', s.accentColor || 'var(--interactive-accent)');
		style.setProperty(
			'--nh-surface',
			`color-mix(in srgb, var(--background-secondary) ${s.surfaceOpacity}%, transparent)`
		);
		style.setProperty('--nh-radius', `calc(var(--radius-l) * ${s.radiusScale})`);
		if (s.fontScale !== 1) style.setProperty('zoom', String(s.fontScale));
		else style.removeProperty('zoom');

		// 背景
		const oldBg = this.rootEl.querySelector(':scope > .nh-bg');
		const bgUrl = this.resolveBgUrl(s.bgImage);
		if (bgUrl) {
			let bg = oldBg as HTMLElement | null;
			if (!bg) {
				bg = el('div', 'nh-bg', this.rootEl);
			}
			bg.style.backgroundImage = `url("${bgUrl}")`;
			bg.style.filter = s.bgBlur ? `blur(${s.bgBlur}px)` : '';
			let scrim = this.rootEl.querySelector(':scope > .nh-bg-scrim') as HTMLElement | null;
			if (!scrim) scrim = el('div', 'nh-bg-scrim', this.rootEl);
			scrim.style.background = `rgba(0,0,0,${(s.bgDim / 100) * 0.85})`;
		} else {
			oldBg?.remove();
			this.rootEl.querySelector(':scope > .nh-bg-scrim')?.remove();
		}
	}

	private resolveBgUrl(path: string): string {
		if (!path) return '';
		if (/^https?:\/\//i.test(path)) return path;
		const f = this.plugin.app.vault.getAbstractFileByPath(normalizePath(path));
		if (f instanceof TFile) return this.plugin.app.vault.getResourcePath(f);
		return '';
	}

	private renderLayout(s: PluginSettings): void {
		const scroll = el('div', 'nh-scroll', this.rootEl);
		const hero = el('div', 'nh-hero', scroll);
		const grid = el('div', 'nh-grid', scroll);

		for (const item of s.layout) {
			if (!item.enabled) continue;
			const mod = getWidget(item.id);
			if (!mod) continue;

			if (mod.fixed) {
				// 固定区域：格言 / 时钟 / 搜索 / 快捷操作，按注册顺序排在顶部
				const host = el('div', `nh-hero-item nh-w-${mod.id}`, hero);
				const inst = mod.create(host, this.ctx);
				if (inst) this.instances.push(inst);
			} else {
				// 卡片区域：半宽并排（同行等高、可收缩），全宽独占一行（同样可收缩）
				const isHalf = item.span <= 1;
				const widthCls = isHalf ? 'nh-span-half' : 'nh-span-full';
				const host = el('div', `nh-card nh-grid-item ${widthCls} nh-w-${mod.id}`, grid);
				const inst = mod.create(host, this.ctx);
				if (inst) this.instances.push(inst);
				this.setupCollapse(host, mod.id, inst ?? undefined, !isHalf);
			}
		}

		// 网格为空时隐藏占位
		if (!grid.childElementCount) grid.style.display = 'none';
		else grid.style.display = '';
	}

	/**
	 * 卡片收缩：默认只显示标题 + highlight（各模块提供的核心信息），
	 * 点标题展开、再点收回。状态记录在 sessionCollapsed，布局重建后保持。
	 */
	private setupCollapse(host: HTMLElement, id: string, inst?: WidgetInstance | void, wide = false): void {
		const head = host.querySelector(':scope > .nh-card-head') as HTMLElement | null;
		if (!head) return;
		host.addClass('nh-collapsible');
		head.addClass('is-clickable');

		const widget = inst as WidgetInstance | undefined;
		// highlight：收起时显示在标题行
		const highlight = el('span', 'nh-card-highlight', head);
		const chevron = el('span', 'nh-card-chevron', head);
		setIcon(chevron, 'lucide-chevron-down');

		let collapsed = sessionCollapsed.get(id) ?? true;
		const apply = () => {
			host.classList.toggle('is-collapsed', collapsed);
			chevron.classList.toggle('is-open', !collapsed);
			highlight.textContent = collapsed ? (widget?.getHighlight?.(wide) ?? '') : '';
		};
		apply();
		// 异步加载数据的卡片（统计、待办、天气等）在首帧后补刷一次折叠摘要
		if (collapsed && widget?.getHighlight) {
			window.setTimeout(() => {
				if (host.isConnected && collapsed) {
					highlight.textContent = widget.getHighlight?.(wide) ?? '';
				}
			}, 350);
		}

		head.addEventListener('click', (e: MouseEvent) => {
			const t = e.target as HTMLElement;
			// 头部里的按钮（刷新/归档等）照常工作，不触发收缩
			if (t.closest('button, input, select, a')) return;
			collapsed = !collapsed;
			sessionCollapsed.set(id, collapsed);
			apply();
		});
	}
}
