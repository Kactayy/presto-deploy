import { Routes, Route, useLocation } from "react-router-dom";
import './App.css';
import Register from './pages/register';
import Login from './pages/login';
import Home from './pages/home';
import Dashboard from './pages/dashboard';
import { AuthProvider } from "./context/authContext";
import PresentationPage from "./pages/presentation";


function App() {
  return (
    <AuthProvider path={useLocation().pathname}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/presentation/:presentationId/:slideNumber" element={<PresentationPage />} />
      </Routes>
    </AuthProvider>
  )
}

export default App
