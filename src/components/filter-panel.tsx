'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Filter, RotateCcw, ChevronUp, ChevronDown } from 'lucide-react';

interface FilterOptions {
  unidad_administrativa: string[];
  oficina_tramite_final: string[];
  funcionario_tramite_final: string[];
  serie: string[];
  tipologia: string[];
  estado_tramite: string[];
  cumplimiento: string[];
  medio_recepcion: string[];
  prioridad: string[];
  origen: string[];
  oportuna_respuesta: string[];
  firmante: string[];
  dias_min: number;
  dias_max: number;
}

export interface ActiveFilters {
  fechaDesde: string;
  fechaHasta: string;
  unidad_administrativa: string;
  oficina_tramite_final: string;
  funcionario_tramite_final: string;
  serie: string;
  tipologia: string;
  estado_tramite: string;
  cumplimiento: string;
  medio_recepcion: string;
  prioridad: string;
  origen: string;
  oportuna_respuesta: string;
  firmante: string;
  diasMin: number | null;
  diasMax: number | null;
}

interface FilterPanelProps {
  filters: ActiveFilters;
  onFiltersChange: (filters: ActiveFilters) => void;
  onApply: () => void;
  onAutoApply?: (filters: ActiveFilters) => void;
  loading: boolean;
  totalResults?: number;
}

const DEFAULT_FILTERS: ActiveFilters = {
  fechaDesde: '',
  fechaHasta: '',
  unidad_administrativa: 'Todas',
  oficina_tramite_final: 'Todas',
  funcionario_tramite_final: 'Todas',
  serie: 'Todas',
  tipologia: 'Todas',
  estado_tramite: 'Todas',
  cumplimiento: 'Todas',
  medio_recepcion: 'Todas',
  prioridad: 'Todas',
  origen: 'Todas',
  oportuna_respuesta: 'Todas',
  firmante: '',
  diasMin: null,
  diasMax: null,
};

export function getInitialFilters(): ActiveFilters {
  return { ...DEFAULT_FILTERS };
}

