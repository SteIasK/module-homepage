/** 日期 / 农历 / 问候语工具（农历走 Chromium 内置 Intl 中国历，无需数据表） */

export const moment: any = (window as any).moment;

export function todayKey(d: Date = new Date()): string {
	const y = d.getFullYear();
	const m = String(d.getMonth() + 1).padStart(2, '0');
	const day = String(d.getDate()).padStart(2, '0');
	return `${y}-${m}-${day}`;
}

export function dateKeyOf(ts: number): string {
	return todayKey(new Date(ts));
}

/** 农历月日，如「七月十七」；不可用时返回空串 */
export function lunarText(d: Date = new Date()): string {
	try {
		const fmt = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
			month: 'long',
			day: 'numeric',
		});
		return fmt.format(d);
	} catch {
		return '';
	}
}

/** 干支年，如「丙午年」；不可用时返回空串 */
export function ganzhiYear(d: Date = new Date()): string {
	try {
		const fmt = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { year: 'numeric' });
		const s = fmt.format(d);
		const han = s.replace(/[^一-鿿年]/g, '');
		return han || '';
	} catch {
		return '';
	}
}

export function greeting(hour: number): string {
	if (hour < 5) return '夜深了';
	if (hour < 9) return '早上好';
	if (hour < 12) return '上午好';
	if (hour < 14) return '中午好';
	if (hour < 18) return '下午好';
	if (hour < 23) return '晚上好';
	return '夜深了';
}

/** 周一为一周起点 */
export function startOfWeek(d: Date): Date {
	const nd = new Date(d.getFullYear(), d.getMonth(), d.getDate());
	const day = (nd.getDay() + 6) % 7;
	nd.setDate(nd.getDate() - day);
	return nd;
}

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];

/** 生成某月迷你日历的单元格数据（含前后补位），7 个一行 */
export function monthGrid(year: number, month: number): Array<{ date: Date; inMonth: boolean }> {
	const first = new Date(year, month, 1);
	const start = startOfWeek(first);
	const cells: Array<{ date: Date; inMonth: boolean }> = [];
	// 该月起始行 + 覆盖到月末所需行数，固定渲染 6 行保证高度稳定
	const total = 42;
	const cur = new Date(start);
	for (let i = 0; i < total; i++) {
		cells.push({ date: new Date(cur), inMonth: cur.getMonth() === month });
		cur.setDate(cur.getDate() + 1);
	}
	return cells;
}

export { WEEKDAYS };
