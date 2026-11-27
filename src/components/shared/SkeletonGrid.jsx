// Shimmering placeholder cards shown while artworks load.
const SkeletonGrid = ({ count = 6 }) => (
  <div className="grid grid-3" aria-busy="true" aria-label="Loading artworks">
    {Array.from({ length: count }).map((_, i) => (
      <div className="card artwork-card skeleton-card" key={i}>
        <div className="skeleton skeleton-img" />
        <div className="card-body">
          <div className="skeleton skeleton-line w-70" />
          <div className="skeleton skeleton-line w-50" />
          <div className="skeleton skeleton-line w-30" />
        </div>
      </div>
    ))}
  </div>
);

export default SkeletonGrid;
