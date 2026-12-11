import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';

import App from './App';
import { store } from './store';
import { sessionExpired, tokensRefreshed } from './store/authSlice';
import { setupInterceptors } from './api/axiosClient';

import './styles/theme.css';
import './styles/base.css';
import './styles/controls.css';
import './styles/feedback.css';
import './styles/layout.css';
import './styles/login.css';
import './styles/dashboard.css';
import './styles/products.css';
import './styles/users.css';
import './styles/profile.css';
import './styles/settings.css';

// Give Axios access to the store: attach tokens, refresh them and handle session expiry
setupInterceptors({
  getState: store.getState,
  onTokensRefreshed: (session) => store.dispatch(tokensRefreshed(session)),
  onSessionExpired: () => store.dispatch(sessionExpired()),
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
