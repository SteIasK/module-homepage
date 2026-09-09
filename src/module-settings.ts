/** 模块二级设置：设置页模块列表点齿轮后弹出对应模块的细节配置 */
import { Modal, Notice, Setting } from 'obsidian';
import type { WidgetId, ApiCardCfg } from './types';
import { allWidgets } from './core/registry';
import { geocodeCity } from './core/api';
import { editCountdownModal } from './lib/countdown-modal';
import { uid, debounce } from './lib/dom';

type Builder = (c: HTMLElement, plugin: any, save: () => void, rerender: () => void) => void;

/** 有独立设置弹窗的模块（设置页里显示齿轮按钮） */
export const MODULE_HAS_SETTINGS: WidgetId[] = [
	'motto',
	'clock',
	'memo',
	'todo',
	'calendar',
	'stats',
	'heatmap',
	'countdown',
	'pomodoro',
	'recentNotes',
	'randomNote',
	'weather',
	'apicards',
];

const BUILDERS: Partial<Record<WidgetId, Builder>> = {
	// ---------------- 格言 ----------------
	motto: (c, plugin, save) => {
		new Setting(c)
			.setName('格言内容')
			.setDesc('显示在时钟上方的一句话，留空则不显示')
			.addTextArea((t) => {
				t.setValue(plugin.settings.mottoText);
				t.inputEl.rows = 2;
				t.onChange((v) => {
					plugin.settings.mottoText = v.trim();
					save();
				});
				return t;
			});
	},

	// ---------------- 时钟 ----------------
	clock: (c, plugin, save) => {
		new Setting(c).setName('24 小时制').addToggle((t) =>
			t.setValue(plugin.settings.clock24h).onChange((v) => {
				plugin.settings.clock24h = v;
				save();
			})
		);
		new Setting(c).setName('显示秒').addToggle((t) =>
			t.setValue(plugin.settings.clockSeconds).onChange((v) => {
				plugin.settings.clockSeconds = v;
				save();
			})
		);
		new Setting(c).setName('显示问候语').addToggle((t) =>
			t.setValue(plugin.settings.greetingEnabled).onChange((v) => {
				plugin.settings.greetingEnabled = v;
				save();
			})
		);
		new Setting(c).setName('显示农历').addToggle((t) =>
			t.setValue(plugin.settings.lunarEnabled).onChange((v) => {
				plugin.settings.lunarEnabled = v;
				save();
			})
		);
	},

	// ---------------- 备忘录 ----------------
	memo: (c, plugin, save) => {
		new Setting(c)
			.setName('存档路径')
			.setDesc('备忘写入的 markdown 笔记；保存后会自动创建文件')
			.addText((t) =>
				t.setValue(plugin.settings.memoPath).onChange((v) => {
					plugin.settings.memoPath = v.trim() || 'Dashboard/备忘录.md';
					save();
				})
			);
		new Setting(c).setName('主页最多显示条数').addSlider((s) =>
			s.setLimits(3, 20, 1).setValue(plugin.settings.memoMaxVisible).setDynamicTooltip().onChange((v) => {
				plugin.settings.memoMaxVisible = v;
				save();
			})
		);
	},

	// ---------------- 待办 ----------------
	todo: (c, plugin, save) => {
		new Setting(c).setName('存档路径').addText((t) =>
			t.setValue(plugin.settings.todoPath).onChange((v) => {
				plugin.settings.todoPath = v.trim() || 'Dashboard/待办.md';
				save();
			})
		);
		new Setting(c)
			.setName('归档文件')
			.setDesc('已完成待办的归档去处，如 Dashboard/归档.md')
			.addText((t) =>
				t.setValue(plugin.settings.todoArchivePath).onChange((v) => {
					plugin.settings.todoArchivePath = v.trim();
					save();
				})
			);
		new Setting(c)
			.setName('自动归档')
			.setDesc('完成日期早于今天的已完成待办自动移入归档文件')
			.addToggle((t) =>
				t.setValue(plugin.settings.todoAutoArchive).onChange((v) => {
					plugin.settings.todoAutoArchive = v;
					save();
				})
			);
	},

	// ---------------- 日历 ----------------
	calendar: (c, plugin, save) => {
		new Setting(c)
			.setName('点击日期打开/创建日记')
			.setDesc('依据 vault 内已有的日期命名笔记（YYYY-MM-DD）推断日记目录')
			.addToggle((t) =>
				t.setValue(plugin.settings.calendarOpenDaily).onChange((v) => {
					plugin.settings.calendarOpenDaily = v;
					save();
				})
			);
	},

	// ---------------- 统计 ----------------
	stats: (c, plugin, save) => {
		new Setting(c).setName('折线图天数').addDropdown((d) =>
			d
				.addOptions({ '14': '14 天', '30': '30 天', '90': '90 天' })
				.setValue(String(plugin.settings.statChartDays))
				.onChange((v) => {
					plugin.settings.statChartDays = Number(v);
					save();
				})
		);
	},

	// ---------------- 热力图 ----------------
	heatmap: (c, plugin, save) => {
		new Setting(c).setName('周数').addSlider((s) =>
			s.setLimits(8, 52, 2).setValue(plugin.settings.heatmapWeeks).setDynamicTooltip().onChange((v) => {
				plugin.settings.heatmapWeeks = v;
				save();
			})
		);
		new Setting(c).setName('数据源').addDropdown((d) =>
			d
				.addOptions({ ctime: '创建时间', mtime: '修改时间' })
				.setValue(plugin.settings.heatmapSource)
				.onChange((v) => {
					plugin.settings.heatmapSource = v as 'ctime' | 'mtime';
					save();
				})
		);
	},

	// ---------------- 倒计时 ----------------
	countdown: (c, plugin, save, rerender) => {
		plugin.settings.countdowns.forEach((cd: any, idx: number) => {
			const s = new Setting(c).setName(cd.name || '未命名').setDesc(cd.date);
			s.addButton((b) =>
				b.setButtonText('编辑').onClick(async () => {
					const edited = await editCountdownModal(plugin.app, cd);
					if (edited) {
						plugin.settings.countdowns[idx] = edited;
						await plugin.saveSettings();
						rerender();
					}
				})
			);
			s.addExtraButton((b) =>
				b.setIcon('trash-2').setTooltip('删除').onClick(async () => {
					plugin.settings.countdowns.splice(idx, 1);
					await plugin.saveSettings();
					rerender();
				})
			);
		});
		new Setting(c).addButton((b) =>
			b
				.setButtonText('添加倒计时')
				.setCta()
				.onClick(async () => {
					const created = await editCountdownModal(plugin.app, { id: uid(), name: '', date: '' });
					if (created) {
						plugin.settings.countdowns.push(created);
						await plugin.saveSettings();
						rerender();
					}
				})
		);
	},

	// ---------------- 番茄钟 ----------------
	pomodoro: (c, plugin, save) => {
		new Setting(c).setName('专注时长（分钟）').addSlider((s) =>
			s.setLimits(5, 90, 5).setValue(plugin.settings.pomodoro.workMinutes).setDynamicTooltip().onChange((v) => {
				plugin.settings.pomodoro.workMinutes = v;
				save();
			})
		);
		new Setting(c).setName('休息时长（分钟）').addSlider((s) =>
			s.setLimits(1, 30, 1).setValue(plugin.settings.pomodoro.breakMinutes).setDynamicTooltip().onChange((v) => {
				plugin.settings.pomodoro.breakMinutes = v;
				save();
			})
		);
	},

	// ---------------- 最近编辑 ----------------
	recentNotes: (c, plugin, save) => {
		excludeSetting(c, plugin, save);
		new Setting(c).setName('显示条数').addSlider((s) =>
			s.setLimits(3, 15, 1).setValue(plugin.settings.recentCount).setDynamicTooltip().onChange((v) => {
				plugin.settings.recentCount = v;
				save();
			})
		);
	},

	// ---------------- 手气不错 ----------------
	randomNote: (c, plugin, save) => {
		excludeSetting(c, plugin, save);
	},

	// ---------------- 天气 ----------------
	weather: (c, plugin, save) => {
		const w = plugin.settings.weather;
		const citySetting = new Setting(c)
			.setName('城市')
			.setDesc('输入城市名搜索，点击结果自动定位（Open-Meteo 地理编码，免费无 Key）')
			.addText((t) => {
				t.setValue(w.city).setPlaceholder('如：上海');
				const search = debounce(async () => {
					results.empty();
					const q = t.inputEl.value.trim();
					if (q.length < 1 || q === w.city) return;
					const loading = results.createEl('div', { cls: 'nh-empty-hint', text: '搜索中…' });
					try {
						const list = await geocodeCity(q);
						loading.remove();
						for (const r of list) {
							const row = results.createEl('div', { cls: 'nh-city-row' });
							row.createEl('span', { text: r.name });
							row.createEl('span', { cls: 'nh-city-meta', text: [r.admin1, r.country].filter(Boolean).join(' · ') });
							row.addEventListener('click', () => {
								w.city = r.name;
								w.lat = r.lat;
								w.lon = r.lon;
								t.setValue(r.name);
								results.empty();
								new Notice(`已定位：${[r.name, r.admin1, r.country].filter(Boolean).join(' · ')}`);
								save();
							});
						}
						if (!list.length) results.createEl('div', { cls: 'nh-empty-hint', text: '没有匹配的城市' });
					} catch (e) {
						loading.textContent = `搜索失败：${(e as Error).message}`;
					}
				}, 500);
				t.inputEl.addEventListener('input', search);
				return t;
			});
		const results = citySetting.settingEl.createDiv({ cls: 'nh-city-results' });
		new Setting(c).setName('刷新间隔（分钟）').addSlider((s) =>
			s.setLimits(15, 240, 15).setValue(w.refreshMinutes || 60).setDynamicTooltip().onChange((v) => {
				w.refreshMinutes = v;
				save();
			})
		);
	},

	// ---------------- 外部数据 ----------------
	apicards: (c, plugin, save, rerender) => {
		const desc = c.createEl('p', {
			text: '每一张卡片 = 一个 JSON 接口 + 一条展示规则。例：URL 填 https://api.github.com/repos/obsidianmd/obsidian-releases，取值路径 stargazers_count，即显示 Star 数。默认的示例卡可直接编辑改造。',
		});
		desc.addClass('setting-item-description');

		plugin.settings.apiCards.forEach((card: ApiCardCfg, idx: number) => {
			new Setting(c)
				.setName(card.name || '未命名卡片')
				.setDesc(card.url)
				.addButton((b) =>
					b.setButtonText('编辑').onClick(() => {
						new ApiCardEditModal(plugin, card, false, rerender).open();
					})
				)
				.addExtraButton((b) =>
					b.setIcon('arrow-up').setTooltip('上移').onClick(async () => {
						if (idx > 0) {
							const list = plugin.settings.apiCards;
							[list[idx - 1], list[idx]] = [list[idx], list[idx - 1]];
							await plugin.saveSettings();
							rerender();
						}
					})
				)
				.addExtraButton((b) =>
					b.setIcon('trash-2').setTooltip('删除').onClick(async () => {
						plugin.settings.apiCards.splice(idx, 1);
						await plugin.saveSettings();
						rerender();
					})
				);
		});

		new Setting(c).addButton((b) =>
			b.setButtonText('添加卡片').setCta().onClick(() => {
				const card: ApiCardCfg = {
					id: uid(),
					name: '',
					icon: 'lucide-braces',
					url: '',
					headers: {},
					jsonPath: '',
					template: '',
					listMode: false,
					itemTemplate: '',
					listLimit: 5,
					refreshMinutes: 30,
				};
				new ApiCardEditModal(plugin, card, true, rerender).open();
			})
		);
	},
};

