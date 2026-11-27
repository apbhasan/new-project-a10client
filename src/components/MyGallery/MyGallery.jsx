import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useAuth } from "../../contexts/AuthContext";
import { deleteArtwork, getArtworks, updateArtwork, CATEGORIES } from "../../api";
import ArtworkCard from "../shared/ArtworkCard";
import Loader from "../shared/Loader";

const MyGallery = () => {
  const { user } = useAuth();
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const email = user?.email;

  const fetchMyArt = useCallback(() => {
    if (!email) return;
    getArtworks({ email })
      .then((data) => setArtworks(data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [email]);

  useEffect(() => {
    fetchMyArt();
  }, [fetchMyArt]);

  const handleDelete = (id) => {
    Swal.fire({
      title: "Delete this artwork?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete it",
    }).then((result) => {
      if (!result.isConfirmed) return;
      deleteArtwork(id)
        .then(() => {
          toast.success("Artwork deleted");
          fetchMyArt();
        })
        .catch((err) => toast.error(err.message));
    });
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    const form = e.target;
    const updated = {
      imageURL: form.imageURL.value.trim(),
      title: form.title.value.trim(),
      category: form.category.value,
      medium: form.medium.value.trim(),
      description: form.description.value.trim(),
      price: form.price.value,
      visibility: form.visibility.value,
    };

    updateArtwork(editing._id, updated)
      .then(() => {
        toast.success("Artwork updated");
        setEditing(null);
        fetchMyArt();
      })
      .catch((err) => toast.error(err.message));
  };

  if (loading) return <Loader />;

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <h2>My Gallery</h2>
          <p>Your uploaded artworks with options to update and delete.</p>
        </div>

        {artworks.length === 0 ? (
          <div className="empty-state">
            <p>You have not added any artworks yet.</p>
            <Link to="/add-artwork" className="btn-primary">
              Add your first artwork
            </Link>
          </div>
        ) : (
          <div className="grid grid-3">
            {artworks.map((art) => (
              <ArtworkCard art={art} key={art._id}>
                <p className="muted small">Visibility: {art.visibility}</p>
                <div className="card-actions">
                  <button className="btn-outline" onClick={() => setEditing(art)}>
                    Update
                  </button>
                  <button className="btn-danger" onClick={() => handleDelete(art._id)}>
                    Delete
                  </button>
                </div>
              </ArtworkCard>
            ))}
          </div>
        )}

        {editing && createPortal(
          <div className="art-modal-backdrop" onClick={() => setEditing(null)}>
            <div className="art-modal" onClick={(e) => e.stopPropagation()}>
              <h3>Edit Artwork</h3>

              <form onSubmit={handleUpdate} className="form">
                <div className="form-row">
                  <label>Image URL</label>
                  <input name="imageURL" type="url" defaultValue={editing.imageURL} required />
                </div>
                <div className="form-row">
                  <label>Title</label>
                  <input name="title" defaultValue={editing.title} required />
                </div>
                <div className="form-row grid-2">
                  <div className="form-row">
                    <label>Category</label>
                    <select name="category" defaultValue={editing.category}>
                      {[...new Set([...CATEGORIES, editing.category])].map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-row">
                    <label>Medium / Tools</label>
                    <input name="medium" defaultValue={editing.medium} required />
                  </div>
                </div>
                <div className="form-row">
                  <label>Description</label>
                  <textarea name="description" defaultValue={editing.description} rows="3" required />
                </div>
                <div className="form-row grid-2">
                  <div className="form-row">
                    <label>Price in $</label>
                    <input name="price" type="number" min="0" step="0.01" defaultValue={editing.price ?? ""} />
                  </div>
                  <div className="form-row">
                    <label>Visibility</label>
                    <select name="visibility" defaultValue={editing.visibility}>
                      <option value="Public">Public</option>
                      <option value="Private">Private</option>
                    </select>
                  </div>
                </div>

                <div className="modal-actions">
                  <button className="btn-outline" type="button" onClick={() => setEditing(null)}>
                    Cancel
                  </button>
                  <button className="btn-primary" type="submit">
                    Save changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        , document.body)}
      </div>
    </section>
  );
};

export default MyGallery;
