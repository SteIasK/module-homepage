/** 微信读书模块：官方 Agent 网关（API Key），展示阅读统计 + 在读书目 */
import { setIcon } from 'obsidian';
import { el } from '../lib/dom';
import { wereadCall } from '../core/api';
import type { WidgetModule } from '../core/widget-types';

function fmtDuration(seconds: number): string {
	if (!isFinite(seconds) || seconds <= 0) return '0 分钟';
	const h = Math.floor(seconds / 3600);
	const m = Math.round((seconds % 3600) / 60);
	return h > 0 ? `${h} 小时 ${m} 分钟` : `${m} 分钟`;
}

export const wereadWidget: WidgetModule = {
	id: 'weread',
	title: '微信读书',
	zone: 'grid',
	defaultSpan: 1,

	create(container, ctx) {
		const s = ctx.settings.weread;
		const head = el('div', 'nh-card-head', container);
		el('div', 'nh-card-title', head).textContent = '微信读书';
		const modeTag = el('span', 'nh-card-count', head);
		modeTag.textContent = s.mode === 'weekly' ? '本周' : '本月';
		const refresh = el('button', 'nh-icon-btn', head);
		refresh.title = '刷新';
		setIcon(refresh, 'lucide-refresh-cw');
		refresh.style.marginLeft = 'auto';

		const body = el('div', 'nh-weread', container);
		let hlTime = '';
		const hlModeLabel = s.mode === 'weekly' ? '本周' : '本月';

		function hint(msg: string): void {
			body.empty();
			el('div', 'nh-empty-hint', body).textContent = msg;
		}

		async function load(): Promise<void> {
			if (!s.apiKey) {
				hint('需要 API Key：weread.qq.com/r/weread-skills 生成后填入设置');
				return;
			}
			hint('加载中…');
			try {
				const cacheKey = `weread:${s.mode}`;
				let stat: any = ctx.plugin.apiCache.get(cacheKey, s.refreshMinutes);
				let shelf: any = ctx.plugin.apiCache.get(cacheKey + ':shelf', s.refreshMinutes);
				if (stat === undefined) {
					stat = await wereadCall(s.apiKey, '/readdata/detail', { mode: s.mode });
					ctx.plugin.apiCache.set(cacheKey, stat);
				}
				if (shelf === undefined) {
					shelf = await wereadCall(s.apiKey, '/shelf/sync');
					ctx.plugin.apiCache.set(cacheKey + ':shelf', shelf);
				}
				render(stat, shelf);
			} catch (e) {
				const stale = ctx.plugin.apiCache.getStale(`weread:${s.mode}`);
				if (stale) {
					render(stale.data, ctx.plugin.apiCache.getStale(`weread:${s.mode}:shelf`)?.data);
					hint(`已显示缓存数据（刷新失败：${(e as Error).message}）`);
					return;
				}
				hint(`获取失败：${(e as Error).message}（请检查 API Key）`);
			}
		}

		function render(stat: any, shelf: any): void {
			body.empty();

			if (stat) {
				const summary = el('div', 'nh-weread-summary', body);
				const main = el('div', 'nh-weread-main', summary);
				el('span', 'nh-weread-emoji', main).textContent = '📚';
				const time = el('span', 'nh-weread-time', main);
				hlTime = fmtDuration(stat.totalReadTime ?? 0);
				time.textContent = hlTime;
				const meta = el('div', 'nh-weread-meta', summary);
				const parts: string[] = [];
				if (stat.readDays != null) parts.push(`有效 ${stat.readDays} 天`);
				if (stat.dayAverageReadTime != null) parts.push(`日均 ${fmtDuration(stat.dayAverageReadTime)}`);
				if (stat.compare != null && stat.compare !== 0) {
					const pct = Math.round(stat.compare * 100);
					parts.push(`${pct >= 0 ? '↑' : '↓'}${Math.abs(pct)}%`);
				}
				meta.textContent = parts.join(' · ');
			}

			if (shelf?.books) {
				const books = (shelf.books as any[])
					.filter((b) => !b.secret)
					.sort((a, b) => (b.readUpdateTime ?? 0) - (a.readUpdateTime ?? 0))
					.slice(0, Math.max(1, s.bookCount));
				if (books.length) {
					const list = el('div', 'nh-weread-books', body);
					for (const b of books) {
						const row = el('div', 'nh-weread-book', list);
						if (b.cover) {
							const img = el('img', 'nh-weread-cover', row) as HTMLImageElement;
							img.src = b.cover;
							img.loading = 'lazy';
							img.alt = '';
						}
						const info = el('div', 'nh-weread-bookinfo', row);
						const title = el('div', 'nh-weread-booktitle', info);
						title.textContent = b.title ?? '';
						const author = el('div', 'nh-weread-bookauthor', info);
						author.textContent = [b.author, b.finishReading ? '读完 ✓' : ''].filter(Boolean).join(' · ');
						if (b.deepLink) {
							row.addEventListener('click', () => window.open(b.deepLink as string, '_blank'));
						}
					}
				}
			}
		}

		refresh.addEventListener('click', () => void load());
		void load();
		const unsub = ctx.store.on('settings', () => void load());
		return {
			destroy() {
				unsub();
			},
			getHighlight: () => (hlTime ? `${hlModeLabel} ${hlTime}` : ''),
		};
	},
};
