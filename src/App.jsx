
import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AdminLogin from './components/AdminLogin';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Categories from './components/Categories';
import Guidelines from './components/Guidelines';
import Registration from './components/Registration';
import Investors from './components/Investors';
import InvestorDashboard from './components/Investor-Dashboard';
import Leaderboard from './components/Leaderboard';
import AdminDashboard from './components/AdminDashboard';
import { supabase } from './supabase';

function HomePage() {
  useEffect(() => {
    const testConnection = async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('id')
        .limit(1);

      if (error) {
        console.error('Supabase connection error:', error.message);
        return;
      }

      console.log('Supabase connection successful!', data);
    };

    testConnection();
  }, []);

  return (
    <>
      <Navbar />
      <Hero />
      <About />
      <Categories />
      <Guidelines />
      <Registration />
      <Investors />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/investor-dashboard"
          element={<InvestorDashboard />}
        />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route
  path="/admin-login"
  element={<AdminLogin />}
/>

<Route
  path="/admin-dashboard"
  element={<AdminDashboard />}
/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