function excludeSetting(c: HTMLElement, plugin: any, save: () => void): void {
	new Setting(c)
		.setName('排除目录')
		.setDesc('逗号分隔；这些目录不参与该模块')
		.addText((t) =>
			t
				.setValue(plugin.settings.recentExcludeFolders.join(', '))
				.setPlaceholder('Dashboard, templates')
				.onChange((v) => {
					plugin.settings.recentExcludeFolders = v
						.split(',')
						.map((x: string) => x.trim())
						.filter(Boolean);
					save();
				})
		);
}

export function openModuleSettings(plugin: any, id: WidgetId): void {
	const builder = BUILDERS[id];
	if (!builder) {
		new Notice('该模块没有独立设置');
		return;
	}
	const title = allWidgets().find((m) => m.id === id)?.title ?? id;
	const modal = new Modal(plugin.app);
	modal.contentEl.addClass('nh-modal');

	const build = (): void => {
		modal.contentEl.empty();
		modal.contentEl.createEl('h3', { text: `${title} 设置` });
		const container = modal.contentEl.createDiv('nh-module-settings');
		const save = debounce(() => void plugin.saveSettings(), 400);
		builder(container, plugin, save, build);
	};
	build();
	modal.open();
}

/** 通用 API 卡片编辑弹窗 */
class ApiCardEditModal extends Modal {
	constructor(
		private plugin: any,
		private card: ApiCardCfg,
		private isNew: boolean,
		private onDone: () => void
	) {
		super(plugin.app);
	}

