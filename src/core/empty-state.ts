/** 新标签页接管：监听布局事件，向原生 empty state 注入主页（复用 albus 思路 + 防御性处理） */
import { Notice } from 'obsidian';
import { el, debounce } from '../lib/dom';
import { DashboardRoot } from './renderer';

interface ManagedEntry {
	host: HTMLElement;
	mountEl: HTMLElement;
	root: DashboardRoot;
	observer: MutationObserver;
}

export class EmptyStateManager {
	private managed = new Map<HTMLElement, ManagedEntry>();
	private warnedConflict = false;
	private unsubSettings: (() => void) | null = null;
	private initTimers: number[] = [];
	private active = false;
	private scheduleScan = debounce(() => {
		if (this.active) this.scan();
	}, 120);

	constructor(private plugin: any) {}

	activate(): void {
		this.active = true;
		this.plugin.registerEvent(this.plugin.app.workspace.on('layout-change', this.scheduleScan));
		this.plugin.registerEvent(this.plugin.app.workspace.on('active-leaf-change', this.scheduleScan));
		this.plugin.registerEvent(this.plugin.app.workspace.on('css-change', this.scheduleScan));
		this.plugin.registerEvent(this.plugin.app.workspace.on('file-open', this.scheduleScan));
		// 设置开关（如接管新标签页）变化时立即响应
		this.unsubSettings = this.plugin.store.on('settings', () => this.scheduleScan());
		// 初次渲染可能晚于事件，做两次兜底扫描
		this.initTimers.push(
			window.setTimeout(() => this.active && this.scan(), 400),
			window.setTimeout(() => this.active && this.scan(), 1500)
		);
	}

	deactivate(): void {
		this.active = false;
		this.unsubSettings?.();
		this.unsubSettings = null;
		for (const id of this.initTimers) window.clearTimeout(id);
		this.initTimers = [];
		for (const host of [...this.managed.keys()]) this.release(host);
		this.managed.clear();
	}

	private scan(): void {
		if (!this.plugin.settings.takeoverNewTab) {
			this.deactivate();
			return;
		}
		const leaves: any[] = [];
		this.plugin.app.workspace.iterateAllLeaves((leaf: any) => {
			try {
				if (leaf.view && leaf.view.getViewType() === 'empty') leaves.push(leaf);
			} catch {
				/* 忽略 */
			}
		});

		const seen = new Set<HTMLElement>();
		for (const leaf of leaves) {
			const containerEl: HTMLElement | undefined = leaf.view.containerEl;
			if (!containerEl || !containerEl.isConnected) continue;
			const host = (containerEl.querySelector('.empty-state-container') ||
				containerEl.querySelector('.empty-state')) as HTMLElement | null;
			if (!host) continue;
			seen.add(host);
			this.ensureManaged(host);
		}

		// 释放已消失的宿主
		for (const [host, entry] of [...this.managed]) {
			if (!seen.has(host) || !host.isConnected || !entry.mountEl.isConnected) this.release(host);
		}
	}

	private ensureManaged(host: HTMLElement): void {
		if (this.managed.has(host)) return;

		// 与 Custom About Blank 的冲突检测
		if (host.classList.contains('about-blank-managed') || host.querySelector('.about-blank-button-container')) {
			if (!this.warnedConflict) {
				this.warnedConflict = true;
				new Notice(
					'Module Homepage：检测到 Custom About Blank 也在接管新标签页，请停用其中一个，否则会互相覆盖。',
					10000
				);
			}
			return;
		}

		host.classList.add('nh-managed');
		if (!this.plugin.settings.hideNativeActions) host.classList.add('nh-keep-native');

		const mountEl = el('div', 'nh-mount', host);
		const root = DashboardRoot.mount(mountEl, this.plugin, 'empty');

		// Obsidian 重渲染 empty state 会移除我们的挂载点，此时自动重新接管
		const observer = new MutationObserver(() => {
			if (!host.isConnected) {
				observer.disconnect();
				return;
			}
			if (!mountEl.isConnected && this.managed.has(host)) {
				this.release(host);
				this.scheduleScan();
			}
		});
		observer.observe(host, { childList: true, subtree: true });

		this.managed.set(host, { host, mountEl, root, observer });
	}

	private release(host: HTMLElement): void {
		const entry = this.managed.get(host);
		if (!entry) return;
		entry.observer.disconnect();
		try {
			entry.root.destroy();
		} catch {
			/* 忽略 */
		}
		entry.mountEl.remove();
		host.classList.remove('nh-managed', 'nh-keep-native');
		this.managed.delete(host);
	}
}
