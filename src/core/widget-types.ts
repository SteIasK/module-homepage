import type { PluginSettings, WidgetId } from '../types';
import type { Store } from './store';

export interface WidgetCtx {
	plugin: any; // ModuleHomepagePlugin（避免循环类型依赖，运行时传入）
	app: any;
	settings: PluginSettings;
	store: Store;
	/** 设置变更后请求整体重建 */
	rebuild: () => void;
	mode: 'empty' | 'view';
}

export interface WidgetInstance {
	destroy?(): void;
	/** 卡片收起时标题旁展示的核心信息（highlight），wide=true 表示全宽卡片可展示更多 */
	getHighlight?: (wide: boolean) => string;
}

export interface WidgetModule {
	id: WidgetId;
	title: string;
	/** 固定区域（顶部居中流式区），只提供开关，不可拖拽/调宽 */
	fixed?: boolean;
	/** 遗留字段：现已由 fixed 区分顶部与卡片 */
	zone: 'hero' | 'grid';
	defaultSpan: number;
	create(container: HTMLElement, ctx: WidgetCtx): WidgetInstance | void;
}
