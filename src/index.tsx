import { createRoot } from 'react-dom/client';
import { App } from './components/App/App.tsx';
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
            <App presentation={initialData} />
        </Provider>
    );
}

renderApp();

