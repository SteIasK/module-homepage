/** 外部 API：requestUrl 请求 + 本地 TTL 缓存 + 天气预设 */
import { requestUrl } from 'obsidian';

export interface CacheEntry {
	at: number;
	data: unknown;
}

/** WMO 天气码 → [图标, 描述] */
const WEATHER_CODES: Record<number, [string, string]> = {
	0: ['☀️', '晴'],
	1: ['🌤️', '大致晴朗'],
	2: ['⛅', '多云'],
	3: ['☁️', '阴'],
	45: ['🌫️', '雾'],
	48: ['🌫️', '雾凇'],
	51: ['🌦️', '小毛雨'],
	53: ['🌦️', '毛雨'],
	55: ['🌧️', '大毛雨'],
	61: ['🌦️', '小雨'],
	63: ['🌧️', '中雨'],
	65: ['🌧️', '大雨'],
	71: ['🌨️', '小雪'],
	73: ['🌨️', '中雪'],
	75: ['❄️', '大雪'],
	80: ['🌦️', '阵雨'],
	81: ['🌧️', '阵雨'],
	82: ['⛈️', '强阵雨'],
	95: ['⛈️', '雷雨'],
	96: ['⛈️', '雷雨伴冰雹'],
	99: ['⛈️', '强雷雨伴冰雹'],
};

export function weatherInfo(code: number): [string, string] {
	return WEATHER_CODES[code] ?? ['🌡️', '未知'];
}

/** 城市名 → 坐标（Open-Meteo Geocoding，免费无 Key） */
export interface GeoResult {
	name: string;
	country: string;
	admin1: string;
	lat: number;
	lon: number;
}

export async function geocodeCity(query: string): Promise<GeoResult[]> {
	const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=zh&format=json`;
	const data = (await fetchJson(url)) as any;
	const results = data?.results ?? [];
	return results.map((r: any) => ({
		name: r.name,
		country: r.country ?? '',
		admin1: r.admin1 ?? '',
		lat: r.latitude,
		lon: r.longitude,
	}));
}

export function buildWeatherUrl(lat: number, lon: number): string {
	return (
		`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
		`&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m` +
		`&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=3`
	);
}

export class ApiCache {
	private entries = new Map<string, CacheEntry>();
	private saveTimer: number | null = null;
	private dirty = false;

	constructor(
		private app: any,
		private pluginId: string
	) {}

	async load(): Promise<void> {
		try {
			const raw = await this.app.vault.adapter.read(this.filepath());
			const obj = JSON.parse(raw);
			for (const [k, v] of Object.entries(obj)) this.entries.set(k, v as CacheEntry);
		} catch {
			// 无缓存文件
		}
	}

	async save(): Promise<void> {
		this.dirty = false;
		if (this.saveTimer !== null) {
			window.clearTimeout(this.saveTimer);
			this.saveTimer = null;
		}
		try {
			const obj: Record<string, CacheEntry> = {};
			this.entries.forEach((v, k) => (obj[k] = v));
			await this.app.vault.adapter.write(this.filepath(), JSON.stringify(obj));
		} catch (e) {
			console.warn('[module-homepage] cache save failed:', e);
		}
	}

	async flush(): Promise<void> {
		if (this.dirty) await this.save();
	}

	get(key: string, maxAgeMinutes: number): unknown | undefined {
		const e = this.entries.get(key);
		if (!e) return undefined;
		if (Date.now() - e.at > maxAgeMinutes * 60_000) return undefined;
		return e.data;
	}

	/** 过期也返回（作为请求失败时的兜底） */
	getStale(key: string): { data: unknown; ageMinutes: number } | undefined {
		const e = this.entries.get(key);
		if (!e) return undefined;
		return { data: e.data, ageMinutes: Math.round((Date.now() - e.at) / 60_000) };
	}

	set(key: string, data: unknown): void {
		this.entries.set(key, { at: Date.now(), data });
		this.dirty = true;
		if (this.saveTimer !== null) window.clearTimeout(this.saveTimer);
		this.saveTimer = window.setTimeout(() => {
			this.saveTimer = null;
			void this.save();
		}, 300);
	}

	private filepath(): string {
		return `${this.app.vault.configDir}/plugins/${this.pluginId}/cache.json`;
	}
}

/** 拉取 JSON；返回解析后的数据，失败抛错 */
export async function fetchJson(url: string, headers: Record<string, string> = {}): Promise<unknown> {
	const res = await requestUrl({ url, headers, throw: false });
	if (res.status >= 400) throw new Error(`HTTP ${res.status}`);
	return res.json;
}

/** POST JSON 拉取（微信读书 Agent 网关等） */
export async function postJson(
	url: string,
	body: unknown,
	headers: Record<string, string> = {}
): Promise<unknown> {
	const res = await requestUrl({
		url,
		method: 'POST',
		body: JSON.stringify(body),
		headers: { 'Content-Type': 'application/json', ...headers },
		throw: false,
	});
	if (res.status >= 400) throw new Error(`HTTP ${res.status}`);
	return res.json;
}

/** 微信读书官方 Agent 网关调用 */
export const WEREAD_GATEWAY = 'https://i.weread.qq.com/api/agent/gateway';
const WEREAD_SKILL_VERSION = '1.0.4';

export async function wereadCall(apiKey: string, apiName: string, params: Record<string, unknown> = {}): Promise<any> {
	const res = (await postJson(
		WEREAD_GATEWAY,
		{ api_name: apiName, ...params, skill_version: WEREAD_SKILL_VERSION },
		{ Authorization: `Bearer ${apiKey}` }
	)) as any;
	if (res && typeof res.errcode === 'number' && res.errcode !== 0) {
		throw new Error(res.errmsg || `errcode ${res.errcode}`);
	}
	return res;
}
