/** 自定义格言模块：在顶部展示一句自己设置的格言/标语 */
import { el } from '../lib/dom';
import type { WidgetModule, WidgetInstance } from '../core/widget-types';

export const mottoWidget: WidgetModule = {
	id: 'motto',
	title: '自定义格言',
	zone: 'hero',
	fixed: true,
	defaultSpan: 1,

	create(container, ctx): WidgetInstance {
		const wrap = el('div', 'nh-motto', container);

		const render = (): void => {
			const text = (ctx.settings.mottoText || '').trim();
			wrap.textContent = text;
			container.style.display = text ? '' : 'none';
		};

		render();
		const unsub = ctx.store.on('settings', render);
		return {
			destroy() {
				unsub();
			},
		};
	},
};
