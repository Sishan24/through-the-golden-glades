import { Routes, Route, Link } from 'react-router-dom';
import { LiteraryShell } from './components/layout/LiteraryShell';
import { AdminLayout } from './components/layout/AdminLayout';
import { Home } from './pages/public/Home';
import { About } from './pages/public/About';
import { Bookshelf } from './pages/public/Bookshelf';
import { BookDetail } from './pages/public/BookDetail';
import { Characters } from './pages/public/Characters';
import { CharacterDetail } from './pages/public/CharacterDetail';
import { Journal } from './pages/public/Journal';
import { JournalDetail } from './pages/public/JournalDetail';
import { Correspondence } from './pages/public/Correspondence';
import { Gatherings } from './pages/public/Gatherings';
import { ReadingRoom } from './pages/public/ReadingRoom';
import { Shop } from './pages/public/Shop';
import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminShop } from './pages/admin/AdminShop';
import { AdminComingSoon } from './pages/admin/AdminComingSoon';

const NotFound = () => (
  <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
    <h1 className="font-display text-5xl text-burgundy font-bold">Page not found</h1>
    <p className="font-reading text-charcoal/80 italic">This page has wandered off the shelf.</p>
    <Link to="/" className="inline-block text-burgundy underline">Back to the home page</Link>
  </div>
);

export default function App() {
  return (
    <Routes>
      <Route element={<LiteraryShell />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/books" element={<Bookshelf />} />
        <Route path="/books/:slug" element={<BookDetail />} />
        <Route path="/characters" element={<Characters />} />
        <Route path="/characters/:slug" element={<CharacterDetail />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/journal/:slug" element={<JournalDetail />} />
        <Route path="/correspondence" element={<Correspondence />} />
        <Route path="/gatherings" element={<Gatherings />} />
        <Route path="/reading-room" element={<ReadingRoom />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/admin/login" element={<AdminLogin />} />

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="shop" element={<AdminShop />} />
        <Route path="*" element={<AdminComingSoon />} />
      </Route>
    </Routes>
  );
}
