import { Link } from "react-router-dom";
import ArtImage from "./ArtImage";
import Avatar from "./Avatar";

const ArtworkCard = ({ art, children, index = 0 }) => (
  <article className="card artwork-card" style={{ "--i": index % 6 }}>
    <Link to={`/artworks/${art._id}`} className="card-img-link" aria-label={`View ${art.title}`}>
      <ArtImage src={art.imageURL} alt={art.title} className="card-img" />
      <span className="card-badge">{art.category}</span>
      <span className="card-likes">♥ {art.likes || 0}</span>
      <span className="card-overlay">
        <span className="card-overlay-btn">View artwork →</span>
      </span>
    </Link>
    <div className="card-body">
      <h3 className="card-title">{art.title}</h3>
      <div className="card-artist">
        <Avatar src={art.artistPhoto} name={art.artistName} size={26} />
        {art.userEmail ? (
          <Link to={`/artists/${encodeURIComponent(art.userEmail)}`} className="card-artist-name">
            {art.artistName || "Unknown artist"}
          </Link>
        ) : (
          <span className="card-artist-name">{art.artistName || "Unknown artist"}</span>
        )}
      </div>
      <div className="card-meta">
        <span className="muted small">{art.medium}</span>
        {art.price ? <span className="price">${art.price}</span> : null}
      </div>
      {children}
    </div>
  </article>
);

export default ArtworkCard;
