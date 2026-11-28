interface ConfidenceBarProps {
  confidence: number; // 0-1
  showLabel?: boolean;
}

const ConfidenceBar = ({ confidence, showLabel = false }: ConfidenceBarProps) => {
  const percentage = Math.round(confidence * 100);
  
  // Determine color based on confidence level
  const getColor = () => {
    if (confidence < 0.7) return 'bg-rose-500';
    if (confidence < 0.9) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full ${getColor()} transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-slate-600 min-w-[3rem] text-right">
          {percentage}%
        </span>
      )}
    </div>
  );
};

export default ConfidenceBar;

// Made with Bob
