import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import api from '../api';

function NavLink({ label, active = false, icon }) {
  return (
    <a
      href="#"
      className={
        "flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors " +
        (active
          ? "bg-primary/5 text-accent"
          : "text-muted-foreground hover:bg-primary/5 hover:text-primary")
      }
    >
      {icon && <span className="mr-2">{icon}</span>}
      {label}
    </a>
  );
}

function ResourceCard({ exam, onBuy }) {
  return (
    <div
      onClick={() => onBuy(exam)}
      className="group bg-card p-4 border border-primary/10 rounded-sm hover:border-accent/40 hover:shadow-xl hover:shadow-primary/5 transition-all cursor-pointer"
    >
      <div className="flex justify-between items-start mb-3">
        <span className="text-[10px] font-mono px-1.5 py-0.5 bg-accent/10 text-accent">
          {exam.course_code}
        </span>
        <span className="text-[10px] font-mono text-muted-foreground">EXAM</span>
      </div>
      <h3 className="text-sm font-bold leading-tight group-hover:text-accent transition-colors">
        {exam.title}
      </h3>
      <div className="mt-4 pt-4 border-t border-primary/5">
        <p className="text-[11px] text-muted-foreground uppercase tracking-tight mb-1">Price</p>
        <p className="text-xs font-bold text-accent">{Number(exam.price).toFixed(2)} ETB</p>
        <p className="text-[11px] text-muted-foreground uppercase tracking-tight mt-3 mb-1">
          Format
        </p>
        <p className="text-xs font-medium">PDF Download</p>
      </div>
    </div>
  );
}

function SectionHeader({ label, count }) {
  return (
    <div className="flex items-center justify-between border-b border-primary/20 pb-2">
      <span className="text-xs font-bold uppercase tracking-widest">{label}</span>
      <span className="text-[10px] font-mono text-muted-foreground">{count}</span>
    </div>
  );
}

