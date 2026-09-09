/** 一言模块：随机句子卡片（hitokoto.cn 免费接口），可手动换一句 */
import { setIcon } from 'obsidian';
import { el } from '../lib/dom';
import { fetchJson } from '../core/api';
import type { WidgetModule } from '../core/widget-types';

const URL_BASE = 'https://v1.hitokoto.cn/?c=i&c=k&c=d&max_length=40';

export const hitokotoWidget: WidgetModule = {
	id: 'hitokoto',
	title: '一言',
	zone: 'grid',
	defaultSpan: 2,

	create(container, ctx) {
		const head = el('div', 'nh-card-head', container);
		el('div', 'nh-card-title', head).textContent = '一言';
		const refresh = el('button', 'nh-icon-btn', head);
		refresh.title = '换一句';
		setIcon(refresh, 'lucide-refresh-cw');
		refresh.style.marginLeft = 'auto';

		const body = el('div', 'nh-hitokoto', container);
		const text = el('div', 'nh-hitokoto-text', body);
		const from = el('div', 'nh-hitokoto-from', body);

		let lastQuote = '';

		async function load(force = false): Promise<void> {
			text.textContent = '「 … 」';
			from.textContent = '';
			try {
				const cached = force ? undefined : ctx.plugin.apiCache.get('hitokoto', 30);
				const data = (cached !== undefined ? cached : await fetchJson(URL_BASE)) as any;
				if (cached === undefined) ctx.plugin.apiCache.set('hitokoto', data);
				lastQuote = String(data.hitokoto ?? '');
				text.textContent = `「${lastQuote}」`;
				from.textContent = data.from_who ? `—— ${data.from_who}《${data.from ?? ''}》` : data.from ? `—— ${data.from}` : '';
			} catch {
				text.textContent = '「暂时拿不到句子，点右上角重试」';
			}
		}

		refresh.addEventListener('click', () => void load(true));
		void load();
		const unsub = ctx.store.on('settings', () => void load());
		return {
			destroy() {
				unsub();
			},
			getHighlight: (wide) => {
				if (!lastQuote) return '';
				const cap = wide ? 40 : 18;
				return lastQuote.length > cap ? lastQuote.slice(0, cap) + '…' : lastQuote;
			},
		};
	},
};
