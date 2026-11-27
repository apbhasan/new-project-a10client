import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../contexts/AuthContext";
import { addFavorite, getArtwork, getArtworks, hasLiked, likeArtwork, setLiked } from "../../api";
import ArtImage from "../shared/ArtImage";
import Avatar from "../shared/Avatar";
import ArtworkCard from "../shared/ArtworkCard";
import Loader from "../shared/Loader";

const Lightbox = ({ art, onClose }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={art.title} onClick={onClose}>
      <button className="lightbox-close" onClick={onClose} aria-label="Close">
        ✕
      </button>
      <ArtImage src={art.imageURL} alt={art.title} onClick={(e) => e.stopPropagation()} />
      <p className="lightbox-caption">
        {art.title} <span>· {art.artistName}</span>
      </p>
    </div>,
    document.body
  );
};

const ArtworkDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [art, setArt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [moreByArtist, setMoreByArtist] = useState([]);
  const [artistCount, setArtistCount] = useState(0);
  const [liked, setLikedState] = useState(hasLiked(id));
  const [busy, setBusy] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [pop, setPop] = useState(false);

  useEffect(() => {
    getArtwork(id)
      .then(setArt)
      .catch(() => setArt(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!art?.userEmail) return;
    getArtworks({ email: art.userEmail })
      .then((list) => {
        const visible = list.filter((a) => a.visibility === "Public");
        setArtistCount(visible.length);
        setMoreByArtist(visible.filter((a) => a._id !== art._id).slice(0, 3));
      })
      .catch((err) => console.error(err));
  }, [art?._id, art?.userEmail]);

  const requireLogin = (message) => {
    toast.info(message);
    navigate("/login", { state: { from: location } });
  };

  const handleLike = async () => {
    if (!user) return requireLogin("Log in to like artworks");
    setBusy(true);
    try {
      const action = liked ? "dec" : "inc";
      const { likes } = await likeArtwork(id, action);
      setArt((prev) => ({ ...prev, likes }));
      setLiked(id, !liked);
      setLikedState(!liked);
      if (!liked) {
        setPop(true);
        setTimeout(() => setPop(false), 600);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleFavorite = async () => {
    if (!user?.email) return requireLogin("Log in to save favorites");
    try {
      const res = await addFavorite({ artworkId: art._id, userEmail: user.email, artworkSnapshot: art });
      if (res?.alreadyExists) toast.info("Already in your favorites");
      else toast.success("Saved to favorites");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: art.title, text: `${art.title} by ${art.artistName} on Artify`, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied to clipboard");
      }
    } catch {
      /* share sheet closed */
    }
  };

  if (loading) return <Loader />;

  if (!art) {
    return (
      <div className="center-page column">
        <span className="empty-icon">🖼</span>
        <h2>Artwork not found</h2>
        <p className="muted">It may have been removed by the artist.</p>
        <Link to="/explore" className="btn-primary">
          Back to the gallery
        </Link>
      </div>
    );
  }

  const artistLink = art.userEmail ? `/artists/${encodeURIComponent(art.userEmail)}` : null;

  return (
    <section className="section details-section">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/explore">Gallery</Link>
          <span>/</span>
          <Link to={`/explore?category=${encodeURIComponent(art.category)}`}>{art.category}</Link>
          <span>/</span>
          <span className="current">{art.title}</span>
        </nav>

        <div className="art-details">
          <button className="art-details-image" onClick={() => setZoom(true)} aria-label="View full screen">
            <ArtImage src={art.imageURL} alt={art.title} />
            <span className="zoom-hint">⤢ View full screen</span>
          </button>

          <div className="art-details-info">
            <span className="card-badge static">{art.category}</span>
            <h1>{art.title}</h1>
            <p className="muted">{art.medium}</p>

            {art.price ? <p className="details-price">${art.price}</p> : null}

            <p className="art-description">{art.description}</p>

            <div className="art-meta">
              {art.dimensions && (
                <p>
                  <strong>Dimensions</strong> {art.dimensions}
                </p>
              )}
              <p>
                <strong>Likes</strong> {art.likes || 0}
              </p>
              <p>
                <strong>Visibility</strong> {art.visibility}
              </p>
              {art.createdAt && (
                <p>
                  <strong>Added</strong>{" "}
                  {new Date(art.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                </p>
              )}
            </div>

            <div className="art-actions">
              <button
                className={`like-btn${liked ? " liked" : ""}${pop ? " pop" : ""}`}
                onClick={handleLike}
                disabled={busy}
                aria-pressed={liked}
              >
                <span className="heart">{liked ? "♥" : "♡"}</span> {liked ? "Liked" : "Like"} · {art.likes || 0}
              </button>
              <button className="btn-outline" onClick={handleFavorite}>
                ☆ Save to favorites
              </button>
              <button className="icon-btn" onClick={handleShare} aria-label="Share" title="Share">
                ↗
              </button>
            </div>

            <div className="card artist-strip">
              <Avatar src={art.artistPhoto} name={art.artistName} size={52} />
              <div className="artist-strip-text">
                <p className="artist-name">{art.artistName || "Unknown Artist"}</p>
                <p className="muted small">
                  {artistCount} public {artistCount === 1 ? "artwork" : "artworks"} on Artify
                </p>
              </div>
              {artistLink && (
                <Link to={artistLink} className="btn-ghost">
                  View profile →
                </Link>
              )}
            </div>
          </div>
        </div>

        {moreByArtist.length > 0 && (
          <div className="more-by">
            <div className="section-header split">
              <h2>More by {art.artistName}</h2>
              {artistLink && (
                <Link to={artistLink} className="btn-ghost">
                  See all →
                </Link>
              )}
            </div>
            <div className="grid grid-3">
              {moreByArtist.map((a, i) => (
                <ArtworkCard art={a} key={a._id} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>

      {zoom && <Lightbox art={art} onClose={() => setZoom(false)} />}
    </section>
  );
};

export default ArtworkDetails;
