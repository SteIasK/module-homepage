/** 轻量 DOM / 通用工具 */

export function el<K extends keyof HTMLElementTagNameMap>(
	tag: K,
	cls?: string,
	parent?: HTMLElement
): HTMLElementTagNameMap[K] {
	const node = document.createElement(tag);
	if (cls) node.className = cls;
	if (parent) parent.appendChild(node);
	return node;
}

export function debounce<T extends (...args: any[]) => void>(fn: T, ms: number): T {
	let timer: ReturnType<typeof setTimeout> | null = null;
	return function (this: unknown, ...args: any[]) {
		if (timer) clearTimeout(timer);
		timer = setTimeout(() => fn.apply(this, args), ms);
	} as T;
}

export function uid(): string {
	return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function formatSize(bytes: number): string {
	if (!isFinite(bytes) || bytes < 0) return '—';
	if (bytes < 1024) return bytes + ' B';
	if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
	if (bytes < 1024 * 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + ' MB';
	return (bytes / 1024 / 1024 / 1024).toFixed(2) + ' GB';
}

/** 从对象按点路径取值，支持数字索引：a.b.0.c */
export function getPath(obj: unknown, path: string): unknown {
	if (!path) return obj;
	let cur: any = obj;
	for (const seg of path.split('.')) {
		if (cur == null) return undefined;
		cur = cur[seg];
	}
	return cur;
}

/** 把 {{路径}} 占位符替换为数据取值结果 */
export function renderTemplate(tpl: string, data: unknown): string {
	return tpl.replace(/\{\{\s*([\w.\-]+)\s*\}\}/g, (_m, p) => {
		const v = getPath(data, p);
		if (v == null) return '';
		return typeof v === 'object' ? JSON.stringify(v) : String(v);
	});
}
