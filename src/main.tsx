import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import './index.css'
import App from './App'
import { store } from './app/store'

// Apply the persisted theme before the first paint, so a dark-mode reload does
// not flash white while React mounts.
document.documentElement.classList.toggle('dark', store.getState().theme.theme === 'dark')

const container = document.getElementById('root')
if (!container) throw new Error('Root element #root not found')

createRoot(container).render(
    <BrowserRouter>
        <Provider store={store}>
            <App />
        </Provider>
    </BrowserRouter>
)
