// 个人训练计划模块统一出口（视图、挂载函数、样式与清理钩子）
// 仅在 app.js 中通过少量路由与导航接入，不修改现有业务模块的数据与渲染逻辑。
import './plan.css';

export { plansView, mountPlans, calendarView, mountCalendar } from './plans.js';
export { planEditorView, mountEditor } from './editor.js';
export { planSessionView, mountSession } from './session.js';
export { leavePlan } from './store.js';
