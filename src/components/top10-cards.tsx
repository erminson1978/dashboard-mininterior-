'use client';

interface Top10Item {
  dependencia: string;
  radicados: number;
  prom_dias: number;
  vencidos: number;
  pct_vencidos: number;
}

const CARD_COLORS = [
  '#0d9488', '#7c3aed', '#ea580c', '#16a34a', '#dc2626',
  '#db2777', '#2563eb', '#d97706', '#0f766e', '#9333ea',
  '#c2410c', '#15803d', '#b91c1c', '#be185d', '#1d4ed8',
  '#047857', '#6d28d9', '#9a3412', '#166534', '#991b1b',
];

function shortenName(name: string, maxLen = 120): string {
  if (name.length <= maxLen) return name;
  return name.substring(0, maxLen).trimEnd() + '...';
}

function formatNumber(n: number): string {
  return n.toLocaleString('es-CO');
}

export default function Top10Cards({ data }: { data: Top10Item[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="text-center text-gray-400 py-8">
        No hay datos para mostrar
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {data.map((item, idx) => {
        const color = CARD_COLORS[idx % CARD_COLORS.length];
        const isHighVencidos = item.pct_vencidos >= 50;
        const isMedVencidos = item.pct_vencidos >= 20 && item.pct_vencidos < 50;
        const vencColor = isHighVencidos
          ? 'text-red-400'
          : isMedVencidos
            ? 'text-amber-400'
            : 'text-emerald-400';

        return (
          <div
            key={idx}
            className="relative rounded-xl p-5 transition-transform hover:scale-[1.02]"
            style={{
              background: 'linear-gradient(145deg, #1e293b 0%, #0f172a 100%)',
              border: `1px solid ${color}33`,
              boxShadow: `0 4px 20px ${color}15`,
            }}
          >
            {/* Number badge */}
            <div
              className="absolute -top-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg"
              style={{ backgroundColor: color }}
            >
              {idx + 1}
            </div>

            {/* Dependency name */}
            <h3
              className="text-white text-xs font-semibold leading-tight mb-5 pr-8 min-h-[2.5rem] flex items-start"
              title={item.dependencia}
            >
              {shortenName(item.dependencia)}
            </h3>

            {/* Metrics */}
            <div className="space-y-3">
              <div className="flex justify-between items-baseline">
                <span className="text-gray-400 text-xs font-medium">Radicados</span>
                <span className="text-white text-lg font-bold">
                  {formatNumber(item.radicados)}
                </span>
              </div>

              <div className="flex justify-between items-baseline">
                <span className="text-gray-400 text-xs font-medium">Prom. d&iacute;as</span>
                <span className="text-white text-lg font-bold">{item.prom_dias}</span>
              </div>

              <div className="flex justify-between items-baseline">
                <span className="text-gray-400 text-xs font-medium">Vencidos</span>
                <span className={`text-base font-bold ${vencColor}`}>
                  {formatNumber(item.vencidos)}{' '}
                  <span className="text-xs font-normal opacity-80">
                    ({item.pct_vencidos}%)
                  </span>
                </span>
              </div>
            </div>

            {/* Bottom accent line */}
            <div
              className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full"
              style={{ backgroundColor: color, opacity: 0.4 }}
            />
          </div>
        );
      })}
    </div>
  );
}