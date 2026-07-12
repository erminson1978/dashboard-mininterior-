import { NextRequest, NextResponse } from 'next/server';
import recordsData from '@/../data/records.json';

interface Record {
  radicado: string;
  fecha_radicacion: string;
  fecha_creacion: string;
  fecha_vencimiento: string;
  unidad_administrativa: string;
  oficina_productora: string;
  oficina_tramite_inicial: string;
  oficina_tramite_final: string;
  funcionario_tramite_inicial: string;
  funcionario_tramite_final: string;
  serie: string;
  subserie: string;
  tipologia: string;
  medio_recepcion: string;
  prioridad: string;
  firmante: string;
  estado_tramite: string;
  oportuna_respuesta: string;
  cumplimiento: string;
  dias_tramite: number;
  dias_calendario: number;
  origen: string;
  entregado: string;
  anio: string;
  mes: string;
}

interface Filters {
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

const allRecords: Record[] = recordsData as unknown as Record[];

function getRecords(): Record[] {
  return allRecords;
}

function countBy(arr: Record[], field: keyof Record, top = 15): { nombre: string; cantidad: number }[] {
  const counts: Record<string, number> = {};
  for (const r of arr) {
    const val = (r[field] as string).trim();
    if (!val) continue;
    counts[val] = (counts[val] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([nombre, cantidad]) => ({ nombre, cantidad }))
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, top);
}

function median(arr: number[]): number {
  if (arr.length === 0) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const f: Filters = body.filters || {};

    let records = getRecords();

    // Apply filters
    if (f.fechaDesde) records = records.filter((r) => r.fecha_creacion >= f.fechaDesde);
    if (f.fechaHasta) records = records.filter((r) => r.fecha_creacion <= f.fechaHasta);
    if (f.unidad_administrativa && f.unidad_administrativa !== 'Todas')
      records = records.filter((r) => r.unidad_administrativa === f.unidad_administrativa);
    if (f.oficina_tramite_final && f.oficina_tramite_final !== 'Todas')
      records = records.filter((r) => r.oficina_tramite_final === f.oficina_tramite_final);
    if (f.funcionario_tramite_final && f.funcionario_tramite_final !== 'Todas')
      records = records.filter((r) => r.funcionario_tramite_final === f.funcionario_tramite_final);
    if (f.serie && f.serie !== 'Todas') records = records.filter((r) => r.serie === f.serie);
    if (f.tipologia && f.tipologia !== 'Todas') records = records.filter((r) => r.tipologia === f.tipologia);
    if (f.estado_tramite && f.estado_tramite !== 'Todas')
      records = records.filter((r) => r.estado_tramite === f.estado_tramite);
    if (f.cumplimiento && f.cumplimiento !== 'Todas')
      records = records.filter((r) => r.cumplimiento === f.cumplimiento);
    if (f.medio_recepcion && f.medio_recepcion !== 'Todas')
      records = records.filter((r) => r.medio_recepcion === f.medio_recepcion);
    if (f.prioridad && f.prioridad !== 'Todas')
      records = records.filter((r) => r.prioridad === f.prioridad);
    if (f.origen && f.origen !== 'Todas') records = records.filter((r) => r.origen === f.origen);
    if (f.oportuna_respuesta && f.oportuna_respuesta !== 'Todas')
      records = records.filter((r) => r.oportuna_respuesta === f.oportuna_respuesta);
    if (f.firmante && f.firmante.trim())
      records = records.filter((r) => r.firmante.toLowerCase().includes(f.firmante.toLowerCase()));
    if (f.diasMin !== null && f.diasMin !== undefined)
      records = records.filter((r) => r.dias_tramite >= f.diasMin);
    if (f.diasMax !== null && f.diasMax !== undefined)
      records = records.filter((r) => r.dias_tramite <= f.diasMax);

    // Summary KPIs
    const total = records.length;
    const gestionExitosa = records.filter((r) => r.estado_tramite === 'GESTION EXITOSA').length;
    const sinIniciar = records.filter((r) => r.estado_tramite === 'SIN INICIAR TRAMITE').length;
    const cumple = records.filter((r) => r.cumplimiento === 'CUMPLE').length;
    const noCumple = records.filter((r) => r.cumplimiento === 'NO CUMPLE').length;
    const diasArr = records.map((r) => r.dias_tramite);
    const promDias = total > 0 ? Math.round((diasArr.reduce((a, b) => a + b, 0) / total) * 10) / 10 : 0;
    const medianaDias = median(diasArr);
    const maxDias = diasArr.length > 0 ? Math.max(...diasArr) : 0;

    // Vencidos
    const hoy = new Date().toISOString().split('T')[0];
    const vencidos = records.filter((r) => r.fecha_vencimiento && r.fecha_vencimiento < hoy && r.estado_tramite !== 'GESTION EXITOSA').length;

    // Oportuna dentro/fuera
    const dentroTermino = records.filter((r) => r.oportuna_respuesta.includes('dentro del término')).length;
    const fueraTermino = records.filter((r) => r.oportuna_respuesta.includes('fuera del término')).length;

    const fechasCreacion = records.map((r) => r.fecha_creacion).filter(Boolean).sort();
    const fechaMin = fechasCreacion[0] || '';
    const fechaMax = fechasCreacion[fechasCreacion.length - 1] || '';

    // Detalle por unidad administrativa
    let detalleUnidad = null;
    if (f.unidad_administrativa && f.unidad_administrativa !== 'Todas') {
      const funcionarios = countBy(records, 'funcionario_tramite_final', 30).map((c) => {
        const fRecs = records.filter((r) => r.funcionario_tramite_final === c.nombre);
        const dArr = fRecs.map((r) => r.dias_tramite);
        return {
          nombre: c.nombre,
          radicados: c.cantidad,
          prom_dias: dArr.length > 0 ? Math.round((dArr.reduce((a, b) => a + b, 0) / dArr.length) * 10) / 10 : 0,
          max_dias: dArr.length > 0 ? Math.max(...dArr) : 0,
        };
      });
      const firmantes = countBy(records, 'firmante', 15);
      detalleUnidad = {
        nombre: f.unidad_administrativa,
        radicados: total,
        prom_dias: promDias,
        max_dias: maxDias,
        gestion_exitosa: gestionExitosa,
        sin_iniciar: sinIniciar,
        cumple,
        no_cumple: noCumple,
        funcionarios,
        firmantes,
      };
    }

    // Top 10 unidades
    const top10 = countBy(records, 'unidad_administrativa', 20).map((c) => {
      const uRecs = records.filter((r) => r.unidad_administrativa === c.nombre);
      const v = uRecs.filter(
        (r) => r.fecha_vencimiento && r.fecha_vencimiento < hoy && r.estado_tramite !== 'GESTION EXITOSA'
      ).length;
      const dArr = uRecs.map((r) => r.dias_tramite);
      return {
        dependencia: c.nombre,
        radicados: c.cantidad,
        prom_dias: dArr.length > 0 ? Math.round((dArr.reduce((a, b) => a + b, 0) / dArr.length) * 10) / 10 : 0,
        vencidos: v,
        pct_vencidos: c.cantidad > 0 ? Math.round((v / c.cantidad) * 100) : 0,
      };
    });

    // Priority:回应中
    return NextResponse.json({
      summary: {
        total_registros: total,
        fecha_min: fechaMin,
        fecha_max: fechaMax,
        promedio_dias: promDias,
        mediana_dias: medianaDias,
        max_dias: maxDias,
        gestion_exitosa: gestionExitosa,
        sin_iniciar: sinIniciar,
        cumple,
        no_cumple: noCumple,
        vencidos,
        dentro_termino: dentroTermino,
        fuera_termino: fueraTermino,
        pct_gestion: total > 0 ? Math.round((gestionExitosa / total) * 100) : 0,
        pct_cumple: total > 0 ? Math.round((cumple / total) * 100) : 0,
      },
      detalle_unidad: detalleUnidad,
      top10_dependencias: top10,
      serie: countBy(records, 'serie'),
      tipologia: countBy(records, 'tipologia'),
      oficina_tramite_final: countBy(records, 'oficina_tramite_final'),
      funcionario_tramite_final: countBy(records, 'funcionario_tramite_final'),
      estado_tramite: countBy(records, 'estado_tramite'),
      cumplimiento: countBy(records, 'cumplimiento'),
      medio_recepcion: countBy(records, 'medio_recepcion'),
      prioridad: countBy(records, 'prioridad'),
      origen: countBy(records, 'origen'),
      oportuna_respuesta: countBy(records, 'oportuna_respuesta'),
      firmante: countBy(records, 'firmante', 20),
      anio: countBy(records, 'anio'),
      mes: countBy(records, 'mes', 24),
    });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Error procesando datos' }, { status: 500 });
  }
}