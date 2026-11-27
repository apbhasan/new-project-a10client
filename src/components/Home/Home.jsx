import { useEffect, useMemo, useState } from "react";
import { Typewriter } from "react-simple-typewriter";
import { Link } from "react-router-dom";
import { getArtworks } from "../../api";
import { useAuth } from "../../contexts/AuthContext";
import ArtworkCard from "../shared/ArtworkCard";
import ArtImage from "../shared/ArtImage";
import Avatar from "../shared/Avatar";
import CountUp from "../shared/CountUp";
import SkeletonGrid from "../shared/SkeletonGrid";
import Reveal from "../shared/Reveal";

const STEPS = [
  { icon: "✦", title: "Create your account", text: "Sign up in seconds with email or Google. It's free." },
  { icon: "⬆", title: "Share your artwork", text: "Upload paintings, photos, digital or 3D work. Keep pieces public or private." },
  { icon: "♥", title: "Get discovered", text: "Collect likes, build favorites and grow your own artist page." },
];

const Home = () => {
  const { user } = useAuth();
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getArtworks({ visibility: "Public" })
      .then((data) => setArtworks(data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const byLikes = useMemo(
    () => [...artworks].sort((a, b) => (b.likes || 0) - (a.likes || 0)),
    [artworks]
  );
  const heroArt = byLikes.slice(0, 4);
  const featured = artworks.slice(0, 6);

  const topArtists = useMemo(() => {
    const map = {};
    artworks.forEach((a) => {
      const key = a.userEmail || a.artistName;
      map[key] ??= { name: a.artistName, email: a.userEmail, photo: a.artistPhoto, count: 0, likes: 0, cover: a.imageURL, categories: new Set() };
      map[key].count += 1;
      map[key].likes += a.likes || 0;
      map[key].categories.add(a.category);
    });
    return Object.values(map).sort((x, y) => y.likes - x.likes).slice(0, 3);
  }, [artworks]);

  const stats = useMemo(
    () => ({
      artists: new Set(artworks.map((a) => a.userEmail || a.artistName)).size,
      categories: new Set(artworks.map((a) => a.category)).size,
      likes: artworks.reduce((sum, a) => sum + (a.likes || 0), 0),
    }),
    [artworks]
  );

  const categories = useMemo(() => {
    const counts = {};
    artworks.forEach((a) => (counts[a.category] = (counts[a.category] || 0) + 1));
    return Object.entries(counts);
  }, [artworks]);

  const spotlight = byLikes[0];

  return (
    <div className="home-page">
      {/* ================= HERO ================= */}
      <section className="hero">
        <div className="hero-bg" aria-hidden="true">
          <span className="blob blob-1" />
          <span className="blob blob-2" />
          <span className="blob blob-3" />
        </div>

        <div className="container hero-inner">
          <div className="hero-text">
            <span className="pill">✦ A home for independent artists</span>
            <h1 className="hero-title">
              Showcase your
              <br />
              <span className="gradient-text">
                <Typewriter
                  words={["original artworks", "digital paintings", "photography", "3D creations"]}
                  loop={0}
                  cursor
                  cursorStyle="|"
                  typeSpeed={70}
                  deleteSpeed={40}
                  delaySpeed={1600}
                />
              </span>
            </h1>

            <p className="hero-subtitle">
              Artify is a curated gallery where artists share their work, collectors find pieces they love,
              and every like helps new talent get discovered.
            </p>

            <div className="hero-actions">
              <Link to="/explore" className="btn-primary btn-lg">
                Explore the gallery
              </Link>
              <Link to={user ? "/add-artwork" : "/register"} className="btn-outline btn-lg">
                {user ? "Share your art" : "Join as an artist"}
              </Link>
            </div>

            <div className="hero-proof">
              <div className="avatar-stack">
                {topArtists.map((a) => (
                  <Avatar key={a.name} src={a.photo} name={a.name} size={34} />
                ))}
              </div>
              <p className="muted small">
                <strong>{stats.artists}+ artists</strong> sharing {artworks.length} public artworks
              </p>
            </div>
          </div>

          <div className="hero-visual">
            {heroArt.length ? (
              <div className="hero-collage">
                {heroArt.map((art, i) => (
                  <Link
                    to={`/artworks/${art._id}`}
                    key={art._id}
                    className="hero-tile"
                    style={{ "--d": `${i * 0.6}s` }}
                  >
                    <ArtImage src={art.imageURL} alt={art.title} />
                    <span className="hero-tile-caption">
                      <strong>{art.title}</strong>
                      <em>{art.artistName}</em>
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="hero-collage">
                {[0, 1, 2, 3].map((i) => (
                  <div className="hero-tile skeleton" key={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================= CATEGORY RIBBON ================= */}
      {categories.length > 0 && (
        <div className="ribbon" aria-label="Categories">
          <div className="ribbon-track">
            {[...categories, ...categories, ...categories, ...categories].map(([name, count], i) => (
              <Link to={`/explore?category=${encodeURIComponent(name)}`} key={i} className="ribbon-item">
                {name} <span>{count}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ================= FEATURED ================= */}
      <section className="section">
        <div className="container">
          <div className="section-header split">
            <div>
              <span className="eyebrow">Fresh on Artify</span>
              <h2>Featured artworks</h2>
              <p className="muted">The newest public pieces from the community.</p>
            </div>
            <Link to="/explore" className="btn-ghost">
              View all →
            </Link>
          </div>

          {loading ? (
            <SkeletonGrid />
          ) : featured.length ? (
            <div className="grid grid-3">
              {featured.map((art, i) => (
                <Reveal key={art._id} delay={(i % 3) * 80}>
                  <ArtworkCard art={art} index={i} />
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="muted center">No artworks yet.</p>
          )}
        </div>
      </section>

      {/* ================= STATS ================= */}
      <section className="stats-band">
        <div className="container stats-row">
          <div className="stat-card">
            <h3><CountUp value={artworks.length} /></h3>
            <p>Public artworks</p>
          </div>
          <div className="stat-card">
            <h3><CountUp value={stats.artists} /></h3>
            <p>Artists</p>
          </div>
          <div className="stat-card">
            <h3><CountUp value={stats.categories} /></h3>
            <p>Categories</p>
          </div>
          <div className="stat-card">
            <h3><CountUp value={stats.likes} /></h3>
            <p>Likes given</p>
          </div>
        </div>
      </section>

      {/* ================= TOP ARTISTS ================= */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Community favorites</span>
            <h2>Top artists of the week</h2>
            <p className="muted">Ranked by the likes their work received.</p>
          </div>

          <div className="grid grid-3">
            {topArtists.map((artist, i) => (
              <Reveal key={artist.name} delay={i * 100}>
                <Link
                  to={artist.email ? `/artists/${encodeURIComponent(artist.email)}` : "/explore"}
                  className="card artist-card"
                >
                  <div className="artist-cover">
                    <ArtImage src={artist.cover} alt="" />
                    <span className="rank-badge">#{i + 1}</span>
                  </div>
                  <div className="artist-card-body">
                    <Avatar src={artist.photo} name={artist.name} size={64} className="artist-card-avatar" />
                    <h3>{artist.name}</h3>
                    <p className="muted small">{[...artist.categories].join(" · ")}</p>
                    <div className="artist-card-stats">
                      <span><strong>{artist.count}</strong> {artist.count === 1 ? "work" : "works"}</span>
                      <span><strong>{artist.likes}</strong> likes</span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= SPOTLIGHT ================= */}
      {spotlight && (
        <section className="section section-alt">
          <div className="container">
            <Reveal>
              <Link to={`/artworks/${spotlight._id}`} className="spotlight">
                <div className="spotlight-img">
                  <ArtImage src={spotlight.imageURL} alt={spotlight.title} />
                </div>
                <div className="spotlight-text">
                  <span className="eyebrow">Most loved artwork</span>
                  <h2>{spotlight.title}</h2>
                  <p className="muted">
                    by {spotlight.artistName} · {spotlight.medium}
                  </p>
                  <p className="spotlight-desc">{spotlight.description}</p>
                  <div className="spotlight-meta">
                    <span>♥ {spotlight.likes} likes</span>
                    {spotlight.price ? <span>${spotlight.price}</span> : null}
                  </div>
                  <span className="btn-primary">See the artwork →</span>
                </div>
              </Link>
            </Reveal>
          </div>
        </section>
      )}

      {/* ================= HOW IT WORKS ================= */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">How it works</span>
            <h2>From studio to spotlight in three steps</h2>
          </div>
          <div className="grid grid-3 how-steps">
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 120}>
                <div className="card step-card">
                  <span className="step-icon">{s.icon}</span>
                  <span className="step-num">0{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p className="muted">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="section">
        <div className="container">
          <Reveal>
            <div className="cta-band">
              <div>
                <h2>Ready to share your work?</h2>
                <p>Join Artify free and put your art in front of people who love it.</p>
              </div>
              <Link to={user ? "/add-artwork" : "/register"} className="btn-light btn-lg">
                {user ? "Add an artwork" : "Create free account"}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

export default Home;
