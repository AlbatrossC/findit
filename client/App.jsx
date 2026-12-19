import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout, ProtectedRoute } from './layout.jsx';
import { Login, Register } from './auth-pages.jsx';
import { Home, BrowseItems, ItemDetails, ReportItem, Dashboard, NotFound } from './pages.jsx';
export default function App() { return <Routes><Route element={<Layout />}><Route path="/" element={<Home />} /><Route path="/browse" element={<BrowseItems />} /><Route path="/items/:id" element={<ItemDetails />} /><Route path="/login" element={<Login />} /><Route path="/register" element={<Register />} /><Route element={<ProtectedRoute />}><Route path="/items/:id/edit" element={<ReportItem />} /><Route path="/report/:type" element={<ReportItem />} /><Route path="/dashboard" element={<Dashboard />} /></Route><Route path="/report" element={<Navigate to="/report/lost" replace />} /><Route path="*" element={<NotFound />} /></Route></Routes>; }
