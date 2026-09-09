/** Markdown 笔记数据层：备忘录 / 待办，写前自动备份 */
import { TFile, normalizePath } from 'obsidian';
import type { PluginSettings } from '../types';
import { todayKey } from '../lib/dates';

export interface MemoItem {
	raw: string; // 整行内容（不含 "- " 前缀）
	ts: string; // "YYYY-MM-DD HH:mm"，可能为空
	text: string;
}

export interface TodoItem {
	raw: string;
	done: boolean;
	text: string;
	due: string; // YYYY-MM-DD 或空
	doneDate: string; // YYYY-MM-DD 或空
}

const MEMO_TS_RE = /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2})\s+(.*)$/;
const TODO_RE = /^- \[( |x|X)\] (.*)$/;
const DUE_RE = /📅\s*(\d{4}-\d{2}-\d{2})/;
const DONE_RE = /✅\s*(\d{4}-\d{2}-\d{2})/;

export class NoteStore {
	constructor(
		private app: any,
		private settings: () => PluginSettings
	) {}

	// ---------- 基础 ----------

	private stripFrontmatter(content: string): { fm: string; body: string } {
		if (content.startsWith('---\n')) {
			const end = content.indexOf('\n---\n', 4);
			if (end !== -1) {
				return { fm: content.slice(0, end + 5), body: content.slice(end + 5) };
			}
		}
		return { fm: '', body: content };
	}

	async ensureFile(path: string, heading: string): Promise<TFile | null> {
		const norm = normalizePath(path);
		const existing = this.app.vault.getAbstractFileByPath(norm);
		if (existing instanceof TFile) return existing;
		if (existing) return null; // 同名文件夹等异常情况
		const folder = norm.includes('/') ? norm.slice(0, norm.lastIndexOf('/')) : '';
		if (folder) {
			try {
				await this.app.vault.createFolder(folder);
			} catch {
				// 已存在
			}
		}
		try {
			return await this.app.vault.create(norm, `# ${heading}\n\n`);
		} catch (e) {
			console.error('[module-homepage] create file failed:', norm, e);
			return null;
		}
	}

	/**
	 * 读取笔记内容。create=false 时文件不存在不创建（用于展示类读取，
	 * 避免在设置里输入路径的每个字符都触发建文件/建文件夹）。
	 */
	private async read(path: string, heading: string, create = false): Promise<{ file: TFile | null; content: string }> {
		const norm = normalizePath(path);
		let existing = this.app.vault.getAbstractFileByPath(norm);
		if (!(existing instanceof TFile)) {
			if (!create) return { file: null, content: '' };
			const file = await this.ensureFile(path, heading);
			if (!file) return { file: null, content: '' };
			existing = file;
		}
		const content = await this.app.vault.read(existing);
		return { file: existing, content };
	}

	/** 写入前备份，保留最近 backupCount 份 */
	private async backup(file: TFile): Promise<void> {
		const count = this.settings().backupCount;
		if (!count) return;
		try {
			const dir = (file.path.includes('/') ? file.path.slice(0, file.path.lastIndexOf('/')) : '') + '/.backup';
			await this.app.vault.adapter.mkdir(normalizePath(dir));
			const stamp = todayKey() + '-' + new Date().toTimeString().slice(0, 8).replace(/:/g, '');
			const content = await this.app.vault.read(file);
			await this.app.vault.adapter.write(normalizePath(`${dir}/${file.basename}-${stamp}.md`), content);
			// 清理旧备份
			const listing = await this.app.vault.adapter.list(normalizePath(dir));
			const files = listing.files.filter((f: string) => f.startsWith(normalizePath(`${dir}/${file.basename}-`))).sort();
			while (files.length > count) {
				await this.app.vault.adapter.remove(files.shift());
			}
		} catch (e) {
			console.warn('[module-homepage] backup failed:', e);
		}
	}

	private async write(file: TFile, newContent: string): Promise<void> {
		await this.backup(file);
		await this.app.vault.process(file, () => newContent);
	}

	// ---------- 备忘录 ----------

	/** 在正文第一个空行之后插入一行（新条目置顶）；找不到空行则插在首行后 */
	private static insertTop(body: string, line: string): string {
		const lines = body.split('\n');
		for (let i = 0; i < lines.length; i++) {
			if (lines[i].trim() === '') {
				lines.splice(i + 1, 0, line);
				return lines.join('\n');
			}
		}
		lines.splice(1, 0, line);
		return lines.join('\n');
	}

	parseMemos(content: string): MemoItem[] {
		const { body } = this.stripFrontmatter(content);
		const items: MemoItem[] = [];
		for (const line of body.split('\n')) {
			const m = line.match(/^- (.+)$/);
			if (!m) continue;
			const raw = m[1];
			if (TODO_RE.test(line)) continue; // 待办行不算备忘
			const ts = raw.match(MEMO_TS_RE);
			if (ts) items.push({ raw, ts: ts[1], text: ts[2] });
			else items.push({ raw, ts: '', text: raw });
		}
		return items;
	}

	async readMemos(): Promise<MemoItem[]> {
		const s = this.settings();
		const { content } = await this.read(s.memoPath, '备忘录');
		return this.parseMemos(content);
	}

