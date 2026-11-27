import SkeletonGrid from "./SkeletonGrid";

const Loader = ({ grid = false }) =>
  grid ? (
    <SkeletonGrid />
  ) : (
    <div className="center-page">
      <div className="spinner"></div>
    </div>
  );

export default Loader;
