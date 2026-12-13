/** Module Homepage：简洁大方、可设为默认新标签页的模块化 Obsidian 主页 */
import { Plugin, Notice } from 'obsidian';
import { DEFAULT_SETTINGS, PluginSettings, WidgetId } from './types';
import { allWidgets } from './core/registry';
import { Store } from './core/store';
import { NoteStore } from './core/storage';
import { ApiCache } from './core/api';
import { EmptyStateManager } from './core/empty-state';
import { HomepageView, VIEW_TYPE_MODULE_HOMEPAGE } from './core/view';
import { ModuleHomepageSettingTab } from './settings';

export class ModuleHomepagePlugin extends Plugin {
	settings!: PluginSettings;
	store = new Store();
	noteStore!: NoteStore;
	apiCache!: ApiCache;

	private emptyState!: EmptyStateManager;

	async onload(): Promise<void> {
		await this.loadSettings();
		this.noteStore = new NoteStore(this.app, () => this.settings);
		this.apiCache = new ApiCache(this.app, this.manifest.id);
		await this.apiCache.load();

		this.registerView(VIEW_TYPE_MODULE_HOMEPAGE, (leaf) => new HomepageView(leaf, this));

		this.addRibbonIcon('lucide-house', '打开主页', () => this.openHomepage());
		this.addCommand({
			id: 'open-homepage',
			name: '打开主页（新标签页）',
			callback: () => this.openHomepage(),
		});

		this.emptyState = new EmptyStateManager(this);
		this.emptyState.activate();

		this.addSettingTab(new ModuleHomepageSettingTab(this.app, this));
	}

	onunload(): void {
		this.emptyState.deactivate();
		void this.apiCache?.flush();
	}

	async loadSettings(): Promise<void> {
		const defaults = JSON.parse(JSON.stringify(DEFAULT_SETTINGS)) as PluginSettings;
		const stored = (await this.loadData()) as Partial<PluginSettings> | null;
		this.settings = Object.assign(defaults, stored ?? {});
		this.migrateLayout();
	}

	/** 旧版本 data.json 补齐新增模块的布局项 */
	private migrateLayout(): void {
		// 旧版 logo 模块改为格言模块
		for (const item of this.settings.layout) {
			if (item.id === ('logo' as WidgetId)) item.id = 'motto';
		}
		const have = new Set(this.settings.layout.map((l) => l.id));
		for (const mod of allWidgets()) {
			if (have.has(mod.id)) continue;
			// 日历默认开启（本轮从时钟模块独立出来），其余新模块默认关闭
			this.settings.layout.push({
				id: mod.id,
				enabled: mod.id === 'calendar' || mod.id === 'weather',
				span: mod.defaultSpan,
				zone: mod.zone,
			});
		}
		// 补 zone 字段（布局迁移）
		for (const item of this.settings.layout) {
			if (!item.zone) {
				item.zone = allWidgets().find((m) => m.id === item.id)?.zone ?? 'grid';
			}
			// 旧版三档宽度收敛为 半宽/全宽 两种
			if (item.span === 2) item.span = 3;
		}
		if (!this.settings.pomodoro) {
			this.settings.pomodoro = JSON.parse(JSON.stringify(DEFAULT_SETTINGS.pomodoro));
		}
		if (!this.settings.weread) {
			this.settings.weread = JSON.parse(JSON.stringify(DEFAULT_SETTINGS.weread));
		}
		if (!this.settings.apiCards?.length) {
			this.settings.apiCards.push(JSON.parse(JSON.stringify(DEFAULT_SETTINGS.apiCards[0])));
		}
	}

	async saveSettings(silent = false): Promise<void> {
		await this.saveData(this.settings);
		if (!silent) this.store.emit('settings');
	}

	openHomepage(): void {
		try {
			this.app.workspace.getLeaf('tab').setViewState({ type: VIEW_TYPE_MODULE_HOMEPAGE, active: true });
		} catch (e) {
			console.error(e);
			new Notice('打开主页失败，请查看控制台');
		}
	}
}

export default ModuleHomepagePlugin;
