/** Widget 注册表 */
import type { WidgetId } from '../types';
import type { WidgetModule } from './widget-types';
import { mottoWidget } from '../widgets/motto';
import { clockWidget } from '../widgets/clock-calendar';
import { searchWidget } from '../widgets/search';
import { shortcutsWidget } from '../widgets/shortcuts';
import { statsWidget } from '../widgets/stats';
import { memoWidget } from '../widgets/memo';
import { todoWidget } from '../widgets/todo';
import { heatmapWidget } from '../widgets/heatmap';
import { apicardsWidget } from '../widgets/apicards';
import { calendarWidget } from '../widgets/calendar';
import { yearProgressWidget } from '../widgets/year-progress';
import { countdownWidget } from '../widgets/countdown';
import { hitokotoWidget } from '../widgets/hitokoto';
import { pomodoroWidget } from '../widgets/pomodoro';
import { recentNotesWidget } from '../widgets/recent-notes';
import { randomNoteWidget } from '../widgets/random-note';
import { onThisDayWidget } from '../widgets/on-this-day';
import { wereadWidget } from '../widgets/weread';
import { weatherWidget } from '../widgets/weather';

const MODULES: WidgetModule[] = [
	mottoWidget,
	clockWidget,
	searchWidget,
	shortcutsWidget,
	statsWidget,
	memoWidget,
	todoWidget,
	calendarWidget,
	heatmapWidget,
	apicardsWidget,
	yearProgressWidget,
	countdownWidget,
	hitokotoWidget,
	pomodoroWidget,
	recentNotesWidget,
	randomNoteWidget,
	onThisDayWidget,
	wereadWidget,
	weatherWidget,
];

const byId = new Map<WidgetId, WidgetModule>(MODULES.map((m) => [m.id, m]));

export function getWidget(id: WidgetId): WidgetModule | undefined {
	return byId.get(id);
}

export function allWidgets(): WidgetModule[] {
	return MODULES;
}
