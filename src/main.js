import '@fontsource-variable/inter/index.css';
import './styles.css';
import { App } from './product/app.js';

const app = new App();
app.render();
window.__app = app;
