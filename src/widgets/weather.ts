/** 天气模块：Open-Meteo 免费接口（城市搜索定位），展示当前天气与未来三天 */
import { Notice, setIcon } from 'obsidian';
import { el } from '../lib/dom';
import { buildWeatherUrl, fetchJson, weatherInfo } from '../core/api';
import type { WidgetModule } from '../core/widget-types';

export const weatherWidget: WidgetModule = {
	id: 'weather',
	title: '天气',
	zone: 'grid',
	defaultSpan: 1,

	create(container, ctx) {
		const w = ctx.settings.weather;
		const head = el('div', 'nh-card-head', container);
		el('div', 'nh-card-title', head).textContent = w.city || '天气';
		const refresh = el('button', 'nh-icon-btn', head);
		refresh.title = '刷新';
		setIcon(refresh, 'lucide-refresh-cw');
		refresh.style.marginLeft = 'auto';

		const body = el('div', 'nh-weather', container);
		let hl = '';

		function hint(msg: string): void {
			body.empty();
			el('div', 'nh-empty-hint', body).textContent = msg;
		}

		function render(data: any): void {
			body.empty();
			if (!data?.current) {
				el('div', 'nh-empty-hint', body).textContent = '暂无数据';
				return;
			}
			const code = Number(data.current.weather_code ?? -1);
			const [emoji, desc] = weatherInfo(code);
			const main = el('div', 'nh-weather-main', body);
			el('span', 'nh-weather-emoji', main).textContent = emoji;
			const temp = el('span', 'nh-weather-temp', main);
			temp.textContent = `${Math.round(data.current.temperature_2m)}°`;
			const sub = el('div', 'nh-weather-desc', body);
			sub.textContent = `${desc} · 风速 ${Math.round(data.current.wind_speed_10m)} km/h · 湿度 ${data.current.relative_humidity_2m}%`;
			hl = `${w.city} ${Math.round(data.current.temperature_2m)}° ${desc}`;
			if (Array.isArray(data.daily?.time)) {
				const daily = el('div', 'nh-weather-daily', body);
				(data.daily.time as string[]).forEach((day: string, i: number) => {
					if (i >= 3) return;
					const [e2] = weatherInfo(Number(data.daily.weather_code?.[i] ?? -1));
					const row = el('div', 'nh-weather-day', daily);
					const dt = new Date(day + 'T00:00:00');
					const wd = '日一二三四五六'[dt.getDay()];
					el('span', '', row).textContent = i === 0 ? '今天' : `周${wd}`;
					el('span', '', row).textContent = e2;
					el('span', '', row).textContent = `${Math.round(data.daily.temperature_2m_min?.[i])}~${Math.round(
						data.daily.temperature_2m_max?.[i]
					)}°`;
				});
			}
		}

		async function load(force = false): Promise<void> {
			const titleEl = head.querySelector('.nh-card-title');
			if (titleEl) titleEl.textContent = w.city || '天气';
			const cacheKey = 'weather:current';
			if (!force) {
				const cached = ctx.plugin.apiCache.get(cacheKey, w.refreshMinutes || 60);
				if (cached !== undefined) {
					render(cached);
					return;
				}
			}
			hint('加载中…');
			try {
				const data = await fetchJson(buildWeatherUrl(w.lat, w.lon));
				ctx.plugin.apiCache.set(cacheKey, data);
				render(data);
			} catch (e) {
				const stale = ctx.plugin.apiCache.getStale(cacheKey);
				if (stale) {
					render(stale.data);
					hint(`已显示缓存（刷新失败：${(e as Error).message}）`);
					return;
				}
				hint(`天气获取失败：${(e as Error).message}`);
			}
		}

		refresh.addEventListener('click', () => void load(true));
		void load();
		const unsub = ctx.store.on('settings', () => void load());
		return {
			destroy() {
				unsub();
			},
			getHighlight: (wide) => (hl ? (wide ? hl : hl.slice(0, 16)) : ''),
		};
	},
};
