const outcomeOptions = ['Tutti', 'OK', 'KO', 'Da verificare'] as const;

export type OutcomeFilterValue = (typeof outcomeOptions)[number];

interface OutcomeFilterProps {
  value: OutcomeFilterValue;
  onValueChange: (value: OutcomeFilterValue) => void;
}

export default function OutcomeFilter({ value, onValueChange }: OutcomeFilterProps) {
  return (
    <div>
      <label htmlFor="outcome-filter" className="sr-only">Esito</label>
      <select
        id="outcome-filter"
        value={value}
        onChange={(event) => {
          const option = outcomeOptions.find((item) => item === event.target.value);
          if (option) onValueChange(option);
          else event.currentTarget.value = value;
        }}
        className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2"
      >
        {outcomeOptions.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </div>
  );
}
