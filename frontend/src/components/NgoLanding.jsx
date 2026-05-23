import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="min-h-full">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🍲</span>
          <span className="font-display text-xl font-bold">FoodShare</span>
        </Link>
        <nav className="flex items-center gap-2">
          <Link to="/login" className="btn btn-ghost" data-testid="nav-login">Log in</Link>
          <Link to="/register" className="btn btn-primary" data-testid="nav-register">Register</Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 py-10 md:grid-cols-2 md:py-20">
        <div>
          <span className="badge badge-veg">For receiving partners</span>
          <h1 className="mt-4 text-5xl leading-[1.05] md:text-6xl">
            Rescue meals.<br />
            <span className="text-ember">Feed your community.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-bark/70">
            FoodShare connects NGOs, shelters and community kitchens with nearby restaurants with surplus food —
            with real-time alerts, volunteer pickup and delivery confirmations.
          </p>
          <div className="mt-8 flex gap-3">
            <Link to="/register" className="btn btn-primary" data-testid="cta-register">Register organization</Link>
            <Link to="/login" className="btn btn-outline" data-testid="cta-login">I already have an account</Link>
          </div>
          <div className="mt-10 grid grid-cols-3 gap-6 text-sm text-bark/70">
            <div><div className="text-2xl font-bold text-bark">5k+</div>meals rescued</div>
            <div><div className="text-2xl font-bold text-bark">120</div>partner kitchens</div>
            <div><div className="text-2xl font-bold text-bark">24/7</div>real-time alerts</div>
          </div>
        </div>

        <div className="relative">
          <div className="card overflow-hidden p-0">
            <img
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=70"
              alt="Warm meal" className="h-80 w-full object-cover" />
            <div className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">Green Leaf Bistro</div>
                  <div className="text-sm text-bark/60">Feeds 50 • 2.3 km • expires in 2h</div>
                </div>
                <span className="badge badge-veg">Veg</span>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-6 -left-6 card hidden md:block p-4 w-64">
            <div className="flex items-center gap-2 text-sm font-semibold text-basil">
              <span className="status-dot bg-leaf" /> Volunteer assigned
            </div>
            <div className="mt-1 text-sm text-bark/70">Meera will arrive in ~20 min</div>
          </div>
        </div>
      </section>
    </div>
  );
}
