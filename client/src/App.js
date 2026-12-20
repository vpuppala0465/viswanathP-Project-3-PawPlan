import { Routes, Route } from 'react-router-dom';
import AppNavbar from './components/AppNavbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Services from './pages/Services';
import Locations from './pages/Locations';
import Login from './pages/Login';
import Signup from './pages/Signup';
import MyPets from './pages/MyPets';
import Book from './pages/Book';
import MyBookings from './pages/MyBookings';
import StaffDashboard from './pages/StaffDashboard';
import StaffServices from './pages/StaffServices';
import RequireAuth from './components/RequireAuth';
import NotFound from './pages/NotFound';

function App() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <AppNavbar />
      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/locations" element={<Locations />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/pets" element={<RequireAuth><MyPets /></RequireAuth>} />
          <Route path="/book" element={<RequireAuth><Book /></RequireAuth>} />
          <Route path="/bookings" element={<RequireAuth><MyBookings /></RequireAuth>} />
          <Route path="/staff" element={<RequireAuth staff><StaffDashboard /></RequireAuth>} />
          <Route path="/staff/services" element={<RequireAuth staff><StaffServices /></RequireAuth>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
