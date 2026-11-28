import type { TipoDocumento } from '@/lib/types';

interface DocumentTypeBadgeProps {
  tipo: TipoDocumento;
}

const DocumentTypeBadge = ({ tipo }: DocumentTypeBadgeProps) => {
  const config = {
    ec_capitale: {
      label: 'EC Capitale',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    ec_scalare: {
      label: 'EC Scalare',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
    },
  };

  const { label, bgColor, textColor } = config[tipo];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${bgColor} ${textColor}`}
    >
      {label}
    </span>
  );
};

export default DocumentTypeBadge;

// Made with Bob
