/** 设置页：外观等全局项 + 模块布局列表（齿轮按钮打开各模块的二级设置弹窗） */
import { App, PluginSettingTab, Setting, ToggleComponent, setIcon } from 'obsidian';
import type { ModuleHomepagePlugin } from './main';
import type { WidgetId } from './types';
import { allWidgets } from './core/registry';
import { MODULE_HAS_SETTINGS, openModuleSettings } from './module-settings';
import { debounce } from './lib/dom';

export class ModuleHomepageSettingTab extends PluginSettingTab {
	plugin: ModuleHomepagePlugin;

	constructor(app: App, plugin: ModuleHomepagePlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();
		try {
			this.render(containerEl);
		} catch (e) {
			// 渲染异常直接显示出来，避免"空白页"且无从排查
			containerEl.empty();
			containerEl.createEl('h3', { text: 'Module Homepage 设置渲染出错' });
			const pre = containerEl.createEl('pre');
			pre.setText(String((e as Error)?.stack ?? e));
			pre.style.whiteSpace = 'pre-wrap';
		}
	}

	private render(c: HTMLElement): void {
		this.renderAppearance(c);
		this.renderModules(c);
		this.renderMisc(c);
	}

	// ---------------- 外观 ----------------

	private renderAppearance(c: HTMLElement): void {
		c.createEl('h3', { text: '接管与背景' });

		new Setting(c)
			.setName('接管新标签页')
			.setDesc('关闭后主页只作为命令/侧栏打开的视图，新标签页恢复原生样式')
			.addToggle((t) =>
				t.setValue(this.plugin.settings.takeoverNewTab).onChange(async (v) => {
					this.plugin.settings.takeoverNewTab = v;
					await this.plugin.saveSettings();
				})
			);

		new Setting(c)
			.setName('隐藏原生新标签页元素')
			.setDesc('接管后隐藏原生标题和按钮；关闭则与主页内容并列显示')
			.addToggle((t) =>
				t.setValue(this.plugin.settings.hideNativeActions).onChange(async (v) => {
					this.plugin.settings.hideNativeActions = v;
					await this.plugin.saveSettings();
				})
			);

		new Setting(c)
			.setName('背景图片')
			.setDesc('vault 内路径（如 pictures/bg.jpg）或 http(s) 图片链接，留空则无背景')
			.addText((t) => {
				const commit = debounce(async () => {
					await this.plugin.saveSettings();
				}, 600);
				t.setValue(this.plugin.settings.bgImage).onChange((v) => {
					this.plugin.settings.bgImage = v.trim();
					commit();
				});
				return t;
			});

		new Setting(c).setName('背景压暗').addSlider((s) =>
			s.setLimits(0, 100, 5).setValue(this.plugin.settings.bgDim).setDynamicTooltip().onChange(async (v) => {
				this.plugin.settings.bgDim = v;
				await this.plugin.saveSettings();
			})
		);

		new Setting(c).setName('背景模糊 (px)').addSlider((s) =>
			s.setLimits(0, 30, 1).setValue(this.plugin.settings.bgBlur).setDynamicTooltip().onChange(async (v) => {
				this.plugin.settings.bgBlur = v;
				await this.plugin.saveSettings();
			})
		);

		c.createEl('h3', { text: '卡片与配色' });

		new Setting(c)
			.setName('强调色')
			.setDesc('留空跟随当前主题；图表、链接、高亮都会使用它')
			.addText((t) => {
				t.setValue(this.plugin.settings.accentColor || '#6c5ce7');
				t.inputEl.type = 'color';
				t.inputEl.addEventListener('change', async () => {
					this.plugin.settings.accentColor = t.inputEl.value;
					await this.plugin.saveSettings();
				});
				return t;
			})
			.addExtraButton((b) =>
				b.setIcon('eraser').setTooltip('恢复跟随主题').onClick(async () => {
					this.plugin.settings.accentColor = '';
					await this.plugin.saveSettings();
					this.display();
				})
			);

		new Setting(c).setName('卡片不透明度 %').addSlider((s) =>
			s.setLimits(0, 100, 5).setValue(this.plugin.settings.surfaceOpacity).setDynamicTooltip().onChange(async (v) => {
				this.plugin.settings.surfaceOpacity = v;
				await this.plugin.saveSettings();
			})
		);

		new Setting(c)
			.setName('毛玻璃效果')
			.setDesc('卡片背景模糊，适合搭配背景图片')
			.addToggle((t) =>
				t.setValue(this.plugin.settings.glassEnabled).onChange(async (v) => {
					this.plugin.settings.glassEnabled = v;
					await this.plugin.saveSettings();
				})
			);

		new Setting(c).setName('圆角缩放').addSlider((s) =>
			s.setLimits(0.4, 2, 0.1).setValue(this.plugin.settings.radiusScale).setDynamicTooltip().onChange(async (v) => {
				this.plugin.settings.radiusScale = v;
				await this.plugin.saveSettings();
			})
		);

		new Setting(c).setName('整体缩放').addSlider((s) =>
			s.setLimits(0.8, 1.4, 0.05).setValue(this.plugin.settings.fontScale).setDynamicTooltip().onChange(async (v) => {
				this.plugin.settings.fontScale = v;
				await this.plugin.saveSettings();
			})
		);
	}

