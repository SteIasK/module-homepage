/** 外部数据卡片模块：通用 JSON 接口卡片（模板取值 / 列表模式），带 TTL 缓存与手动刷新 */
import { setIcon } from 'obsidian';
import { el, getPath, renderTemplate } from '../lib/dom';
import { ApiCache, fetchJson } from '../core/api';
import type { WidgetModule } from '../core/widget-types';
import type { ApiCardCfg } from '../types';

interface CardState {
	cfg: ApiCardCfg;
	loading: boolean;
	error: string;
	updatedAt: number;
}

export const apicardsWidget: WidgetModule = {
	id: 'apicards',
	title: '外部数据',
	zone: 'grid',
	defaultSpan: 2,

	create(container, ctx) {
		const cache: ApiCache = ctx.plugin.apiCache;
		const head = el('div', 'nh-card-head', container);
		el('div', 'nh-card-title', head).textContent = '外部数据';
		const wrap = el('div', 'nh-apicards', container);
		const states = new Map<string, { state: CardState; body: HTMLElement; time: HTMLElement }>();
		const timers: ReturnType<typeof setInterval>[] = [];

		function renderSkeleton(): void {
			wrap.empty();
			states.clear();
			for (const cfg of ctx.settings.apiCards) {
				const card = el('div', 'nh-apicard', wrap);
				const head = el('div', 'nh-card-head', card);
				const icon = el('span', 'nh-apicard-icon', head);
				setIcon(icon, cfg.icon || 'lucide-braces');
				el('span', 'nh-apicard-name', head).textContent = cfg.name;
				const refresh = el('button', 'nh-icon-btn', head);
				refresh.title = '刷新';
				setIcon(refresh, 'lucide-refresh-cw');
				const body = el('div', 'nh-apicard-body', card);
				const time = el('div', 'nh-apicard-time', card);
				states.set(cfg.id, {
					state: { cfg, loading: false, error: '', updatedAt: 0 },
					body,
					time,
				});
				refresh.addEventListener('click', () => void load(cfg.id, true));
				if (cfg.refreshMinutes > 0) {
					timers.push(setInterval(() => void load(cfg.id, true), Math.max(1, cfg.refreshMinutes) * 60_000));
				}
			}
		}

		function renderBody(id: string, data: unknown): void {
			const entry = states.get(id);
			if (!entry) return;
			const { body, time } = entry;
			const cfg = entry.state.cfg;
			body.empty();

			if (cfg.listMode) {
				const arr = getPath(data, cfg.jsonPath);
				if (!Array.isArray(arr)) {
					body.textContent = '数据不是数组，请检查取值路径';
				} else {
					for (const item of arr.slice(0, Math.max(1, cfg.listLimit))) {
						const line = el('div', 'nh-apicard-line', body);
						line.textContent = renderTemplate(cfg.itemTemplate || '{{0}}', item);
					}
				}
			} else {
				const value = cfg.jsonPath ? getPath(data, cfg.jsonPath) : data;
				const text = cfg.template
					? renderTemplate(cfg.template, data)
					: value == null
						? '（空）'
						: typeof value === 'object'
							? JSON.stringify(value, null, 1)
							: String(value);
				const line = el('div', 'nh-apicard-line nh-apicard-value', body);
				line.textContent = text;
			}

			time.textContent = entry.state.updatedAt
				? `更新于 ${new Date(entry.state.updatedAt).toTimeString().slice(0, 5)}`
				: '';
		}

		async function load(id: string, force = false): Promise<void> {
			const entry = states.get(id);
			if (!entry || entry.state.loading) return;
			const { body, time } = entry;
			const cfg = entry.state.cfg;

			if (!force) {
				const cached = cache.get(`api:${id}`, Math.max(1, cfg.refreshMinutes));
				if (cached !== undefined) {
					renderBody(id, cached);
					return;
				}
			}
			entry.state.loading = true;
			body.empty();
			el('div', 'nh-empty-hint', body).textContent = '加载中…';
			try {
				const data = await fetchJson(cfg.url, cfg.headers);
				cache.set(`api:${id}`, data);
				entry.state.updatedAt = Date.now();
				entry.state.error = '';
				renderBody(id, data);
			} catch (e) {
				const stale = cache.getStale(`api:${id}`);
				if (stale) {
					renderBody(id, stale.data);
					time.textContent = `更新失败（显示 ${stale.ageMinutes} 分钟前的缓存）`;
				} else {
					entry.state.error = String(e?.message ?? e);
					body.empty();
					el('div', 'nh-empty-hint', body).textContent = `请求失败：${entry.state.error}`;
				}
			} finally {
				entry.state.loading = false;
			}
		}

		renderSkeleton();
		for (const id of states.keys()) void load(id);

		const unsub = ctx.store.on('settings', () => {
			renderSkeleton();
			for (const id of states.keys()) void load(id);
		});
		return {
			destroy() {
				unsub();
				timers.forEach(clearInterval);
			},
			getHighlight: () => `${states.size} 张数据卡`,
		};
	},
};
