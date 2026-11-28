import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { mockDocuments } from '@/mock/documents';
import KpiCard from '@/components/KpiCard';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import EsitoBadge from '@/components/EsitoBadge';
import DocumentTypeBadge from '@/components/DocumentTypeBadge';
import ConfidenceBar from '@/components/ConfidenceBar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { FileText, CheckCircle, AlertTriangle, XCircle, ArrowRight } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from 'recharts';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => setLoading(false), 300);
  }, []);

  // Calculate all metrics from mock data
  const metrics = useMemo(() => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Filter documents by period
    const last30Days = mockDocuments.filter(
      (doc) => new Date(doc.dataElaborazione) >= thirtyDaysAgo
    );
    const previous30Days = mockDocuments.filter(
      (doc) =>
        new Date(doc.dataElaborazione) >= sixtyDaysAgo &&
        new Date(doc.dataElaborazione) < thirtyDaysAgo
    );

    // KPI calculations
    const totalDocs = last30Days.length;
    const previousTotal = previous30Days.length;
    const totalDelta = previousTotal > 0 ? ((totalDocs - previousTotal) / previousTotal) * 100 : 0;

    const okDocs = last30Days.filter((doc) => doc.esitoGlobale === 'ok').length;
    const okRate = totalDocs > 0 ? (okDocs / totalDocs) * 100 : 0;
    const previousOkDocs = previous30Days.filter((doc) => doc.esitoGlobale === 'ok').length;
    const previousOkRate = previousTotal > 0 ? (previousOkDocs / previousTotal) * 100 : 0;
    const okRateDelta = okRate - previousOkRate;

    const warningDocs = last30Days.filter((doc) => doc.esitoGlobale === 'warning').length;
    const failedDocs = last30Days.filter((doc) => doc.esitoGlobale === 'failed').length;

    // Daily volumes for sparkline (last 30 days)
    const dailyVolumes: number[] = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      const count = last30Days.filter(
        (doc) => doc.dataElaborazione.split('T')[0] === dateStr
      ).length;
      dailyVolumes.push(count);
    }

    // Trend data for volumes chart (last 30 days)
    const trendData = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      const dayDocs = last30Days.filter(
        (doc) => doc.dataElaborazione.split('T')[0] === dateStr
      );
      const ok = dayDocs.filter((doc) => doc.esitoGlobale === 'ok').length;
      const warning = dayDocs.filter((doc) => doc.esitoGlobale === 'warning').length;
      const failed = dayDocs.filter((doc) => doc.esitoGlobale === 'failed').length;
      const total = dayDocs.length;
      const okRateDay = total > 0 ? (ok / total) * 100 : 0;

      trendData.push({
        date: date.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' }),
        ok,
        warning,
        failed,
        okRate: okRateDay,
      });
    }

    // Outcomes by document type
    const ecCapitale = mockDocuments.filter((doc) => doc.tipo === 'ec_capitale');
    const ecScalare = mockDocuments.filter((doc) => doc.tipo === 'ec_scalare');

    const typeOutcomes = [
      {
        type: 'EC Capitale',
        ok: ecCapitale.filter((doc) => doc.esitoGlobale === 'ok').length,
        warning: ecCapitale.filter((doc) => doc.esitoGlobale === 'warning').length,
        failed: ecCapitale.filter((doc) => doc.esitoGlobale === 'failed').length,
      },
      {
        type: 'EC Scalare',
        ok: ecScalare.filter((doc) => doc.esitoGlobale === 'ok').length,
        warning: ecScalare.filter((doc) => doc.esitoGlobale === 'warning').length,
        failed: ecScalare.filter((doc) => doc.esitoGlobale === 'failed').length,
      },
    ];

    // Top failing rules
    const ruleFailures: Record<string, { label: string; count: number }> = {};
    mockDocuments.forEach((doc) => {
      doc.rules?.forEach((rule) => {
        if (rule.esito === 'failed') {
          if (!ruleFailures[rule.id]) {
            ruleFailures[rule.id] = { label: rule.label, count: 0 };
          }
          ruleFailures[rule.id].count++;
        }
      });
    });

    const topFailingRules = Object.entries(ruleFailures)
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const totalFailures = topFailingRules.reduce((sum, rule) => sum + rule.count, 0);

    // Confidence distribution
    const confidenceRanges = [
      { range: '0.85-0.89', min: 0.85, max: 0.89, count: 0, color: '#ef4444' },
      { range: '0.90-0.94', min: 0.9, max: 0.94, count: 0, color: '#f59e0b' },
      { range: '0.95-0.99', min: 0.95, max: 0.99, count: 0, color: '#10b981' },
      { range: '1.00', min: 1.0, max: 1.0, count: 0, color: '#059669' },
    ];

    mockDocuments.forEach((doc) => {
      const conf = doc.docuflowConfidence;
      for (const range of confidenceRanges) {
        if (conf >= range.min && conf <= range.max) {
          range.count++;
          break;
        }
      }
    });

    const avgConfidence =
      mockDocuments.reduce((sum, doc) => sum + doc.docuflowConfidence, 0) /
      mockDocuments.length;

    // Recent documents (last 8)
    const recentDocs = [...mockDocuments]
      .sort((a, b) => new Date(b.dataElaborazione).getTime() - new Date(a.dataElaborazione).getTime())
      .slice(0, 8);

    return {
      totalDocs,
      totalDelta,
      okRate,
      okRateDelta,
      warningDocs,
      failedDocs,
      dailyVolumes,
      trendData,
      typeOutcomes,
      topFailingRules,
      totalFailures,
      confidenceRanges,
      avgConfidence,
      recentDocs,
    };
  }, []);

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <LoadingSkeleton key={i} type="card" />
          ))}
        </div>
        <div className="grid grid-cols-5 gap-6">
          <div className="col-span-3">
            <LoadingSkeleton type="chart" />
          </div>
          <div className="col-span-2">
            <LoadingSkeleton type="chart" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6">
          <LoadingSkeleton type="table" />
          <LoadingSkeleton type="chart" />
        </div>
        <LoadingSkeleton type="table" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-6">
        <KpiCard
          label="Documenti Elaborati"
          value={metrics.totalDocs}
          delta={{
            value: Math.round(metrics.totalDelta * 10) / 10,
            isPositive: metrics.totalDelta >= 0,
          }}
          icon={<FileText className="w-5 h-5" />}
          trend={metrics.dailyVolumes}
        />
        <KpiCard
          label="Tasso di Successo"
          value={`${metrics.okRate.toFixed(1)}%`}
          delta={{
            value: Math.round(metrics.okRateDelta * 10) / 10,
            isPositive: metrics.okRateDelta >= 0,
          }}
          icon={<CheckCircle className="w-5 h-5 text-emerald-500" />}
        />
        <KpiCard
          label="Documenti con Avvisi"
          value={metrics.warningDocs}
          icon={<AlertTriangle className="w-5 h-5 text-amber-500" />}
        />
        <KpiCard
          label="Documenti Non Conformi"
          value={metrics.failedDocs}
          icon={<XCircle className="w-5 h-5 text-rose-500" />}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-5 gap-6">
        {/* Volumes & Outcomes Trend */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Volumi di Elaborazione e Tasso di Successo (Ultimi 30 Giorni)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={metrics.trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 12 }}
                  stroke="#2563eb"
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar yAxisId="left" dataKey="ok" stackId="a" fill="#10b981" name="OK" />
                <Bar yAxisId="left" dataKey="warning" stackId="a" fill="#f59e0b" name="Warning" />
                <Bar yAxisId="left" dataKey="failed" stackId="a" fill="#ef4444" name="Non Conformi" />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="okRate"
                  stroke="#2563eb"
                  strokeWidth={2}
                  name="OK Rate %"
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Outcomes by Document Type */}
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Esiti per Tipo di Documento</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={metrics.typeOutcomes} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis dataKey="type" type="category" tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                  }}
                  formatter={(value: any, name: any, props: any) => {
                    if (value === undefined || typeof value !== 'number') return ['', name];
                    const total = props.payload.ok + props.payload.warning + props.payload.failed;
                    const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
                    return [`${value} (${percentage}%)`, name];
                  }}
                />
                <Legend />
                <Bar dataKey="ok" stackId="a" fill="#10b981" name="OK" />
                <Bar dataKey="warning" stackId="a" fill="#f59e0b" name="Warning" />
                <Bar dataKey="failed" stackId="a" fill="#ef4444" name="Non Conformi" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-2 gap-6">
        {/* Top Failing Rules */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Non Conformità Più Comuni</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID Regola</TableHead>
                  <TableHead>Etichetta</TableHead>
                  <TableHead className="text-right">Non Conformi</TableHead>
                  <TableHead className="text-right">% del Totale</TableHead>
                  <TableHead className="w-24"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {metrics.topFailingRules.map((rule) => {
                  const percentage =
                    metrics.totalFailures > 0
                      ? (rule.count / metrics.totalFailures) * 100
                      : 0;
                  return (
                    <TableRow key={rule.id}>
                      <TableCell>
                        <Link
                          to="/regole"
                          className="text-blue-600 hover:text-blue-800 font-mono text-sm"
                        >
                          {rule.id}
                        </Link>
                      </TableCell>
                      <TableCell className="text-sm">{rule.label}</TableCell>
                      <TableCell className="text-right font-medium">{rule.count}</TableCell>
                      <TableCell className="text-right text-sm text-slate-600">
                        {percentage.toFixed(1)}%
                      </TableCell>
                      <TableCell>
                        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-rose-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Confidence Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Distribuzione Confidenza Estrazione
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={metrics.confidenceRanges}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="range" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                  }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white p-3 border border-slate-200 rounded-lg shadow-sm">
                          <p className="text-sm font-medium">{payload[0].payload.range}</p>
                          <p className="text-sm text-slate-600">
                            Documenti: {payload[0].value}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            Confidence reported by IBM Docuflow-AI engine
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="count" name="Documenti">
                  {metrics.confidenceRanges.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-4 text-center text-sm text-slate-600">
              Confidenza media: <span className="font-semibold">{metrics.avgConfidence.toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Documents */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg font-semibold">Elaborati di Recente</CardTitle>
          <Link to="/documenti">
            <Button variant="ghost" size="sm" className="gap-2">
              Vedi tutti i documenti
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Nome File</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Periodo</TableHead>
                <TableHead>Data Elaborazione</TableHead>
                <TableHead>Confidenza</TableHead>
                <TableHead>Esito</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {metrics.recentDocs.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell>
                    <Link
                      to={`/documenti/${doc.id}`}
                      className="text-blue-600 hover:text-blue-800 font-mono text-sm"
                    >
                      {doc.id.slice(0, 8)}
                    </Link>
                  </TableCell>
                  <TableCell className="max-w-xs truncate text-sm">{doc.filename}</TableCell>
                  <TableCell>
                    <DocumentTypeBadge tipo={doc.tipo} />
                  </TableCell>
                  <TableCell className="text-sm">{doc.periodo}</TableCell>
                  <TableCell className="text-sm">{formatDate(doc.dataElaborazione)}</TableCell>
                  <TableCell>
                    <div className="w-24">
                      <ConfidenceBar confidence={doc.docuflowConfidence} />
                    </div>
                  </TableCell>
                  <TableCell>
                    <EsitoBadge esito={doc.esitoGlobale || 'not_applicable'} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

// Made with Bob
