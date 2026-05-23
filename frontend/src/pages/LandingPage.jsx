import { useNavigate } from "react-router-dom";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div style={{ fontFamily: "'Georgia', serif", minHeight: "100vh", background: "#f0f7f2" }}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:wght@700;900&family=DM+Sans:wght@400;500;600&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .ff-nav-login {
          background: none;
          border: none;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          font-size: 15px;
          font-weight: 500;
          color: #1a3d2b;
          padding: 10px 18px;
          border-radius: 999px;
          transition: background 0.2s;
        }
        .ff-nav-login:hover { background: rgba(3,27,17,0.07); }

        .ff-btn-gold {
          background: #f4b544;
          color: #1a3d2b;
          border: none;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          font-size: 15px;
          font-weight: 700;
          padding: 12px 24px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
        }
        .ff-btn-gold:hover {
          background: #e8a830;
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(244,181,68,0.4);
        }

        .ff-btn-outline {
          background: transparent;
          color: #1a3d2b;
          border: 2px solid rgba(3,27,17,0.2);
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          font-size: 15px;
          font-weight: 600;
          padding: 11px 24px;
          border-radius: 999px;
          transition: border-color 0.2s, background 0.2s, transform 0.15s;
        }
        .ff-btn-outline:hover {
          border-color: #1a3d2b;
          background: rgba(3,27,17,0.05);
          transform: translateY(-2px);
        }

        .ff-stat-card {
          background: white;
          border: 1px solid rgba(3,27,17,0.08);
          border-radius: 16px;
          padding: 24px 28px;
          box-shadow: 0 2px 12px rgba(3,27,17,0.06);
          transition: box-shadow 0.2s, transform 0.2s;
        }
        .ff-stat-card:hover {
          box-shadow: 0 8px 28px rgba(3,27,17,0.1);
          transform: translateY(-3px);
        }

        .ff-feature-card {
          background: white;
          border: 1px solid rgba(3,27,17,0.07);
          border-radius: 20px;
          padding: 32px;
          box-shadow: 0 2px 12px rgba(3,27,17,0.05);
          transition: box-shadow 0.2s, transform 0.2s, border-color 0.2s;
        }
        .ff-feature-card:hover {
          box-shadow: 0 12px 36px rgba(3,27,17,0.1);
          border-color: rgba(244,181,68,0.4);
          transform: translateY(-4px);
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .fade-up-1 { animation: fadeUp 0.7s ease both; animation-delay: 0.1s; }
        .fade-up-2 { animation: fadeUp 0.7s ease both; animation-delay: 0.25s; }
        .fade-up-3 { animation: fadeUp 0.7s ease both; animation-delay: 0.4s; }
        .fade-up-4 { animation: fadeUp 0.7s ease both; animation-delay: 0.55s; }
        .fade-up-5 { animation: fadeUp 0.7s ease both; animation-delay: 0.7s; }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "rgba(240,247,242,0.92)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(3,27,17,0.08)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 48px",
        height: "64px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "40px", height: "40px",
            borderRadius: "12px",
            background: "#052a18",
            display: "grid", placeItems: "center",
            color: "#f4b544",
            fontWeight: "bold", fontSize: "13px",
            letterSpacing: "0.5px",
          }}>
            FRD
          </div>
          <span style={{
            fontFamily: "'Fraunces', serif",
            fontWeight: 700, fontSize: "20px",
            color: "#1a3d2b", letterSpacing: "-0.3px",
          }}>
            Food Redistribution
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button className="ff-nav-login" onClick={() => navigate("/login")}>Login</button>
          <button className="ff-btn-gold" onClick={() => navigate("/signup")}>Get Started</button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{
        position: "relative",
        minHeight: "calc(100vh - 64px)",
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
        background: "linear-gradient(135deg, #e8f5ee 0%, #f0f7f2 50%, #e6f2ec 100%)",
      }}>

        {/* Soft green glow top-right */}
        <div style={{
          position: "absolute", top: "-5%", right: "0%",
          width: "560px", height: "560px", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(5,42,24,0.07) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        {/* Gold glow bottom */}
        <div style={{
          position: "absolute", bottom: "5%", right: "20%",
          width: "340px", height: "340px", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(244,181,68,0.1) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        {/* Right decorative panel */}
        {/* <div style={{
          position: "absolute", right: 0, top: 0, bottom: 0, width: "42%",
          background: "linear-gradient(135deg, rgba(5,42,24,0.04) 0%, rgba(240,247,242,0) 70%)",
          borderLeft: "1px solid rgba(3,27,17,0.05)",
          display: "flex", alignItems: "center", justifyContent: "center",
          pointerEvents: "none",
        }}>
          <div style={{ fontSize: "180px", opacity: 0.07, userSelect: "none" }}>🌿</div>
        </div> */}

        {/* Hero content */}
        <div style={{
          position: "relative", zIndex: 2,
          padding: "80px 48px", maxWidth: "660px",
        }}>

          {/* Badge */}
          <div className="fade-up-1" style={{
            display: "inline-flex", alignItems: "center", gap: "8px",
            background: "rgba(5,42,24,0.07)",
            border: "1px solid rgba(5,42,24,0.15)",
            color: "#052a18",
            fontFamily: "'DM Sans', sans-serif",
            fontWeight: 600, fontSize: "11px",
            letterSpacing: "1.8px", textTransform: "uppercase",
            padding: "7px 16px", borderRadius: "999px",
            marginBottom: "32px",
          }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#f4b544", display: "inline-block" }} />
            Reducing Food Waste
          </div>

          {/* Headline */}
          <h1 className="fade-up-2" style={{
            fontFamily: "'Fraunces', serif",
            fontWeight: 900,
            fontSize: "clamp(46px, 6vw, 74px)",
            lineHeight: 1.05,
            color: "#0d2b1a",
            marginBottom: "24px",
            letterSpacing: "-2px",
          }}>
            Turn Surplus Food<br />
            Into{" "}
            <span style={{ color: "#c8860a" }}>Hope</span>
          </h1>

          {/* Subtext */}
          <p className="fade-up-3" style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "18px", lineHeight: 1.7,
            color: "#4a6b56",
            marginBottom: "44px", maxWidth: "480px",
          }}>
            Connect restaurants, events, and individuals with NGOs
            and shelters. Every meal saved is a life touched.
          </p>

          {/* CTAs */}
          <div className="fade-up-4" style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
            <button className="ff-btn-gold" onClick={() => navigate("/signup")}>
              Donate Food →
            </button>
            <button className="ff-btn-outline" onClick={() => navigate("/signup?role=ngo")}>
              Join as NGO
            </button>
          </div>

          {/* Stats */}
          {/* <div className="fade-up-5" style={{
            display: "flex", gap: "16px", marginTop: "72px", flexWrap: "wrap",
          }}>
            {[
              { value: "12K+", label: "Meals Donated" },
              { value: "340+", label: "NGOs Joined" },
              { value: "98%",  label: "Satisfaction Rate" },
            ].map(({ value, label }) => (
              <div key={label} className="ff-stat-card">
                <div style={{
                  fontFamily: "'Fraunces', serif", fontWeight: 800,
                  fontSize: "30px", color: "#052a18", lineHeight: 1,
                }}>
                  {value}
                </div>
                <div style={{
                  fontFamily: "'DM Sans', sans-serif", fontSize: "13px",
                  color: "#7a9e88", marginTop: "6px", fontWeight: 500,
                }}>
                  {label}
                </div>
              </div>
            ))}
          </div> */}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{
        background: "#ffffff",
        borderTop: "1px solid rgba(3,27,17,0.07)",
        padding: "96px 48px",
      }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "64px" }}>
            <div style={{
              fontFamily: "'DM Sans', sans-serif", fontWeight: 600,
              fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase",
              color: "#c8860a", marginBottom: "16px",
            }}>
              How It Works
            </div>
            <h2 style={{
              fontFamily: "'Fraunces', serif", fontWeight: 800,
              fontSize: "clamp(30px, 4vw, 46px)", color: "#0d2b1a",
              letterSpacing: "-1px", lineHeight: 1.1,
            }}>
              Simple. Impactful. Fast.
            </h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "20px" }}>
            {[
              { icon: "🍱", step: "01", title: "List Surplus Food",   desc: "Donors post available food with details like quantity, type, and pickup time." },
              { icon: "🔔", step: "02", title: "NGOs Get Notified",   desc: "Nearby NGOs receive instant alerts and can request the donation." },
              // { icon: "🚚", step: "03", title: "Pickup & Deliver",    desc: "Food is collected and delivered to shelters and communities in need." },
            ].map(({ icon, step, title, desc }) => (
              <div key={step} className="ff-feature-card">
                <div style={{
                  fontSize: "28px", marginBottom: "20px",
                  width: "56px", height: "56px", borderRadius: "14px",
                  background: "rgba(5,42,24,0.06)",
                  display: "grid", placeItems: "center",
                }}>
                  {icon}
                </div>
                <div style={{
                  fontFamily: "'DM Sans', sans-serif", fontSize: "11px",
                  fontWeight: 700, letterSpacing: "2px", color: "#c8860a",
                  marginBottom: "10px", textTransform: "uppercase",
                }}>
                  Step {step}
                </div>
                <h3 style={{
                  fontFamily: "'Fraunces', serif", fontWeight: 700,
                  fontSize: "20px", color: "#0d2b1a", marginBottom: "12px",
                }}>
                  {title}
                </h3>
                <p style={{
                  fontFamily: "'DM Sans', sans-serif", fontSize: "15px",
                  color: "#6a8c78", lineHeight: 1.65,
                }}>
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA FOOTER BAND ── */}
      <section style={{
        background: "linear-gradient(135deg, #052a18 0%, #031b11 100%)",
        padding: "80px 48px",
        textAlign: "center",
      }}>
        <h2 style={{
          fontFamily: "'Fraunces', serif", fontWeight: 900,
          fontSize: "clamp(30px, 4vw, 50px)", color: "white",
          letterSpacing: "-1px", marginBottom: "16px",
        }}>
          Every Meal Matters
        </h2>
        <p style={{
          fontFamily: "'DM Sans', sans-serif", fontSize: "17px",
          color: "rgba(255,255,255,0.55)", marginBottom: "40px",
        }}>
          Join thousands of donors and NGOs making a difference today.
        </p>
        <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap" }}>
          <button className="ff-btn-gold" onClick={() => navigate("/signup")}>
            Start Donating →
          </button>
          <button style={{
            background: "transparent", color: "rgba(255,255,255,0.8)",
            border: "2px solid rgba(255,255,255,0.25)",
            cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
            fontSize: "15px", fontWeight: 600,
            padding: "11px 24px", borderRadius: "999px",
          }} onClick={() => navigate("/login")}>
            Sign In
          </button>
        </div>
      </section>

    </div>
  );
};

export default LandingPage;