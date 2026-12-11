import { createRoot } from 'react-dom/client';
import AppRouter from './components/AppRouter/AppRouter';
import { Provider } from 'react-redux';
import { store } from './store/index.js';

const root = createRoot(document.getElementById('root')!);

function renderApp(): void {
    root.render(
        <Provider store={store}>
            <AppRouter />
        </Provider>
    );
}

renderApp();