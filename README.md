# Dashboard Ministerio del Interior - Radicados PQRSD

Dashboard interactivo con KPIs para el seguimiento de radicados del Ministerio del Interior.

## Tecnologías

- **Next.js 16** con TypeScript
- **Tailwind CSS** + **shadcn/ui**
- **ECharts** para gráficos
- **13,000 registros** de radicados PQRSD

## Despliegue en Vercel

1. Sube este proyecto a un repositorio en GitHub
2. Ve a [vercel.com](https://vercel.com) e importa el repositorio
3. Vercel detecta Next.js automáticamente y hace deploy

## Ejecución local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

## Actualizar datos

Reemplaza el archivo `data/records.json` con los nuevos datos en el mismo formato JSON.