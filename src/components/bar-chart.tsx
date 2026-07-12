'use client';

import { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import {
  GridComponent,
  TooltipComponent,
  TitleComponent,
  LegendComponent,
  DataZoomComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import type { EChartsOption } from 'echarts';

echarts.use([
  BarChart,
  GridComponent,
  TooltipComponent,
  TitleComponent,
  LegendComponent,
  DataZoomComponent,
  CanvasRenderer,
]);

interface BarChartProps {
  title: string;
  data: { nombre: string; cantidad: number }[];
  orientation?: 'vertical' | 'horizontal';
  height?: number;
  color?: string;
  showDataZoom?: boolean;
}

const PALETTE = [
  '#1e3a5f', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd',
  '#0f766e', '#14b8a6', '#5eead4', '#7c3aed', '#a78bfa',
  '#db2777', '#f472b6', '#ea580c', '#fb923c', '#65a30d',
];

export default function BarChartEcharts({
  title,
  data,
  orientation = 'vertical',
  height = 400,
  color,
  showDataZoom = false,
}: BarChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    if (!instanceRef.current) {
      instanceRef.current = echarts.init(chartRef.current);
    }

    const isHorizontal = orientation === 'horizontal';
    const barColor = color || PALETTE[0];

    const names = data.map((d) => d.nombre);
    const values = data.map((d) => d.cantidad);
    const maxVal = Math.max(...values, 1);

    const option: EChartsOption = {
      title: {
        text: title,
        left: 'center',
        top: 5,
        textStyle: {
          fontSize: 14,
          fontWeight: 600,
          color: '#1e293b',
        },
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: '#fff',
        borderColor: '#e2e8f0',
        borderWidth: 1,
        textStyle: { color: '#334155', fontSize: 12 },
        formatter: (params: unknown) => {
          const p = params as { name: string; value: number }[];
          if (!p || !p.length) return '';
          return `<b>${p[0].name}</b><br/>Cantidad: <b>${p[0].value.toLocaleString('es-CO')}</b>`;
        },
      },
      grid: {
        left: isHorizontal ? '3%' : '3%',
        right: '4%',
        bottom: showDataZoom ? 60 : '3%',
        top: 50,
        containLabel: true,
      },
      xAxis: isHorizontal
        ? { type: 'value', axisLabel: { fontSize: 11 } }
        : {
            type: 'category',
            data: names,
            axisLabel: {
              fontSize: 10,
              rotate: names.some((n) => n.length > 20) ? 45 : 0,
              interval: 0,
              overflow: 'truncate',
              width: 150,
            },
          },
      yAxis: isHorizontal
        ? {
            type: 'category',
            data: names,
            axisLabel: {
              fontSize: 10,
              width: 350,
              overflow: 'none',
            },
          }
        : { type: 'value', axisLabel: { fontSize: 11 } },
      series: [
        {
          type: 'bar',
          data: values,
          barMaxWidth: 40,
          itemStyle: {
            color: barColor,
            borderRadius: isHorizontal ? [0, 4, 4, 0] : [4, 4, 0, 0],
          },
          emphasis: {
            itemStyle: {
              color: '#f59e0b',
            },
          },
          label: {
            show: data.length <= 25,
            position: isHorizontal ? 'right' : 'top',
            fontSize: 10,
            color: '#64748b',
            formatter: (params: { value: number }) => params.value.toLocaleString('es-CO'),
          },
        },
      ],
      ...(showDataZoom
        ? {
            dataZoom: [
              {
                type: 'slider',
                start: 0,
                end: 100,
                height: 20,
                bottom: 10,
              },
            ],
          }
        : {}),
    };

    instanceRef.current.setOption(option, true);

    const handleResize = () => instanceRef.current?.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [title, data, orientation, height, color, showDataZoom]);

  useEffect(() => {
    return () => {
      instanceRef.current?.dispose();
      instanceRef.current = null;
    };
  }, []);

  return <div ref={chartRef} style={{ width: '100%', height }} />;
}