	async addMemo(text: string): Promise<void> {
		const s = this.settings();
		const { file, content } = await this.read(s.memoPath, '备忘录', true);
		if (!file) return;
		const ts = new Date();
		const stamp = `${ts.getFullYear()}-${String(ts.getMonth() + 1).padStart(2, '0')}-${String(
			ts.getDate()
		).padStart(2, '0')} ${String(ts.getHours()).padStart(2, '0')}:${String(ts.getMinutes()).padStart(2, '0')}`;
		const { fm, body } = this.stripFrontmatter(content);
		const newContent = fm + NoteStore.insertTop(body, `- ${stamp} ${text}`);
		await this.write(file, newContent);
	}

	async removeMemo(raw: string): Promise<void> {
		const s = this.settings();
		const { file, content } = await this.read(s.memoPath, '备忘录');
		if (!file) return;
		const lines = content.split('\n');
		const idx = lines.indexOf(`- ${raw}`);
		if (idx !== -1) lines.splice(idx, 1);
		await this.write(file, lines.join('\n'));
	}

	// ---------- 待办 ----------

	parseTodos(content: string): TodoItem[] {
		const { body } = this.stripFrontmatter(content);
		const items: TodoItem[] = [];
		for (const line of body.split('\n')) {
			const m = line.match(TODO_RE);
			if (!m) continue;
			const raw = m[2];
			const due = raw.match(DUE_RE);
			const done = raw.match(DONE_RE);
			items.push({
				raw,
				done: m[1].toLowerCase() === 'x',
				text: raw.replace(DUE_RE, '').replace(DONE_RE, '').trim(),
				due: due ? due[1] : '',
				doneDate: done ? done[1] : '',
			});
		}
		return items;
	}

	async readTodos(): Promise<TodoItem[]> {
		const s = this.settings();
		const { content } = await this.read(s.todoPath, '待办');
		return this.parseTodos(content);
	}

	async addTodo(text: string, due?: string): Promise<void> {
		const s = this.settings();
		const { file, content } = await this.read(s.todoPath, '待办', true);
		if (!file) return;
		let line = `- [ ] ${text}`;
		if (due) line += ` 📅 ${due}`;
		const { fm, body } = this.stripFrontmatter(content);
		const newContent = fm + NoteStore.insertTop(body, line);
		await this.write(file, newContent);
	}

	async setTodoDone(item: TodoItem, done: boolean): Promise<void> {
		const s = this.settings();
		const { file, content } = await this.read(s.todoPath, '待办');
		if (!file) return;
		const lines = content.split('\n');
		for (let i = 0; i < lines.length; i++) {
			const m = lines[i].match(TODO_RE);
			if (m && m[2] === item.raw) {
				let raw = item.raw.replace(DONE_RE, '').trim();
				if (done) {
					raw += ` ✅ ${todayKey()}`;
					lines[i] = `- [x] ${raw}`;
				} else {
					lines[i] = `- [ ] ${raw}`;
				}
				break;
			}
		}
		await this.write(file, lines.join('\n'));
	}

	/** 直接删除一条待办行（无论完成与否） */
	async removeTodoRaw(raw: string): Promise<void> {
		const s = this.settings();
		const { file, content } = await this.read(s.todoPath, '待办');
		if (!file) return;
		const lines = content.split('\n');
		const plain = raw.replace(DONE_RE, '').trim();
		let idx = lines.findIndex((l) => l === `- [ ] ${raw}` || l === `- [x] ${raw}` || l === `- [X] ${raw}`);
		if (idx === -1 && plain !== raw) {
			idx = lines.findIndex((l) => l.endsWith(plain) && TODO_RE.test(l));
		}
		if (idx !== -1) lines.splice(idx, 1);
		await this.write(file, lines.join('\n'));
	}

	/** 把已完成的待办移入归档文件，返回归档条数 */
	async archiveDone(): Promise<number> {
		const s = this.settings();
		const { file, content } = await this.read(s.todoPath, '待办');
		if (!file) return 0;
		const lines = content.split('\n');
		const keep: string[] = [];
		const archived: string[] = [];
		for (const line of lines) {
			const m = line.match(TODO_RE);
			if (m && m[1].toLowerCase() === 'x') archived.push(line);
			else keep.push(line);
		}
		if (!archived.length) return 0;
		await this.write(file, keep.join('\n'));

		if (s.todoArchivePath) {
			const af = await this.ensureFile(s.todoArchivePath, '已完成归档');
			if (af) {
				const ac = await this.app.vault.read(af);
				await this.app.vault.process(af, () => ac.trimEnd() + '\n' + archived.join('\n') + '\n');
			}
		}
		return archived.length;
	}

	/** 统计最近 n 天每天完成的待办数（含归档） */
	async todoDoneByDay(days: number): Promise<Map<string, number>> {
		const map = new Map<string, number>();
		const s = this.settings();
		const files = [s.todoPath, s.todoArchivePath];
		for (const p of files) {
			if (!p) continue;
			const f = this.app.vault.getAbstractFileByPath(normalizePath(p));
			if (!(f instanceof TFile)) continue;
			const content = await this.app.vault.read(f);
			for (const item of this.parseTodos(content)) {
				if (item.doneDate) map.set(item.doneDate, (map.get(item.doneDate) ?? 0) + 1);
			}
		}
		return map;
	}
}
