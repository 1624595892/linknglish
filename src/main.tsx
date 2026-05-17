import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const root = document.getElementById('root');
if (!root) {
  document.body.innerHTML = '<h1 style="color:red">ERROR: #root element not found!</h1>';
} else {
  try {
    ReactDOM.createRoot(root).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  } catch (e: any) {
    root.innerHTML = `<h1 style="color:red">React Render Error:</h1><pre>${e?.message || e}\n\n${e?.stack || ''}</pre>`;
  }
}
