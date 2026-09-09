/** 倒计时编辑弹窗：设置页与倒计时卡片共用 */
import { Modal, Notice, Setting } from 'obsidian';
import type { CountdownItem } from '../types';

export function editCountdownModal(app: any, item: CountdownItem): Promise<CountdownItem | null> {
	return new Promise((resolve) => {
		const modal = new Modal(app);
		const result: CountdownItem = { ...item };
		modal.contentEl.addClass('nh-modal');

		new Setting(modal.contentEl).setName('名称').addText((t) =>
			t.setValue(item.name).onChange((v) => (result.name = v.trim()))
		);
		new Setting(modal.contentEl)
			.setName('日期')
			.setDesc('YYYY-MM-DD，未来日期为倒计时，过去日期显示已过天数')
			.addText((t) => t.setValue(item.date).setPlaceholder('2027-01-01').onChange((v) => (result.date = v.trim())));

		new Setting(modal.contentEl).addButton((b) =>
			b
				.setButtonText('保存')
				.setCta()
				.onClick(() => {
					if (!result.name || !/^\d{4}-\d{2}-\d{2}$/.test(result.date)) {
						new Notice('请填写名称和合法日期（YYYY-MM-DD）');
						return;
					}
					modal.close();
					resolve(result);
				})
		);
		modal.onClose = () => {
			resolve(null);
		};
		modal.open();
	});
}
