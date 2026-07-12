'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, FileText, Clock, X, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface GestorRow {
  nombre: string;
  radicados: number;
  prom_dias: number;
  max_dias: number;
}

interface FirmanteRow {
  nombre: string;
  cantidad: number;
}

interface DetalleUnidad {
  nombre: string;
  radicados: number;
  prom_dias: number;
  max_dias: number;
  gestion_exitosa: number;
  sin_iniciar: number;
  cumple: number;
  no_cumple: number;
  funcionarios: GestorRow[];
  firmantes: FirmanteRow[];
}

interface Props {
  detalle: DetalleUnidad;
  onClose: () => void;
}

function diasColor(dias: number): string {
  if (dias <= 5) return 'text-emerald-400';
  if (dias <= 10) return 'text-amber-400';
  if (dias <= 20) return 'text-orange-400';
  return 'text-red-400';
}

function diasBg(dias: number): string {
  if (dias <= 5) return 'bg-emerald-500/20 text-emerald-300';
  if (dias <= 10) return 'bg-amber-500/20 text-amber-300';
  if (dias <= 20) return 'bg-orange-500/20 text-orange-300';
  return 'bg-red-500/20 text-red-300';
}

export default function UnidadDetailPanel({ detalle, onClose }: Props) {
  const maxRad = detalle.funcionarios.length > 0 ? detalle.funcionarios[0].radicados : 1;

  return (
    <Card className="border-2 border-blue-500/30 bg-gradient-to-br from-slate-800 to-slate-900 text-white overflow-hidden">
      <CardHeader className="pb-3 flex flex-row items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <FileText className="h-5 w-5 text-blue-400 shrink-0" />
            <CardTitle className="text-sm sm:text-base font-semibold text-blue-300 break-words leading-tight">
              {detalle.nombre}
            </CardTitle>
          </div>
          <p className="text-xs text-gray-400 pl-7">
            Detalle de radicados, días trámite y funcionarios asignados
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}
          className="text-gray-400 hover:text-white hover:bg-white/10 shrink-0">
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>

      <CardContent className="pt-0">
        {/* KPIs row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-5">
          <div className="bg-white/5 rounded-lg p-3">
            <div className="flex items-center gap-1.5 text-gray-400 text-[10px] sm:text-xs font-medium mb-1">
              <FileText className="h-3.5 w-3.5" /> RADICADOS
            </div>
            <p className="text-xl sm:text-2xl font-bold text-white">{detalle.radicados.toLocaleString('es-CO')}</p>
          </div>
          <div className="bg-white/5 rounded-lg p-3">
            <div className="flex items-center gap-1.5 text-gray-400 text-[10px] sm:text-xs font-medium mb-1">
              <CheckCircle className="h-3.5 w-3.5 text-emerald-400" /> GESTIÓN EXITOSA
            </div>
            <p className="text-xl sm:text-2xl font-bold text-emerald-400">{detalle.gestion_exitosa.toLocaleString('es-CO')}</p>
            <p className="text-[10px] text-gray-500">{detalle.radicados > 0 ? Math.round((detalle.gestion_exitosa / detalle.radicados) * 100) : 0}%</p>
          </div>
          <div className="bg-white/5 rounded-lg p-3">
            <div className="flex items-center gap-1.5 text-gray-400 text-[10px] sm:text-xs font-medium mb-1">
              <Clock className="h-3.5 w-3.5" /> PROM. DÍAS
            </div>
            <p className={`text-xl sm:text-2xl font-bold ${diasColor(detalle.prom_dias)}`}>{detalle.prom_dias}</p>
          </div>
          <div className="bg-white/5 rounded-lg p-3">
            <div className="flex items-center gap-1.5 text-gray-400 text-[10px] sm:text-xs font-medium mb-1">
              <CheckCircle className="h-3.5 w-3.5 text-green-400" /> CUMPLE
            </div>
            <p className="text-xl sm:text-2xl font-bold text-green-400">{detalle.cumple.toLocaleString('es-CO')}</p>
            <p className="text-[10px] text-gray-500">{detalle.radicados > 0 ? Math.round((detalle.cumple / detalle.radicados) * 100) : 0}%</p>
          </div>
          <div className="bg-white/5 rounded-lg p-3">
            <div className="flex items-center gap-1.5 text-gray-400 text-[10px] sm:text-xs font-medium mb-1">
              <XCircle className="h-3.5 w-3.5 text-red-400" /> NO CUMPLE
            </div>
            <p className="text-xl sm:text-2xl font-bold text-red-400">{detalle.no_cumple.toLocaleString('es-CO')}</p>
            <p className="text-[10px] text-gray-500">{detalle.radicados > 0 ? Math.round((detalle.no_cumple / detalle.radicados) * 100) : 0}%</p>
          </div>
        </div>

        {/* Funcionarios */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-3">
            <Users className="h-4 w-4 text-blue-400" />
            <h3 className="text-sm font-semibold text-gray-300">Funcionarios Trámite Final ({detalle.funcionarios.length})</h3>
          </div>
          <div className="max-h-[350px] overflow-y-auto pr-1 space-y-2">
            {detalle.funcionarios.map((g, idx) => {
              const pct = Math.round((g.radicados / maxRad) * 100);
              return (
                <div key={idx} className="bg-white/5 hover:bg-white/10 rounded-lg px-3 py-2.5 transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-300 break-words max-w-[45%] font-medium">{g.nombre}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${diasBg(g.prom_dias)}`}>
                        {g.prom_dias} días
                      </span>
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-blue-600/30 text-blue-300 border-0">
                        {g.radicados.toLocaleString('es-CO')} rad.
                      </Badge>
                    </div>
                  </div>
                  <Progress value={pct} className="h-1.5 bg-white/10 mb-1" />
                  <div className="flex justify-end">
                    <span className="text-[10px] text-gray-500">Máx. {g.max_dias.toLocaleString('es-CO')} días</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Firmantes */}
        {detalle.firmantes && detalle.firmantes.length > 0 && (
          <div className="mt-5 pt-4 border-t border-white/10">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-semibold text-gray-300">Top 15 Firmantes</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {detalle.firmantes.map((f, idx) => (
                <div key={idx} className="bg-white/5 rounded-lg px-3 py-2 flex items-center justify-between">
                  <span className="text-[11px] text-gray-300 truncate max-w-[75%]">{f.nombre}</span>
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-amber-600/30 text-amber-300 border-0 shrink-0">
                    {f.cantidad.toLocaleString('es-CO')}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}