export default function ExamCatalog() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const response = await api.get('/exams');
        setExams(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching exams', error);
        setLoading(false);
      }
    };
    fetchExams();
  }, []);

  const handleBuy = (exam) => {
    navigate(`/checkout/${exam.id}`, { state: { exam } });
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const filtered = exams.filter((e) =>
    e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.course_code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-xs uppercase tracking-widest font-mono">Loading archive…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background font-sans text-foreground">
      {/* ─── Sidebar ─── */}
      <aside className="hidden md:flex w-64 border-r border-primary/10 bg-card flex-col flex-shrink-0">
        <div className="p-6 border-b border-primary/5">
          <h1 className="font-serif text-2xl italic">Lumina Archive</h1>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1">
            Past Papers · Textbooks
          </p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          <NavLink label="Library" active />
          <NavLink label="Past Exams" />
          <NavLink label="Textbooks" />
          <NavLink label="Lecture Notes" />
          <NavLink label="My Downloads" />
        </nav>
        <div className="p-4 border-t border-primary/5">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-full bg-primary text-primary-foreground grid place-items-center font-serif italic text-sm">
              {user.phoneNumber ? user.phoneNumber.slice(-2) : 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate">{user.phoneNumber || 'User'}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">
                {user.role || 'Student'}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-3 w-full text-[10px] uppercase tracking-widest text-muted-foreground hover:text-accent font-bold py-1.5 border border-primary/10 rounded-sm transition-colors bg-transparent cursor-pointer"
          >
            Log Out
          </button>
        </div>
      </aside>

      {/* ─── Main Content ─── */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-primary/10 bg-card flex items-center justify-between px-6 md:px-8 flex-shrink-0">
          <div className="flex items-center gap-4">
            {/* Mobile Logo */}
            <span className="md:hidden font-serif text-lg italic">Lumina</span>
            <span className="text-sm font-mono text-muted-foreground hidden sm:inline">[ ARCHIVE_2024 ]</span>
            <div className="h-4 w-px bg-primary/10 hidden sm:block" />
            <button className="text-sm font-medium hover:text-accent cursor-pointer hidden sm:inline transition-colors">
              By Course
            </button>
            <button className="text-sm font-medium text-muted-foreground hover:text-accent cursor-pointer hidden sm:inline transition-colors">
              By Year
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleLogout}
              className="md:hidden text-xs font-medium text-muted-foreground hover:text-accent transition-colors bg-transparent border-0 cursor-pointer"
            >
              Log Out
            </button>
            <button className="px-4 py-1.5 bg-primary text-primary-foreground text-xs font-semibold rounded shadow-sm hover:bg-primary/90 transition-all cursor-pointer">
              Upload Paper
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Hero Title */}
            <div className="mb-8">
              <h2 className="text-4xl md:text-5xl font-serif leading-tight">
                Exam Collection
              </h2>
              <p className="text-muted-foreground max-w-2xl mt-2">
                A student-curated archive of former exam papers and textbooks.
                Browse by year, course or material type.
              </p>
            </div>

            {/* Search + Filters */}
            <div className="mb-8 flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-muted-foreground">
                  SEARCH
                </span>
                <input
                  type="text"
                  placeholder="Course code, title or year…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-card border border-primary/10 rounded-sm py-2.5 pl-20 pr-3 text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:border-accent/50 focus:ring-2 focus:ring-accent/10 transition"
                />
              </div>
              <div className="flex gap-2 text-xs font-mono">
                {["ALL", "EXAMS", "BOOKS", "NOTES"].map((t) => (
                  <button
                    key={t}
                    onClick={() => setActiveFilter(t)}
                    className={
                      "px-3 py-2 rounded-sm border transition-colors cursor-pointer " +
                      (activeFilter === t
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-primary/10 text-muted-foreground hover:border-accent/40 hover:text-accent")
                    }
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Resource Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {/* Live exam cards from DB */}
              <div className="space-y-4">
                <SectionHeader label="Available" count={`${filtered.length.toString().padStart(2, '0')} ITEMS`} />
                {filtered.map((exam) => (
                  <ResourceCard key={exam.id} exam={exam} onBuy={handleBuy} />
                ))}
                {filtered.length === 0 && (
                  <div className="h-32 border border-dashed border-primary/10 rounded-sm bg-primary/[0.02] flex flex-col items-center justify-center p-4 text-center">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">
                      No matches
                    </p>
                  </div>
                )}
              </div>

              {/* Static showcase columns */}
              <div className="space-y-4">
                <SectionHeader label="Year 1" count="02 ITEMS" />
                <div className="group bg-card p-4 border border-primary/10 rounded-sm hover:border-accent/40 hover:shadow-xl hover:shadow-primary/5 transition-all cursor-pointer">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 bg-accent/10 text-accent">ARC-102</span>
                    <span className="text-[10px] font-mono text-muted-foreground">EXAM</span>
                  </div>
                  <h3 className="text-sm font-bold leading-tight group-hover:text-accent transition-colors">Spatial Geometry — Final</h3>
                  <div className="mt-4 pt-4 border-t border-primary/5">
                    <p className="text-[11px] text-muted-foreground uppercase tracking-tight mb-1">Edition</p>
                    <p className="text-xs font-medium">2023 · Final</p>
                    <p className="text-[11px] text-muted-foreground uppercase tracking-tight mt-3 mb-1">Length</p>
                    <p className="text-xs font-medium">12 pages · PDF</p>
                  </div>
                </div>
                <div className="group bg-card p-4 border border-primary/10 rounded-sm hover:border-accent/40 hover:shadow-xl hover:shadow-primary/5 transition-all cursor-pointer">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 bg-secondary text-muted-foreground">THEO-101</span>
                    <span className="text-[10px] font-mono text-muted-foreground">BOOK</span>
                  </div>
                  <h3 className="text-sm font-bold leading-tight group-hover:text-accent transition-colors">Foundations of Form</h3>
                  <div className="mt-4 pt-4 border-t border-primary/5">
                    <p className="text-[11px] text-muted-foreground uppercase tracking-tight mb-1">Edition</p>
                    <p className="text-xs font-medium">Edition 4 · 2022</p>
                    <p className="text-[11px] text-muted-foreground uppercase tracking-tight mt-3 mb-1">Length</p>
                    <p className="text-xs font-medium">318 pages · PDF</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <SectionHeader label="Year 2" count="02 ITEMS" />
                <div className="bg-card p-4 border-2 border-dashed border-primary/10 rounded-sm min-h-[120px] grid place-items-center group hover:bg-primary/5 cursor-pointer transition-colors">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground group-hover:text-primary transition-colors">
                    + Contribute Paper
                  </span>
                </div>
                <div className="group bg-card p-4 border border-primary/10 rounded-sm hover:border-accent/40 hover:shadow-xl hover:shadow-primary/5 transition-all cursor-pointer">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 bg-accent/10 text-accent">ENV-201</span>
                    <span className="text-[10px] font-mono text-muted-foreground">EXAM</span>
                  </div>
                  <h3 className="text-sm font-bold leading-tight group-hover:text-accent transition-colors">Sustainable Materiality — Midterm</h3>
                  <div className="mt-4 pt-4 border-t border-primary/5">
                    <p className="text-[11px] text-muted-foreground uppercase tracking-tight mb-1">Edition</p>
                    <p className="text-xs font-medium">2022 · Midterm</p>
                    <p className="text-[11px] text-muted-foreground uppercase tracking-tight mt-3 mb-1">Length</p>
                    <p className="text-xs font-medium">8 pages · PDF</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <SectionHeader label="Year 3" count="02 ITEMS" />
                <div className="bg-accent/5 p-4 border border-accent/20 rounded-sm ring-2 ring-accent/10">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[10px] font-mono bg-accent text-accent-foreground px-1.5 py-0.5">NEW</span>
                    <span className="text-[10px] font-mono text-accent">EXAM</span>
                  </div>
                  <h3 className="text-sm font-bold leading-tight">Advanced Structural Physics — Final</h3>
                  <div className="mt-2 text-[10px] text-accent font-medium uppercase tracking-wider">
                    Added 2 days ago · 24 pages
                  </div>
                </div>
                <div className="group bg-card p-4 border border-primary/10 rounded-sm hover:border-accent/40 hover:shadow-xl hover:shadow-primary/5 transition-all cursor-pointer">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 bg-secondary text-muted-foreground">ARC-305</span>
                    <span className="text-[10px] font-mono text-muted-foreground">NOTES</span>
                  </div>
                  <h3 className="text-sm font-bold leading-tight group-hover:text-accent transition-colors">Thesis Prep — Reading Pack</h3>
                  <div className="mt-4 pt-4 border-t border-primary/5">
                    <p className="text-[11px] text-muted-foreground uppercase tracking-tight mb-1">Edition</p>
                    <p className="text-xs font-medium">Edition 2 · 2024</p>
                    <p className="text-[11px] text-muted-foreground uppercase tracking-tight mt-3 mb-1">Length</p>
                    <p className="text-xs font-medium">146 pages · PDF</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <SectionHeader label="Graduate" count="EMPTY" />
                <div className="h-full min-h-[200px] border border-dashed border-primary/10 rounded-sm bg-primary/[0.02] flex flex-col items-center justify-center p-8 text-center">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">
                    Nothing here yet
                  </p>
                  <p className="text-[9px] text-muted-foreground mt-1 uppercase">
                    Be the first to contribute
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
