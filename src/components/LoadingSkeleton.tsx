interface LoadingSkeletonProps {
  type: 'card' | 'table' | 'chart';
}

const LoadingSkeleton = ({ type }: LoadingSkeletonProps) => {
  if (type === 'card') {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6 animate-pulse">
        <div className="flex items-start justify-between mb-4">
          <div className="h-4 bg-slate-200 rounded w-24"></div>
          <div className="h-5 w-5 bg-slate-200 rounded"></div>
        </div>
        <div className="h-8 bg-slate-200 rounded w-32 mb-2"></div>
        <div className="h-4 bg-slate-200 rounded w-20"></div>
      </div>
    );
  }

  if (type === 'table') {
    return (
      <div className="bg-white rounded-xl shadow-sm overflow-hidden animate-pulse">
        <div className="p-4 border-b border-slate-200">
          <div className="h-4 bg-slate-200 rounded w-full"></div>
        </div>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="p-4 border-b border-slate-200 last:border-b-0">
            <div className="flex items-center gap-4">
              <div className="h-4 bg-slate-200 rounded flex-1"></div>
              <div className="h-4 bg-slate-200 rounded w-24"></div>
              <div className="h-4 bg-slate-200 rounded w-20"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'chart') {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6 animate-pulse">
        <div className="h-4 bg-slate-200 rounded w-32 mb-6"></div>
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex items-end gap-2" style={{ height: '120px' }}>
              {[...Array(7)].map((_, j) => (
                <div
                  key={j}
                  className="flex-1 bg-slate-200 rounded-t"
                  style={{ height: `${Math.random() * 80 + 20}%` }}
                ></div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
};

export default LoadingSkeleton;

// Made with Bob
