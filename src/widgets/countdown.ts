/** 倒计时 / 纪念日模块：显示目标日期的剩余（或已过）天数 */
import { setIcon } from 'obsidian';
import { el, uid } from '../lib/dom';
import { editCountdownModal } from '../lib/countdown-modal';
import { todayKey } from '../lib/dates';
import type { WidgetModule } from '../core/widget-types';

function daysTo(dateStr: string): number {
	const target = new Date(dateStr + 'T00:00:00');
	if (isNaN(target.getTime())) return NaN;
	const today = new Date(todayKey() + 'T00:00:00');
	return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export const countdownWidget: WidgetModule = {
	id: 'countdown',
	title: '倒计时',
	zone: 'grid',
	defaultSpan: 1,

	create(container, ctx) {
		const head = el('div', 'nh-card-head', container);
		el('div', 'nh-card-title', head).textContent = '倒计时';
		const addBtn = el('button', 'nh-icon-btn', head);
		setIcon(addBtn, 'lucide-plus');
		addBtn.title = '添加倒计时';
		addBtn.addEventListener('click', async () => {
			const created = await editCountdownModal(ctx.app, { id: uid(), name: '', date: '' });
			if (created) {
				ctx.settings.countdowns.push(created);
				await ctx.plugin.saveSettings();
			}
		});
		const body = el('div', 'nh-countdown', container);

		let hlNearest = '';

		function render(): void {
			body.empty();
			hlNearest = '';
			const items = [...ctx.settings.countdowns].filter((c) => c.name && c.date);
			if (!items.length) {
				el('div', 'nh-empty-hint', body).textContent = '在设置中添加倒计时或纪念日';
				return;
			}
			items.sort((a, b) => daysTo(a.date) - daysTo(b.date));
			for (const item of items) {
				const diff = daysTo(item.date);
				if (isNaN(diff)) continue;
				if (!hlNearest) {
					hlNearest =
						diff > 0
							? `${item.name} ${diff} 天后`
							: diff === 0
								? `${item.name} 今天`
								: `${item.name} 已过 ${-diff} 天`;
					}
				const row = el('div', 'nh-countdown-row', body);
				const name = el('div', 'nh-countdown-name', row);
				name.textContent = item.name;
				const num = el('div', 'nh-countdown-num' + (diff === 0 ? ' is-today' : ''), row);
				if (diff > 0) {
					num.innerHTML = `<b>${diff}</b> 天后`;
				} else if (diff === 0) {
					num.textContent = '就是今天';
				} else {
					num.innerHTML = `已过 <b>${-diff}</b> 天`;
				}
				const date = el('div', 'nh-countdown-date', row);
				date.textContent = item.date;
				const del = el('button', 'nh-icon-btn nh-item-del', row);
				del.textContent = '×';
				del.title = '删除';
				del.addEventListener('click', async (e) => {
					e.stopPropagation();
					ctx.settings.countdowns = ctx.settings.countdowns.filter((c) => c.id !== item.id);
					await ctx.plugin.saveSettings();
				});
			}
		}

		render();
		const unsub = ctx.store.on('settings', render);
		return {
			destroy() {
				unsub();
			},
			getHighlight: () => hlNearest,
		};
	},
};
