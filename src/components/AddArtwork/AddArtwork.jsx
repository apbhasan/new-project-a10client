import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../contexts/AuthContext";
import { addArtwork, CATEGORIES } from "../../api";
import ArtImage from "../shared/ArtImage";

const AddArtwork = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;

    const newArt = {
      imageURL: form.imageURL.value.trim(),
      title: form.title.value.trim(),
      category: form.category.value,
      medium: form.medium.value.trim(),
      description: form.description.value.trim(),
      dimensions: form.dimensions.value.trim(),
      price: form.price.value,
      visibility: form.visibility.value,
      artistName: user?.displayName || "Unknown artist",
      artistPhoto: user?.photoURL || "",
      userEmail: user?.email,
    };

    setSaving(true);
    try {
      await addArtwork(newArt);
      toast.success("Artwork added successfully!");
      form.reset();
      setPreview("");
      navigate("/my-gallery");
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="section">
      <div className="container narrow">
        <div className="section-header">
          <h2>Add New Artwork</h2>
          <p>Share your creation with the community.</p>
        </div>

        <form className="form card" onSubmit={handleSubmit}>
          <div className="form-row">
            <label htmlFor="imageURL">Image URL</label>
            <input
              id="imageURL"
              name="imageURL"
              type="url"
              placeholder="https://..."
              onBlur={(e) => setPreview(e.target.value.trim())}
              required
            />
            {preview && <ArtImage src={preview} alt="Preview" className="form-preview" />}
          </div>

          <div className="form-row">
            <label htmlFor="title">Title</label>
            <input id="title" name="title" required />
          </div>

          <div className="form-row grid-2">
            <div className="form-row">
              <label htmlFor="category">Category</label>
              <select id="category" name="category" defaultValue="Painting" required>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label htmlFor="medium">Medium / Tools</label>
              <input id="medium" name="medium" placeholder="Oil, Procreate, Blender..." required />
            </div>
          </div>

          <div className="form-row">
            <label htmlFor="description">Description</label>
            <textarea id="description" name="description" rows="3" required />
          </div>

          <div className="form-row grid-2">
            <div className="form-row">
              <label htmlFor="dimensions">Dimensions (optional)</label>
              <input id="dimensions" name="dimensions" placeholder="24x36 in" />
            </div>
            <div className="form-row">
              <label htmlFor="price">Price in $ (optional)</label>
              <input id="price" name="price" type="number" min="0" step="0.01" />
            </div>
          </div>

          <div className="form-row">
            <label htmlFor="visibility">Visibility</label>
            <select id="visibility" name="visibility" defaultValue="Public">
              <option value="Public">Public</option>
              <option value="Private">Private</option>
            </select>
          </div>

          <div className="form-row grid-2">
            <div className="form-row">
              <label>Artist name</label>
              <input value={user?.displayName || ""} readOnly />
            </div>
            <div className="form-row">
              <label>Email</label>
              <input value={user?.email || ""} readOnly />
            </div>
          </div>

          <button className="btn-primary full" type="submit" disabled={saving}>
            {saving ? "Saving..." : "Add Artwork"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default AddArtwork;
