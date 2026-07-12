'use client';

import { useEffect, useState, useCallback } from 'react';
import BarChart from '@/components/bar-chart';
import Top10Cards from '@/components/top10-cards';
import UnidadDetailPanel from '@/components/dep-detail-panel';
import FilterPanel, { getInitialFilters } from '@/components/filter-panel';
import type { ActiveFilters } from '@/components/filter-panel';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  FileText, Building2, Clock, Users, TrendingUp, CalendarDays,
  CheckCircle, XCircle, AlertTriangle, BarChart3, List, Mail, Filter,
} from 'lucide-react';

interface Summary {
  total_registros: number;
  fecha_min: string;
  fecha_max: string;
  promedio_dias: number;
  mediana_dias: number;
  max_dias: number;
  gestion_exitosa: number;
  sin_iniciar: number;
  cumple: number;
  no_cumple: number;
  vencidos: number;
  dentro_termino: number;
  fuera_termino: number;
  pct_gestion: number;
  pct_cumple: number;
}

interface ChartData { nombre: string; cantidad: number; }

interface DetalleUnidad {
  nombre: string;
  radicados: number;
  prom_dias: number;
  max_dias: number;
  gestion_exitosa: number;
  sin_iniciar: number;
  cumple: number;
  no_cumple: number;
  funcionarios: { nombre: string; radicados: number; prom_dias: number; max_dias: number }[];
  firmantes: { nombre: string; cantidad: number }[];
}

interface Top10Item {
  dependencia: string;
  radicados: number;
  prom_dias: number;
  vencidos: number;
  pct_vencidos: number;
}

interface Data {
  summary: Summary;
  detalle_unidad: DetalleUnidad | null;
  top10_dependencias: Top10Item[];
  serie: ChartData[];
  tipologia: ChartData[];
  oficina_tramite_final: ChartData[];
  funcionario_tramite_final: ChartData[];
  estado_tramite: ChartData[];
  cumplimiento: ChartData[];
  medio_recepcion: ChartData[];
  prioridad: ChartData[];
  origen: ChartData[];
  oportuna_respuesta: ChartData[];
  firmante: ChartData[];
  anio: ChartData[];
  mes: ChartData[];
}

const COLORS = {
  serie: '#1e3a5f', tipologia: '#7c3aed', oficina: '#2563eb',
  funcionario: '#65a30d', estado: '#ea580c', cumplimiento: '#0f766e',
  medio: '#db2777', prioridad: '#b45309', origen: '#1e3a5f',
  oportuna: '#7c3aed', anio: '#0f766e', mes: '#2563eb',
};

