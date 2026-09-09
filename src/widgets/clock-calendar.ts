/** 时钟模块：大时钟 + 日期 + 农历 + 问候（月历已独立成 calendar 模块） */
import { el } from '../lib/dom';
import { greeting, lunarText, ganzhiYear } from '../lib/dates';
import type { WidgetModule, WidgetInstance } from '../core/widget-types';

export const clockWidget: WidgetModule = {
	id: 'clock',
	title: '时钟',
	zone: 'hero',
	fixed: true,
	defaultSpan: 1,

	create(container, ctx): WidgetInstance {
		const s = ctx.settings;
		const timeEl = el('div', 'nh-clock-time', container);
		const metaEl = el('div', 'nh-clock-meta', container);
		if (s.greetingEnabled) {
			el('span', 'nh-clock-greeting', metaEl);
		}
		const dateEl = el('span', 'nh-clock-date', metaEl);
		const lunarEl = el('span', 'nh-clock-lunar', metaEl);

		function render(): void {
			const now = new Date();
			const hh = s.clock24h
				? String(now.getHours()).padStart(2, '0')
				: String(now.getHours() % 12 || 12).padStart(2, '0');
			const mm = String(now.getMinutes()).padStart(2, '0');
			const ss = String(now.getSeconds()).padStart(2, '0');
			timeEl.textContent = s.clockSeconds ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;
			const weeks = ['日', '一', '二', '三', '四', '五', '六'];
			dateEl.textContent = `${now.getMonth() + 1}月${now.getDate()}日 星期${weeks[now.getDay()]}`;
			lunarEl.textContent = '';
			if (s.lunarEnabled) {
				const lunar = lunarText(now);
				if (lunar) lunarEl.textContent = ganzhiYear(now) + ' ' + lunar;
			}
			const g = metaEl.querySelector('.nh-clock-greeting');
			if (g) g.textContent = greeting(now.getHours());
		}

		render();
		const timer = window.setInterval(render, s.clockSeconds ? 1000 : 15000);
		return {
			destroy() {
				window.clearInterval(timer);
			},
		};
	},
};
