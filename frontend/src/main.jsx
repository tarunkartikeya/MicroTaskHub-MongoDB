import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import Home from './components/Home.jsx';
import Landing from './components/Landing.jsx';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
        <Route path='/' element={<Landing/>} />
        <Route path='/login' element={<App/>} />
        <Route path='/home' element={<Home/>} />
    </Routes>
  </BrowserRouter>
)