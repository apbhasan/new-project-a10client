import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getArtworks } from "../../api";
import { useAuth } from "../../contexts/AuthContext";
import ArtImage from "../shared/ArtImage";
import ArtworkCard from "../shared/ArtworkCard";
import Avatar from "../shared/Avatar";
import CountUp from "../shared/CountUp";
import SkeletonGrid from "../shared/SkeletonGrid";

// Public profile for one artist: cover, stats and their public artworks.
const ArtistPage = () => {
  const { email } = useParams();
  const { user } = useAuth();
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getArtworks({ email })
      .then((data) => setArtworks((data || []).filter((a) => a.visibility === "Public")))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [email]);

  const isMe = user?.email === email;
  const first = artworks[0];
  const name = first?.artistName || (isMe ? user.displayName : null) || email.split("@")[0];
  const photo = first?.artistPhoto || (isMe ? user.photoURL : "");

  const stats = useMemo(
    () => ({
      likes: artworks.reduce((s, a) => s + (a.likes || 0), 0),
      categories: [...new Set(artworks.map((a) => a.category))],
      top: [...artworks].sort((a, b) => (b.likes || 0) - (a.likes || 0))[0],
    }),
    [artworks]
  );

  return (
    <div className="artist-page">
      <div className="artist-hero">
        {stats.top ? <ArtImage src={stats.top.imageURL} alt="" className="artist-hero-bg" /> : null}
        <div className="artist-hero-shade" />
        <div className="container artist-hero-inner">
          <Avatar src={photo} name={name} size={104} className="artist-hero-avatar" />
          <div>
            <span className="eyebrow light">Artist</span>
            <h1>{loading ? <span className="skeleton name-skeleton" /> : name}</h1>
            <p>{loading ? " " : stats.categories.length ? stats.categories.join(" · ") : "Artify member"}</p>
          </div>
          {isMe && (
            <Link to="/add-artwork" className="btn-light">
              + Add artwork
            </Link>
          )}
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="stats-row compact">
            <div className="stat-card">
              <h3><CountUp value={artworks.length} /></h3>
              <p>Public works</p>
            </div>
            <div className="stat-card">
              <h3><CountUp value={stats.likes} /></h3>
              <p>Total likes</p>
            </div>
            <div className="stat-card">
              <h3><CountUp value={stats.categories.length} /></h3>
              <p>Categories</p>
            </div>
          </div>

          {loading ? (
            <SkeletonGrid count={3} />
          ) : artworks.length ? (
            <div className="grid grid-3 stagger">
              {artworks.map((art, i) => (
                <ArtworkCard art={art} key={art._id} index={i} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">🎨</span>
              <p>No public artworks yet.</p>
              {isMe ? (
                <Link to="/add-artwork" className="btn-primary">
                  Share your first piece
                </Link>
              ) : (
                <Link to="/explore" className="btn-outline">
                  Explore the gallery
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default ArtistPage;
