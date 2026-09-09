/** 极简发布订阅：设置/数据变更时定向通知挂载中的组件 */
export class Store {
	private listeners = new Map<string, Set<(payload?: unknown) => void>>();

	on(event: string, cb: (payload?: unknown) => void): () => void {
		if (!this.listeners.has(event)) this.listeners.set(event, new Set());
		this.listeners.get(event)!.add(cb);
		return () => this.listeners.get(event)?.delete(cb);
	}

	emit(event: string, payload?: unknown): void {
		this.listeners.get(event)?.forEach((cb) => {
			try {
				cb(payload);
			} catch (e) {
				console.error('[module-homepage] listener error:', e);
			}
		});
	}
}
