/** 备用宿主：注册为标准视图，可固定到侧栏或与其它面板并排 */
import { ItemView } from 'obsidian';
import { DashboardRoot } from './renderer';

export const VIEW_TYPE_MODULE_HOMEPAGE = 'module-homepage-view';

export class HomepageView extends ItemView {
	private root: DashboardRoot | null = null;
	private plugin: any;

	constructor(leaf: any, plugin: any) {
		super(leaf);
		this.plugin = plugin;
	}

	getViewType(): string {
		return VIEW_TYPE_MODULE_HOMEPAGE;
	}

	getDisplayText(): string {
		return '主页';
	}

	getIcon(): string {
		return 'lucide-house';
	}

	async onOpen(): Promise<void> {
		this.contentEl.addClass('nh-view-host');
		this.root = DashboardRoot.mount(this.contentEl, this.plugin, 'view');
	}

	async onClose(): Promise<void> {
		this.root?.destroy();
		this.root = null;
	}
}
