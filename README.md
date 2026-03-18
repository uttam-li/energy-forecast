# Energy Forecast Monitor

## Overview

This project is a **Next.js dashboard + analysis notebooks** setup for UK wind generation forecasting.

You can:

- Fetch and align forecast vs actual generation data from BMRS.
- Visualize forecast performance in a web dashboard.
- Run deeper statistical analysis in Jupyter notebooks.

## Deployment Links

- Vercel app: [energy-forecast-analysis.vercel.app](https://energy-forecast-analysis.vercel.app)

## ⚠️ Important: Data File Not Included in Repository

The fully aggregated analysis data file is **not included in this repo** because it is larger than **300 MB**.

- Expected file name: `forecast_data.json`
- Expected location: project root (same level as `README.md`)
- Download link: [Forecast data download (Google Drive)](https://drive.google.com/file/d/1UCC_G0Y07etrR6JT9iL711mThofW2Uhe/view?usp=sharing)

If you want to run the notebooks, first download the file and place it in the root folder.

## Details of Files and Directories

### Root files

- `app/`: Next.js app router pages and API routes.
- `components/`: Dashboard UI, chart, controls, hooks, and reusable UI primitives.
- `lib/`: BMRS data client/services, forecast alignment logic, and helpers.
- `analysis/`: Jupyter notebooks for offline analysis.
- `collect.ts`: Data collection script that calls local API and saves aggregated data.
- `forecast_data.json`: Aggregated forecast/actual data output (ignored in git).
- `package.json`: Scripts and dependencies.
- `next.config.mjs`, `tsconfig.json`, `eslint.config.mjs`: Next.js, TypeScript, and linting config.

### app/

- `app/page.tsx`: Loads the main dashboard.
- `app/api/monitor/route.ts`: API endpoint used by UI and `collect.ts`.

### components/forecast/

- `forecast-dashboard.tsx`: Main page layout and state handling.
- `monitor-controls.tsx`: Date/horizon filters and quick-range controls.
- `monitor-chart.tsx`: Forecast vs actual visualization and summary metrics.

### components/hooks/

- `use-monitor-data.ts`: Fetches monitor data from `/api/monitor` with abort handling.

### lib/bmrs/

- `bmrs-http-client.ts`: BMRS HTTP client with timeout and retry.
- `fuelhh-service.ts`: Fetches actual wind generation records.
- `windfor-service.ts`: Fetches wind forecast records.
- `utils.ts`: Query/date validation and utility helpers.
- `errors.ts`: Shared typed error classes and error mapping.
- `types.ts`: Shared request/response/data interfaces.

### lib/forecast/

- `forecast-service.ts`: Aligns actual and forecast series by target time and horizon.

### analysis/

- `1_forecast_error_analysis.ipynb`: Forecast error behavior across horizons/time.
- `2_wind_reliability.ipynb`: Wind reliability and percentile-based capacity view.

## Architecture

High-level data flow:

1. UI (`forecast-dashboard.tsx`) sends query to `/api/monitor`.
2. API route validates inputs and calls forecast alignment service.
3. Alignment service fetches:
   - actuals via `FuelHhService` (FUELHH)
   - forecasts via `WindForService` (WINDFOR)
4. Service aligns values by target time, computes errors, and returns monitoring points.
5. UI displays chart + metrics.
6. `collect.ts` can repeatedly call the same API to generate `forecast_data.json` for notebooks.

## How to Start the Application

### 1. Start Next.js app

From project root:

```bash
cp .env.example .env
pnpm install
pnpm dev
```

Open: [http://localhost:3000](http://localhost:3000)

### 2. Collect/refresh aggregated data (important)

In a second terminal (project root), while Next.js app is running:

```bash
pnpm dlx tsx collect.ts
```

This script calls `http://localhost:3000/api/monitor` and writes `forecast_data.json`.

Optional env vars for collection script (from `.env.local` or inline):

- `MONITOR_API_URL` (default: `http://localhost:3000/api/monitor`)
- `COLLECT_START_DATE` (default: `2025-01-01T00:00:00Z`)
- `COLLECT_END_DATE` (default: current time)
- `COLLECT_CHUNK_DAYS` (default: `30`)
- `COLLECT_OUTPUT_FILE` (default: `forecast_data.json`)

### 3. Run Jupyter notebooks

```bash
cd analysis
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install notebook ipykernel
python -m ipykernel install --user --name=analysis-env
jupyter notebook
```

Then open:

- `1_forecast_error_analysis.ipynb`
- `2_wind_reliability.ipynb`

Both notebooks expect `../forecast_data.json` to exist.

## Where I Used AI

- Used AI to better understand both actual and forecast API documentation.
- Used it in the backend for writing helper functions and some error classes.
- Helped handle edge cases (like missing timestamps) and fix minor filtering logic bugs.
- Mostly used after completing core features (commit: `feat: dashboard redesign with more information`) for improvements.
- In notebooks, used only for creating charts, improving visuals, and writing explanations/conclusions after analyzing data myself (no AI help in data prep, filtering, reasoning, or conclusions).
- Finally, used AI to review code quality and remove unused methods.