	onOpen(): void {
		const { contentEl } = this;
		contentEl.addClass('nh-modal');
		const card = this.card;

		new Setting(contentEl).setName('名称').addText((t) => t.setValue(card.name).onChange((v) => (card.name = v.trim())));
		new Setting(contentEl)
			.setName('图标 (lucide)')
			.setDesc('如 lucide-cloud-sun')
			.addText((t) => t.setValue(card.icon).onChange((v) => (card.icon = v.trim())));

		new Setting(contentEl).setName('接口 URL').addText((t) => t.setValue(card.url).onChange((v) => (card.url = v.trim())));
		new Setting(contentEl)
			.setName('请求头 (JSON)')
			.setDesc('如 {"Authorization":"Bearer xxx"}，留空则不带')
			.addTextArea((t) => {
				t.setValue(Object.keys(card.headers).length ? JSON.stringify(card.headers, null, 1) : '');
				t.onChange((v) => {
					try {
						card.headers = v.trim() ? JSON.parse(v) : {};
					} catch {
						/* 保存时校验 */
					}
				});
				return t;
			});

		new Setting(contentEl).setName('启用列表模式').addToggle((t) => t.setValue(card.listMode).onChange((v) => (card.listMode = v)));
		new Setting(contentEl)
			.setName('取值路径')
			.setDesc('点号路径；列表模式应指向数组，普通模式指向要展示的值，留空取整个响应')
			.addText((t) => t.setValue(card.jsonPath).onChange((v) => (card.jsonPath = v.trim())));
		new Setting(contentEl)
			.setName(card.listMode ? '单条模板' : '展示模板')
			.setDesc('用 {{路径}} 取值，如 {{current.temperature_2m}}°C / ⭐ {{stargazers_count}}')
			.addText((t) =>
				t.setValue(card.listMode ? card.itemTemplate : card.template).onChange((v) => {
					if (card.listMode) card.itemTemplate = v;
					else card.template = v;
				})
			);
		new Setting(contentEl).setName('列表最多条数').addSlider((s) =>
			s.setLimits(1, 20, 1).setValue(card.listLimit).setDynamicTooltip().onChange((v) => (card.listLimit = v))
		);
		new Setting(contentEl).setName('自动刷新间隔（分钟）').addSlider((s) =>
			s.setLimits(1, 240, 1).setValue(card.refreshMinutes).setDynamicTooltip().onChange((v) => (card.refreshMinutes = v))
		);

		new Setting(contentEl).addButton((b) =>
			b
				.setButtonText('保存')
				.setCta()
				.onClick(async () => {
					if (!card.name) card.name = '未命名卡片';
					if (!card.url) {
						new Notice('请填写接口 URL');
						return;
					}
					if (this.isNew) this.plugin.settings.apiCards.push(card);
					await this.plugin.saveSettings();
					this.close();
				})
		);
	}

	onClose(): void {
		this.contentEl.empty();
		this.onDone();
	}
}
