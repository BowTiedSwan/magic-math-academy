import React from 'react';
import { createRoot } from 'react-dom/client';
import './engine.js';
import '../legacy/css/style.css';
import '../legacy/css/vocab.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
