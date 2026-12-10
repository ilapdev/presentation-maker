import { createRoot } from 'react-dom/client';
import AppRouter from './components/AppRouter/AppRouter';
import { createTestPresentation } from './data/data.js';
import { Provider } from 'react-redux';
import { store } from './store/index.js';
import { setPresentation } from './store/slices/presentationSlice.js';

const initialData = createTestPresentation();

store.dispatch(setPresentation(initialData));

const root = createRoot(document.getElementById('root')!);

function renderApp(): void {
    root.render(
        <Provider store={store}>
            <AppRouter />
        </Provider>
    );
}

renderApp();