function makeSelect(
  label: string,
  value: string,
  options: string[],
  onChange: (val: string) => void,
) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold text-gray-300 uppercase tracking-wide">
        {label}
      </Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="bg-white/10 border-white/20 text-white text-sm h-auto min-h-9 py-1.5">
          <SelectValue placeholder="Todas" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="Todas">Todas</SelectItem>
          {options.map((opt) => (
            <SelectItem key={opt} value={opt}>
              <span className="whitespace-normal break-words text-sm leading-tight block">{opt}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export default function FilterPanel({
  filters,
  onFiltersChange,
  onApply,
  onAutoApply,
  loading,
  totalResults,
}: FilterPanelProps) {
  const [options, setOptions] = useState<FilterOptions | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    fetch('/data/filters.json')
      .then((r) => r.json())
      .then(setOptions)
      .catch(console.error);
  }, []);

  const update = useCallback(
    (patch: Partial<ActiveFilters>) => {
      const next = { ...filters, ...patch };
      onFiltersChange(next);
      if (patch.unidad_administrativa !== undefined && onAutoApply) {
        onAutoApply(next);
      }
    },
    [filters, onFiltersChange, onAutoApply],
  );

  const reset = () => {
    onFiltersChange({ ...DEFAULT_FILTERS });
    setTimeout(onApply, 50);
  };

  if (!options) {
    return (
      <Card className="bg-slate-800 border-slate-700 mb-6">
        <CardContent className="p-4 text-center text-gray-400 text-sm">
          Cargando opciones de filtro...
        </CardContent>
      </Card>
    );
  }

  const diasRange: [number, number] = [
    filters.diasMin ?? options.dias_min,
    filters.diasMax ?? options.dias_max,
  ];

  return (
    <Card className="bg-slate-800 border-slate-700 mb-6 overflow-hidden">
      <CardHeader
        className="cursor-pointer select-none py-3 px-4 flex-row items-center justify-between"
        onClick={() => setCollapsed(!collapsed)}
      >
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-blue-400" />
          <CardTitle className="text-white text-sm font-semibold">
            Panel de Filtrado
          </CardTitle>
          {totalResults !== undefined && (
            <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full ml-2">
              {totalResults.toLocaleString('es-CO')} registros
            </span>
          )}
        </div>
        {collapsed ? (
          <ChevronDown className="h-4 w-4 text-gray-400" />
        ) : (
          <ChevronUp className="h-4 w-4 text-gray-400" />
        )}
      </CardHeader>

      {!collapsed && (
        <CardContent className="px-4 pb-4 pt-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-300 uppercase tracking-wide">Fecha Desde</Label>
              <input type="date" value={filters.fechaDesde} onChange={(e) => update({ fechaDesde: e.target.value })}
                className="w-full h-9 rounded-md border border-white/20 bg-white/10 text-white text-sm px-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-300 uppercase tracking-wide">Fecha Hasta</Label>
              <input type="date" value={filters.fechaHasta} onChange={(e) => update({ fechaHasta: e.target.value })}
                className="w-full h-9 rounded-md border border-white/20 bg-white/10 text-white text-sm px-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            {makeSelect('Unidad Administrativa', filters.unidad_administrativa, options.unidad_administrativa, (v) => update({ unidad_administrativa: v }))}
            {makeSelect('Oficina Trámite Final', filters.oficina_tramite_final, options.oficina_tramite_final, (v) => update({ oficina_tramite_final: v }))}
            {makeSelect('Funcionario Final', filters.funcionario_tramite_final, options.funcionario_tramite_final, (v) => update({ funcionario_tramite_final: v }))}
            {makeSelect('Serie', filters.serie, options.serie, (v) => update({ serie: v }))}
            {makeSelect('Tipología', filters.tipologia, options.tipologia, (v) => update({ tipologia: v }))}
            {makeSelect('Estado Trámite', filters.estado_tramite, options.estado_tramite, (v) => update({ estado_tramite: v }))}
            {makeSelect('Cumplimiento', filters.cumplimiento, options.cumplimiento, (v) => update({ cumplimiento: v }))}
            {makeSelect('Medio Recepción', filters.medio_recepcion, options.medio_recepcion, (v) => update({ medio_recepcion: v }))}
            {makeSelect('Prioridad', filters.prioridad, options.prioridad, (v) => update({ prioridad: v }))}
            {makeSelect('Origen', filters.origen, options.origen, (v) => update({ origen: v }))}
            {makeSelect('Oportuna Respuesta', filters.oportuna_respuesta, options.oportuna_respuesta, (v) => update({ oportuna_respuesta: v }))}
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-semibold text-gray-300 uppercase tracking-wide">Firmante (búsqueda)</Label>
              <input type="text" value={filters.firmante} onChange={(e) => update({ firmante: e.target.value })}
                placeholder="Buscar por nombre de firmante..."
                className="w-full h-9 rounded-md border border-white/20 bg-white/10 text-white text-sm px-3 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <div className="mb-4 px-1">
            <div className="flex items-center justify-between mb-2">
              <Label className="text-xs font-semibold text-gray-300 uppercase tracking-wide">Rango de Días Trámite</Label>
              <span className="text-xs text-gray-400">{filters.diasMin ?? options.dias_min} — {filters.diasMax ?? options.dias_max}</span>
            </div>
            <Slider min={options.dias_min} max={options.dias_max} step={1} value={diasRange}
              onValueChange={([min, max]) => update({ diasMin: min, diasMax: max })} className="py-2" />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Mín. ({options.dias_min})</span>
              <span>Máx. ({options.dias_max})</span>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={reset}
              className="border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white">
              <RotateCcw className="h-4 w-4 mr-1" /> Restablecer
            </Button>
            <Button size="sm" onClick={onApply} disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                  Filtrando...
                </span>
              ) : 'Aplicar Filtros'}
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}