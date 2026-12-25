import '@tile-ui/theme-zimadesign/theme.css';
import '@tile-ui/theme-zimadesign-fonts/fonts.css';
import '@tile-ui/styles/reset.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './style.css';

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
