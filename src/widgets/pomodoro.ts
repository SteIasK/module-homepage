/** 番茄钟模块：工作/休息计时，完成次数按天记录在设置里 */
import { Notice, setIcon } from 'obsidian';
import { el } from '../lib/dom';
import { todayKey, startOfWeek } from '../lib/dates';
import type { WidgetModule } from '../core/widget-types';

type Phase = 'idle' | 'work' | 'break';

function beep(): void {
	try {
		const actx = new AudioContext();
		const osc = actx.createOscillator();
		const gain = actx.createGain();
		osc.connect(gain);
		gain.connect(actx.destination);
		osc.frequency.value = 880;
		gain.gain.setValueAtTime(0.15, actx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.8);
		osc.start();
		osc.stop(actx.currentTime + 0.8);
		setTimeout(() => void actx.close(), 1000);
	} catch {
		/* 无声环境 */
	}
}

export const pomodoroWidget: WidgetModule = {
	id: 'pomodoro',
	title: '番茄钟',
	zone: 'grid',
	defaultSpan: 1,

	create(container, ctx) {
		const head = el('div', 'nh-card-head', container);
		el('div', 'nh-card-title', head).textContent = '番茄钟';
		const body = el('div', 'nh-pomodoro', container);
		const timeEl = el('div', 'nh-pomodoro-time', body);
		const phaseEl = el('div', 'nh-pomodoro-phase', body);
		const btnRow = el('div', 'nh-pomodoro-btns', body);
		const startBtn = el('button', 'nh-pomodoro-btn nh-pomodoro-start', btnRow);
		setIcon(startBtn, 'lucide-play');
		startBtn.title = '开始';
		const resetBtn = el('button', 'nh-icon-btn', btnRow);
		setIcon(resetBtn, 'lucide-rotate-ccw');
		resetBtn.title = '重置';
		const statEl = el('div', 'nh-pomodoro-stat', body);

		let phase: Phase = 'idle';
		let remain = ctx.settings.pomodoro.workMinutes * 60;
		let timer: number | null = null;

		function saveLog(delta: number): void {
			const log = ctx.settings.pomodoro.log;
			const key = todayKey();
			log[key] = (log[key] ?? 0) + delta;
			// 只保留最近 60 天
			const keys = Object.keys(log).sort();
			while (keys.length > 60) delete log[keys.shift()!];
			// 静默持久化，避免触发 settings 广播导致整个主页重建并中断休息计时
			void ctx.plugin.saveSettings(true);
		}

		let hlToday = 0;

		function renderStat(): void {
			const log = ctx.settings.pomodoro.log;
			const today = log[todayKey()] ?? 0;
			hlToday = today;
			const ws = startOfWeek(new Date()).getTime();
			let week = 0;
			for (const [k, v] of Object.entries(log)) {
				if (new Date(k + 'T00:00:00').getTime() >= ws) week += v;
			}
			statEl.textContent = `今日 🍅 × ${today} · 本周 × ${week}`;
		}

		function fmt(sec: number): string {
			const m = Math.floor(sec / 60);
			const s = sec % 60;
			return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
		}

		function renderTime(): void {
			timeEl.textContent = fmt(Math.max(0, remain));
			phaseEl.textContent = phase === 'work' ? '专注中' : phase === 'break' ? '休息一下' : '番茄钟';
			timeEl.classList.toggle('is-running', phase !== 'idle');
		}

		function setPhase(p: Phase): void {
			phase = p;
			remain = (p === 'break' ? ctx.settings.pomodoro.breakMinutes : ctx.settings.pomodoro.workMinutes) * 60;
			renderTime();
		}

		function stopTimer(): void {
			if (timer) window.clearInterval(timer);
			timer = null;
		}

		function tick(): void {
			remain--;
			if (remain <= 0) {
				if (phase === 'work') {
					saveLog(1);
					beep();
					new Notice('🍅 番茄完成，休息一下！');
					setPhase('break');
				} else {
					beep();
					new Notice('休息结束，开始下一个番茄？');
					setPhase('idle');
					stopTimer();
					startBtn.innerHTML = '';
					setIcon(startBtn, 'lucide-play');
				}
				renderStat();
			}
			renderTime();
		}

		startBtn.addEventListener('click', () => {
			if (phase === 'idle') setPhase('work');
			if (timer) {
				stopTimer();
				startBtn.innerHTML = '';
				setIcon(startBtn, 'lucide-play');
			} else {
				timer = window.setInterval(tick, 1000);
				startBtn.innerHTML = '';
				setIcon(startBtn, 'lucide-pause');
			}
		});
		resetBtn.addEventListener('click', () => {
			stopTimer();
			setPhase('idle');
			startBtn.innerHTML = '';
			setIcon(startBtn, 'lucide-play');
		});

		setPhase('idle');
		renderStat();
		const unsub = ctx.store.on('settings', renderStat);
		return {
			destroy() {
				stopTimer();
				unsub();
			},
			getHighlight: () => `今日 🍅 × ${hlToday}`,
		};
	},
};
