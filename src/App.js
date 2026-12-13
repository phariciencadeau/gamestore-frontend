import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './Pages_reacts/Home';
import Login from './Pages_reacts/login';
import Registro from './Pages_reacts/registro';
import Admin from './Pages_reacts/admin';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/register" element={<Registro />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;