export default function Dashboard() {
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [filtering, setFiltering] = useState(false);
  const [filters, setFilters] = useState<ActiveFilters>(getInitialFilters());
  const [initialLoad, setInitialLoad] = useState(true);

  const fetchData = useCallback(async (fv: ActiveFilters) => {
    setFiltering(true);
    try {
      const res = await fetch('/api/filter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filters: fv }),
      });
      const result = await res.json();
      setData(result);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
      setFiltering(false);
      setInitialLoad(false);
    }
  }, []);

  useEffect(() => { fetchData(getInitialFilters()); }, [fetchData]);

  const handleApply = () => fetchData(filters);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
          <p className="mt-4 text-gray-500">Cargando datos de Radicados...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-red-500">Error cargando los datos.</p>
      </div>
    );
  }

  const { summary } = data;
  const hasActiveFilters =
    filters.fechaDesde || filters.fechaHasta ||
    filters.unidad_administrativa !== 'Todas' ||
    filters.serie !== 'Todas' || filters.estado_tramite !== 'Todas' ||
    filters.cumplimiento !== 'Todas' || filters.diasMin !== null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-[1700px] mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
                <BarChart3 className="h-6 w-6 text-blue-600" />
                Dashboard Radicados por Tiempo
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Ministerio del Interior — Documentos radicados en un periodo de tiempo
              </p>
            </div>
            <div className="flex items-center gap-2">
              {hasActiveFilters && <Badge variant="destructive" className="text-xs">Filtros activos</Badge>}
              <Badge variant="secondary" className="text-sm px-3 py-1">
                Periodo: {summary.fecha_min} — {summary.fecha_max}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1700px] mx-auto px-4 sm:px-6 py-6 flex-1 w-full">
        {/* Filter Panel */}
        <FilterPanel
          filters={filters} onFiltersChange={setFilters} onApply={handleApply}
          onAutoApply={(f) => { setFilters(f); fetchData(f); }}
          loading={filtering} totalResults={summary.total_registros}
        />

        {/* Dynamic Detail Panel */}
        {data.detalle_unidad && (
          <div className="mb-6">
            <UnidadDetailPanel
              detalle={data.detalle_unidad}
              onClose={() => {
                const reset = { ...filters, unidad_administrativa: 'Todas' };
                setFilters(reset);
                fetchData(reset);
              }}
            />
          </div>
        )}

        {/* KPI Cards - 2 rows */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-6">
          <Card className="border-l-4 border-l-blue-600 hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-medium mb-1">
                <FileText className="h-4 w-4" /> TOTAL RADICADOS
              </div>
              <p className="text-2xl font-bold text-gray-900">{summary.total_registros.toLocaleString('es-CO')}</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-emerald-600 hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-medium mb-1">
                <CheckCircle className="h-4 w-4 text-emerald-600" /> GESTIÓN EXITOSA
              </div>
              <p className="text-2xl font-bold text-emerald-600">{summary.gestion_exitosa.toLocaleString('es-CO')}</p>
              <p className="text-xs text-gray-400 mt-1">{summary.pct_gestion}% del total</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-orange-500 hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-medium mb-1">
                <AlertTriangle className="h-4 w-4 text-orange-500" /> SIN INICIAR
              </div>
              <p className="text-2xl font-bold text-orange-500">{summary.sin_iniciar.toLocaleString('es-CO')}</p>
              <p className="text-xs text-gray-400 mt-1">{100 - summary.pct_gestion}% del total</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-600 hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-medium mb-1">
                <CheckCircle className="h-4 w-4 text-green-600" /> CUMPLE
              </div>
              <p className="text-2xl font-bold text-green-600">{summary.cumple.toLocaleString('es-CO')}</p>
              <p className="text-xs text-gray-400 mt-1">{summary.pct_cumple}% del total</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-600 hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-medium mb-1">
                <XCircle className="h-4 w-4 text-red-600" /> NO CUMPLE
              </div>
              <p className="text-2xl font-bold text-red-600">{summary.no_cumple.toLocaleString('es-CO')}</p>
              <p className="text-xs text-gray-400 mt-1">{100 - summary.pct_cumple}% del total</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-600 hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-medium mb-1">
                <Clock className="h-4 w-4" /> PROM. DÍAS TRÁMITE
              </div>
              <p className="text-2xl font-bold text-gray-900">{summary.promedio_dias}</p>
              <p className="text-xs text-gray-400 mt-1">Mediana: {summary.mediana_dias}</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-600 hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-medium mb-1">
                <TrendingUp className="h-4 w-4" /> MÁX. DÍAS
              </div>
              <p className="text-2xl font-bold text-amber-600">{summary.max_dias.toLocaleString('es-CO')}</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-teal-600 hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-medium mb-1">
                <CheckCircle className="h-4 w-4 text-teal-600" /> DENTRO TÉRMINO
              </div>
              <p className="text-2xl font-bold text-teal-600">{summary.dentro_termino.toLocaleString('es-CO')}</p>
              <p className="text-xs text-gray-400 mt-1">{summary.total_registros > 0 ? Math.round((summary.dentro_termino / summary.total_registros) * 100) : 0}%</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-rose-600 hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-medium mb-1">
                <XCircle className="h-4 w-4 text-rose-600" /> FUERA TÉRMINO
              </div>
              <p className="text-2xl font-bold text-rose-600">{summary.fuera_termino.toLocaleString('es-CO')}</p>
              <p className="text-xs text-gray-400 mt-1">{summary.total_registros > 0 ? Math.round((summary.fuera_termino / summary.total_registros) * 100) : 0}%</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-indigo-600 hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-medium mb-1">
                <AlertTriangle className="h-4 w-4 text-indigo-600" /> VENCIDOS
              </div>
              <p className="text-2xl font-bold text-indigo-600">{summary.vencidos.toLocaleString('es-CO')}</p>
              <p className="text-xs text-gray-400 mt-1">Sin gestión exitosa y vencidos</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs with Charts */}
        <Tabs defaultValue="top10" className="w-full">
          <TabsList className="flex flex-wrap h-auto gap-1 bg-white p-2 border rounded-lg mb-6">
            <TabsTrigger value="top10" className="text-xs sm:text-sm bg-blue-600 text-white data-[state=active]:bg-blue-700">
              <List className="h-4 w-4 mr-1 hidden sm:inline" /> Top 20 Unidades
            </TabsTrigger>
            <TabsTrigger value="tipologia" className="text-xs sm:text-sm">
              <FileText className="h-4 w-4 mr-1 hidden sm:inline" /> Tipología
            </TabsTrigger>
            <TabsTrigger value="serie" className="text-xs sm:text-sm">
              <BarChart3 className="h-4 w-4 mr-1 hidden sm:inline" /> Serie
            </TabsTrigger>
            <TabsTrigger value="oficina" className="text-xs sm:text-sm">
              <Building2 className="h-4 w-4 mr-1 hidden sm:inline" /> Oficina
            </TabsTrigger>
            <TabsTrigger value="funcionario" className="text-xs sm:text-sm">
              <Users className="h-4 w-4 mr-1 hidden sm:inline" /> Funcionario
            </TabsTrigger>
            <TabsTrigger value="estado" className="text-xs sm:text-sm">
              <CheckCircle className="h-4 w-4 mr-1 hidden sm:inline" /> Estado
            </TabsTrigger>
            <TabsTrigger value="cumplimiento" className="text-xs sm:text-sm">
              <CheckCircle className="h-4 w-4 mr-1 hidden sm:inline" /> Cumplimiento
            </TabsTrigger>
            <TabsTrigger value="oportuna" className="text-xs sm:text-sm">
              <Clock className="h-4 w-4 mr-1 hidden sm:inline" /> Oportuna
            </TabsTrigger>
            <TabsTrigger value="medio" className="text-xs sm:text-sm">
              <Mail className="h-4 w-4 mr-1 hidden sm:inline" /> Medio
            </TabsTrigger>
            <TabsTrigger value="prioridad" className="text-xs sm:text-sm">
              <AlertTriangle className="h-4 w-4 mr-1 hidden sm:inline" /> Prioridad
            </TabsTrigger>
            <TabsTrigger value="origen" className="text-xs sm:text-sm">
              <TrendingUp className="h-4 w-4 mr-1 hidden sm:inline" /> Origen
            </TabsTrigger>
            <TabsTrigger value="firmante" className="text-xs sm:text-sm">
              <Users className="h-4 w-4 mr-1 hidden sm:inline" /> Firmante
            </TabsTrigger>
            <TabsTrigger value="temporal" className="text-xs sm:text-sm">
              <CalendarDays className="h-4 w-4 mr-1 hidden sm:inline" /> Temporal
            </TabsTrigger>
          </TabsList>

          <TabsContent value="top10">
            <Card className="bg-slate-900 border-slate-700">
              <CardHeader className="pb-3">
                <CardTitle className="text-base text-white">Top 20 Unidades Administrativas — Radicados, Prom. Días y Vencidos</CardTitle>
              </CardHeader>
              <CardContent><Top10Cards data={data.top10_dependencias} /></CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tipologia">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Top 15 Tipologías Documentales</CardTitle></CardHeader>
              <CardContent>
                <BarChart title="" data={data.tipologia} orientation="horizontal" height={600} color={COLORS.tipologia} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="serie">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Distribución por Serie Documental</CardTitle></CardHeader>
              <CardContent>
                <BarChart title="" data={data.serie} orientation="horizontal" height={500} color={COLORS.serie} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="oficina">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Top 15 Oficinas Trámite Final</CardTitle></CardHeader>
              <CardContent>
                <BarChart title="" data={data.oficina_tramite_final} orientation="horizontal" height={550} color={COLORS.oficina} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="funcionario">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Top 15 Funcionarios Trámite Final</CardTitle></CardHeader>
              <CardContent>
                <BarChart title="" data={data.funcionario_tramite_final} orientation="horizontal" height={550} color={COLORS.funcionario} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="estado">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Estado del Trámite</CardTitle></CardHeader>
              <CardContent>
                <BarChart title="" data={data.estado_tramite} orientation="vertical" height={400} color={COLORS.estado} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="cumplimiento">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Cumplimiento</CardTitle></CardHeader>
              <CardContent>
                <BarChart title="" data={data.cumplimiento} orientation="vertical" height={400} color={COLORS.cumplimiento} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="oportuna">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Oportunidad de Respuesta</CardTitle></CardHeader>
              <CardContent>
                <BarChart title="" data={data.oportuna_respuesta} orientation="horizontal" height={350} color={COLORS.oportuna} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="medio">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Medio de Recepción</CardTitle></CardHeader>
              <CardContent>
                <BarChart title="" data={data.medio_recepcion} orientation="vertical" height={400} color={COLORS.medio} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="prioridad">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Prioridad</CardTitle></CardHeader>
              <CardContent>
                <BarChart title="" data={data.prioridad} orientation="vertical" height={400} color={COLORS.prioridad} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="origen">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Origen del Radicado</CardTitle></CardHeader>
              <CardContent>
                <BarChart title="" data={data.origen} orientation="vertical" height={400} color={COLORS.origen} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="firmante">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Top 20 Firmantes</CardTitle></CardHeader>
              <CardContent>
                <BarChart title="" data={data.firmante} orientation="horizontal" height={600} color="#b45309" />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="temporal">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-base">Radicados por Año</CardTitle></CardHeader>
                <CardContent>
                  <BarChart title="" data={data.anio} orientation="vertical" height={400} color={COLORS.anio} />
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-base">Radicados por Mes</CardTitle></CardHeader>
                <CardContent>
                  <BarChart title="" data={data.mes} orientation="vertical" height={400} color={COLORS.mes} showDataZoom />
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <footer className="mt-auto pb-6 text-center text-xs text-gray-400">
        Ministerio del Interior — Documentos Radicados en un Periodo de Tiempo
      </footer>
    </div>
  );
}