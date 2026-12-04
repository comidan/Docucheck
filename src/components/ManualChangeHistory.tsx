import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { ManualChange } from '@/lib/types';

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return timestamp;
  return `${date.toLocaleString('it-IT', {
    timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  })} UTC`;
}

export default function ManualChangeHistory({ changes = [] }: { changes?: ManualChange[] }) {
  const sortedChanges = [...changes].sort((a, b) => {
    const timeA = Date.parse(a.timestamp);
    const timeB = Date.parse(b.timestamp);
    return (Number.isNaN(timeB) ? -Infinity : timeB) - (Number.isNaN(timeA) ? -Infinity : timeA);
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Storico Modifiche Manuali</CardTitle>
      </CardHeader>
      <CardContent>
        {sortedChanges.length === 0 ? (
          <p className="text-sm text-slate-500">Nessuna modifica manuale apportata a questo documento</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Data/Ora</TableHead>
                <TableHead scope="col">Operatore</TableHead>
                <TableHead scope="col">Esito Precedente</TableHead>
                <TableHead scope="col">Esito Nuovo</TableHead>
                <TableHead scope="col">Motivo Selezionato</TableHead>
                <TableHead scope="col">Testo Libero</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedChanges.map((change, index) => (
                <TableRow key={index}>
                  <TableCell>{formatTimestamp(change.timestamp)}</TableCell>
                  <TableCell>{change.autore?.trim() ? change.autore : 'N/D'}</TableCell>
                  <TableCell>{change.esitoPrecedente}</TableCell>
                  <TableCell>{change.esitoNuovo}</TableCell>
                  <TableCell className="whitespace-pre-wrap break-words">{change.motivo}</TableCell>
                  <TableCell className="whitespace-pre-wrap break-all">{change.testoLibero}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
