export type WidgetId =
	| 'motto'
	| 'clock'
	| 'search'
	| 'shortcuts'
	| 'stats'
	| 'heatmap'
	| 'memo'
	| 'todo'
	| 'apicards'
	| 'calendar'
	| 'yearProgress'
	| 'countdown'
	| 'hitokoto'
	| 'pomodoro'
	| 'recentNotes'
	| 'randomNote'
	| 'onThisDay'
	| 'weread'
	| 'weather';

export type WidgetZone = 'hero' | 'grid';

export interface LayoutItem {
	id: WidgetId;
	enabled: boolean;
	/** 1 = 半宽，3 = 全宽 */
	span: number;
	/** 覆盖模块默认区域：顶部(hero) / 卡片(grid) */
	zone?: WidgetZone;
}

export interface ShortcutItem {
	id: string;
	icon: string;
	name: string;
	kind: 'command' | 'file' | 'url';
	commandId?: string;
	path?: string;
	url?: string;
}

export interface EngineItem {
	name: string;
	/** %s 为搜索词占位符 */
	url: string;
}

export interface ApiCardCfg {
	id: string;
	name: string;
	icon: string;
	url: string;
	headers: Record<string, string>;
	/** 取值路径，如 current.temperature_2m；留空取整个响应 */
	jsonPath: string;
	/** 模板，{{路径}} 会被替换 */
	template: string;
	/** 列表模式：jsonPath 指向数组时，逐条渲染 itemTemplate */
	listMode: boolean;
	itemTemplate: string;
	listLimit: number;
	refreshMinutes: number;
}

export interface WeatherCfg {
	city: string;
	lat: number;
	lon: number;
	refreshMinutes: number;
}

export interface WeReadCfg {
	apiKey: string; // wrk- 开头，见 weread.qq.com/r/weread-skills
	mode: 'weekly' | 'monthly';
	bookCount: number;
	refreshMinutes: number;
}

export interface CountdownItem {
	id: string;
	name: string;
	/** YYYY-MM-DD */
	date: string;
}

export interface PomodoroCfg {
	workMinutes: number;
	breakMinutes: number;
	/** dateKey -> 完成个数 */
	log: Record<string, number>;
}

export interface PluginSettings {
	layout: LayoutItem[];

	// 外观
	takeoverNewTab: boolean; // 接管原生新标签页（empty state）
	accentColor: string; // 留空跟随主题
	surfaceOpacity: number; // 卡片底色不透明度 %
	glassEnabled: boolean;
	radiusScale: number;
	fontScale: number;
	bgImage: string; // vault 路径或 http(s) URL
	bgDim: number; // 0-100
	bgBlur: number; // 0-30 px
	hideNativeActions: boolean;

	// 格言
	mottoText: string;

	// 时钟
	clock24h: boolean;
	clockSeconds: boolean;
	greetingEnabled: boolean;
	lunarEnabled: boolean;

	// 搜索
	searchEngines: EngineItem[];

	// 快捷操作
	shortcuts: ShortcutItem[];

	// 备忘录
	memoPath: string;
	memoMaxVisible: number;

	// 待办
	todoPath: string;
	todoArchivePath: string;
	todoAutoArchive: boolean;

	// 统计
	statChartDays: number; // 折线图天数

	// 热力图
	heatmapWeeks: number;
	heatmapSource: 'ctime' | 'mtime';

	// 日历
	calendarOpenDaily: boolean; // 点击日期打开对应笔记

	// 倒计时 / 纪念日
	countdowns: CountdownItem[];

	// 番茄钟
	pomodoro: PomodoroCfg;

	// 最近编辑
	recentCount: number;
	recentExcludeFolders: string[];

	// 外部数据
	apiCards: ApiCardCfg[];
	weather: WeatherCfg;
	weread: WeReadCfg;

	// 备份
	backupCount: number;
}

export const DEFAULT_SETTINGS: PluginSettings = {
	layout: [
		{ id: 'motto', enabled: true, span: 1 },
		{ id: 'clock', enabled: true, span: 1 },
		{ id: 'search', enabled: true, span: 1 },
		{ id: 'shortcuts', enabled: true, span: 1 },
		{ id: 'stats', enabled: true, span: 3 },
		{ id: 'memo', enabled: true, span: 1 },
		{ id: 'todo', enabled: true, span: 1 },
		{ id: 'calendar', enabled: true, span: 1 },
		{ id: 'heatmap', enabled: true, span: 3 },
		{ id: 'apicards', enabled: false, span: 3 },
		{ id: 'yearProgress', enabled: false, span: 1 },
		{ id: 'countdown', enabled: false, span: 1 },
		{ id: 'hitokoto', enabled: false, span: 3 },
		{ id: 'pomodoro', enabled: false, span: 1 },
		{ id: 'recentNotes', enabled: false, span: 1 },
		{ id: 'randomNote', enabled: false, span: 1 },
		{ id: 'onThisDay', enabled: false, span: 1 },
		{ id: 'weread', enabled: false, span: 1 },
		{ id: 'weather', enabled: true, span: 1 },
	],

	takeoverNewTab: true,
	accentColor: '',
	surfaceOpacity: 55,
	glassEnabled: false,
	radiusScale: 1,
	fontScale: 1,
	bgImage: '',
	bgDim: 30,
	bgBlur: 0,
	hideNativeActions: true,

	mottoText: '',

	clock24h: true,
	clockSeconds: false,
	greetingEnabled: true,
	lunarEnabled: true,

	searchEngines: [
		{ name: '百度', url: 'https://www.baidu.com/s?wd=%s' },
		{ name: '必应', url: 'https://www.bing.com/search?q=%s' },
		{ name: 'Google', url: 'https://www.google.com/search?q=%s' },
	],

	shortcuts: [],

	memoPath: 'Dashboard/备忘录.md',
	memoMaxVisible: 8,

	todoPath: 'Dashboard/待办.md',
	todoArchivePath: 'Dashboard/归档.md',
	todoAutoArchive: true,

	statChartDays: 30,

	heatmapWeeks: 18,
	heatmapSource: 'ctime',

	calendarOpenDaily: true,

	countdowns: [],

	pomodoro: {
		workMinutes: 25,
		breakMinutes: 5,
		log: {},
	},

	recentCount: 6,
	recentExcludeFolders: ['Dashboard'],

	apiCards: [
		{
			id: 'example-github-stars',
			name: '示例 · Obsidian Stars',
			icon: 'lucide-github',
			url: 'https://api.github.com/repos/obsidianmd/obsidian-releases',
			headers: {},
			jsonPath: 'stargazers_count',
			template: '⭐ {{stargazers_count}}',
			listMode: false,
			itemTemplate: '',
			listLimit: 5,
			refreshMinutes: 60,
		},
	],
	weather: {
		city: '上海',
		lat: 31.23,
		lon: 121.47,
		refreshMinutes: 60,
	},
	weread: {
		apiKey: '',
		mode: 'weekly',
		bookCount: 3,
		refreshMinutes: 60,
	},

	backupCount: 5,
};