	// ---------------- 模块布局 ----------------

	private renderModules(c: HTMLElement): void {
		c.createEl('h3', { text: '模块布局' });

		const layout = this.plugin.settings.layout;
		const meta = new Map(allWidgets().map((m) => [m.id, m]));

		// ---- 固定区域：格言 / 时钟 / 搜索 / 快捷操作 ----
		c.createEl('h4', { text: '固定区域（顶部）' });
		const fixedDesc = c.createEl('p', {
			text: '固定在顶部居中位置，按固定顺序排列；点齿轮调整细节，胶囊开关控制显隐。',
		});
		fixedDesc.addClass('setting-item-description');

		for (const item of layout) {
			const mod = meta.get(item.id);
			if (!mod?.fixed) continue;
			const setting = new Setting(c).setName(mod.title);
			if (MODULE_HAS_SETTINGS.includes(item.id)) {
				setting.addExtraButton((b) =>
					b.setIcon('settings-2').setTooltip('模块设置').onClick(() => openModuleSettings(this.plugin, item.id))
				);
			}
			setting.addToggle((t) =>
				t.setValue(item.enabled).onChange(async (v) => {
					item.enabled = v;
					await this.plugin.saveSettings();
				})
			);
		}

		// ---- 卡片区域 ----
		c.createEl('h4', { text: '卡片区域' });
		const cardDesc = c.createEl('p', {
			text: '拖动手柄排序；半宽并排、全宽独占一行；所有卡片点击标题可收缩/展开，收起时标题旁显示核心信息。点齿轮配置模块细节。',
		});
		cardDesc.addClass('setting-item-description');

		const cards = layout.filter((item) => !meta.get(item.id)?.fixed);
		let dragIdx = -1;
		const listEl = c.createEl('div', { cls: 'nh-module-list' });

		cards.forEach((item, idx) => {
			const mod = meta.get(item.id);
			const row = listEl.createEl('div', { cls: 'nh-module-row' });
			(row as HTMLElement).draggable = true;
			row.classList.toggle('is-off', !item.enabled);

			row.createEl('span', { cls: 'nh-module-handle', text: '⠿' });

			const info = row.createEl('div', { cls: 'nh-module-info' });
			info.createEl('div', { cls: 'nh-module-name', text: mod?.title ?? item.id });
			info.createEl('div', { cls: 'nh-module-desc', text: item.span <= 1 ? '半宽 · 与相邻半宽并排' : '全宽 · 独占一行' });

			const controls = row.createEl('div', { cls: 'nh-module-controls' });

			// 齿轮：模块二级设置
			if (MODULE_HAS_SETTINGS.includes(item.id)) {
				const gear = controls.createEl('button', { cls: 'nh-icon-btn nh-module-gear' });
				setIcon(gear, 'lucide-settings-2');
				gear.addEventListener('click', () => openModuleSettings(this.plugin, item.id));
			}

			const spanSel = controls.createEl('select', { cls: 'dropdown' });
			spanSel.createEl('option', { value: '1', text: '半宽' });
			spanSel.createEl('option', { value: '3', text: '全宽' });
			spanSel.value = item.span <= 1 ? '1' : '3';
			spanSel.addEventListener('change', async () => {
				item.span = Number(spanSel.value);
				await this.plugin.saveSettings();
				this.display();
			});

			const toggle = new ToggleComponent(controls);
			toggle.setValue(item.enabled);
			toggle.onChange(async (v) => {
				item.enabled = v;
				row.classList.toggle('is-off', !v);
				await this.plugin.saveSettings();
			});

			row.addEventListener('dragstart', () => {
				dragIdx = idx;
			});
			row.addEventListener('dragover', (e) => e.preventDefault());
			row.addEventListener('drop', async (e) => {
				e.preventDefault();
				if (dragIdx < 0 || dragIdx === idx) return;
				const from = layout.indexOf(cards[dragIdx]);
				const to = layout.indexOf(cards[idx]);
				const moved = layout.splice(from, 1)[0];
				layout.splice(to, 0, moved);
				dragIdx = -1;
				await this.plugin.saveSettings();
				this.display();
			});
		});

		new Setting(c)
			.setName('重置布局')
			.setDesc('恢复为默认布局（双栏卡片网格）')
			.addButton((b) =>
				b.setButtonText('重置').onClick(async () => {
					const { DEFAULT_SETTINGS } = await import('./types');
					this.plugin.settings.layout = JSON.parse(JSON.stringify(DEFAULT_SETTINGS.layout));
					await this.plugin.saveSettings();
					this.display();
				})
			);
	}

	// ---------------- 通用 ----------------

	private renderMisc(c: HTMLElement): void {
		c.createEl('h3', { text: '通用' });

		new Setting(c)
			.setName('写入前备份份数')
			.setDesc('备忘/待办每次写入前在同级 .backup 目录保留的快照数，0 为关闭')
			.addSlider((s) =>
				s.setLimits(0, 10, 1).setValue(this.plugin.settings.backupCount).setDynamicTooltip().onChange(async (v) => {
					this.plugin.settings.backupCount = v;
					await this.plugin.saveSettings();
				})
			);
	}
}

// 供类型引用（避免 tree-shaking 移除 WidgetId 导入告警）
export type { WidgetId };
