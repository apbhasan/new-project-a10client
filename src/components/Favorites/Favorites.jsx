import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../contexts/AuthContext";
import { getFavorites, removeFavorite } from "../../api";
import ArtworkCard from "../shared/ArtworkCard";
import Loader from "../shared/Loader";

const Favorites = () => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const email = user?.email;

  const fetchFavorites = useCallback(() => {
    if (!email) return;
    getFavorites(email)
      .then((data) => setFavorites(data || []))
      .catch((err) => {
        console.error(err);
        toast.error("Failed to load favorites");
      })
      .finally(() => setLoading(false));
  }, [email]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const handleRemove = (id) => {
    removeFavorite(id)
      .then(() => {
        toast.success("Removed from favorites");
        setFavorites((prev) => prev.filter((f) => f._id !== id));
      })
      .catch((err) => toast.error(err.message));
  };

  if (loading) return <Loader />;

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <h2>My Favorites</h2>
          <p className="muted">The artworks you&apos;ve saved across Artify.</p>
        </div>

        {favorites.length === 0 ? (
          <div className="empty-state">
            <p>You haven&apos;t added any favorites yet.</p>
            <Link to="/explore" className="btn-primary">
              Find artworks you love
            </Link>
          </div>
        ) : (
          <div className="grid grid-3">
            {favorites.map((fav) => {
              const art = { ...(fav.artworkSnapshot || {}), _id: fav.artworkId };
              return (
                <ArtworkCard art={art} key={fav._id}>
                  <div className="card-actions">
                    <Link to={`/artworks/${fav.artworkId}`} className="btn-outline">
                      View Details
                    </Link>
                    <button onClick={() => handleRemove(fav._id)} className="btn-danger">
                      Remove
                    </button>
                  </div>
                </ArtworkCard>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default Favorites;
