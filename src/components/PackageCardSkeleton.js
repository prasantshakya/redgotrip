import React from 'react';

const PackageCardSkeleton = () => {
  return (
    <div className="package-card skeleton">
      <div className="package-image-wrapper">
        <div className="skeleton-image"></div>
      </div>
      <div className="package-content">
        <div className="skeleton-title"></div>
        <div className="skeleton-rating"></div>
        <div className="skeleton-destinations"></div>
        <div className="skeleton-inclusions"></div>
        <div className="skeleton-footer"></div>
      </div>
    </div>
  );
};

export default PackageCardSkeleton;