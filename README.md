# CHARTCRAFT — Interactive Data Visualisation Studio

**Turn Your Data Into Visual Stories.**

CHARTCRAFT is a browser-based interactive data visualisation studio for transforming raw numerical datasets into accurate, customised, export-ready charts without writing code. Every step—manual data editing, CSV parsing, validation, chart rendering, image exporting, and project persistence—runs 100% locally inside the browser.

**Live Demo:** [https://chartcraft-interactive-data-visuali-three.vercel.app/](https://chartcraft-interactive-data-visuali-three.vercel.app/)

---

## Key Features

- **Clean Fresh-Start Experience**: Every new visitor starts with an untouched Dashboard and a blank, ready-to-type Studio canvas (no pre-loaded clutter), while returning users with unsaved edits get an optional, dismissible **Resume Draft** prompt.
- **Interactive Spreadsheet Data Editor**: Add, edit, and delete rows and columns inline; rename column headers; toggle columns between `Text/Category` and `Number`; and clear or load sample data on demand.
- **Intelligent Data Validation**: Ignores untouched blank rows, distinguishes missing cells from `0`, flags non-numeric text inside numerical columns, detects duplicate or empty categories, and enforces chart-specific requirements (such as non-negative values and a positive total for Pie Charts).
- **Client-Side CSV Import**: Drag-and-drop or browse local `.csv` files parsed in-browser with PapaParse, supporting automatic header detection, quoted values, ragged rows, and a downloadable sample CSV template.
- **Dynamic Chart Generation (Recharts)**:
  - **Bar Charts**: Vertical and horizontal orientations, multi-series support, adjustable bar thickness and corner radius, grid toggles, value labels, and interactive tooltips.
  - **Line Charts**: Single and multi-series trend lines, smooth or straight interpolation, line thickness controls, data point markers, and honest gaps for missing values.
  - **Pie & Donut Charts**: Percentage, raw value, or combined segment labels, adjustable inner cutout radius, and per-segment colour customisation.
- **Real-Time Customisation Studio**: Instantly edit chart titles (font size, weight, alignment, colour), X/Y axes (visibility, labels, typography, grid lines), legends (top/bottom/left/right placement, font styling, custom label overrides), canvas backgrounds, six built-in colour palettes, and active column mappings.
- **High-Resolution Image Export**: Download clean 2× PNG or JPEG chart images directly from the rendered canvas (including title and legend, without UI chrome) or inspect charts in fullscreen preview mode.
- **Local Project Management**: Save, update, duplicate, rename, search, filter, and delete projects in browser `LocalStorage`, with opt-in draft recovery for edited sessions, corruption recovery, and quota error handling.
- **Built-In Sample Datasets**: Includes five local demonstration datasets (*Monthly Sales Performance*, *Student Academic Results*, *Annual Company Revenue*, *Product Category Distribution*, and *Monthly Website Visitors*).
- **Responsive Design & Theme Support**: Adaptive three-panel desktop studio, tabbed tablet/mobile workspace, keyboard-accessible controls, and light/dark theme switching.

---

## Tech Stack

| Category | Technology |
| --- | --- |
| Framework | React 19 + TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS v4 |
| Charting | Recharts |
| CSV Parsing | PapaParse |
| Image Export | html-to-image |
| Icons | Lucide React |
| Persistence | Browser `LocalStorage` |

---

## Architecture & Project Structure

```text
src/
├── charts/
│   ├── BarChartView.tsx         # Vertical & horizontal Recharts bar renderer
│   ├── LineChartView.tsx        # Single & multi-series Recharts line renderer
│   ├── PieChartView.tsx         # Pie & donut chart renderer with custom labels
│   └── ChartLegend.tsx          # Configurable legend (top, bottom, left, right)
├── components/
│   ├── Navbar.tsx               # Top navigation, theme toggle, save trigger
│   ├── Dashboard.tsx            # Welcome hub, quick actions, recents, samples
│   ├── StudioWorkspace.tsx      # 3-panel desktop & tabbed mobile studio
│   ├── DataEditor.tsx           # Spreadsheet controls & validation summary
│   ├── DataTable.tsx            # Inline editable grid with cell diagnostics
│   ├── CSVImporter.tsx          # Local file upload, header mode, sample CSV
│   ├── ChartSelector.tsx        # Bar / Line / Pie switcher
│   ├── ChartPreview.tsx         # Live canvas, fullscreen mode, empty/error states
│   ├── ChartCustomizer.tsx      # Tabbed customisation sidebar
│   ├── TitleSettings.tsx        # Title typography & alignment controls
│   ├── AxisSettings.tsx         # X/Y axis visibility, titles, grids & sizing
│   ├── LegendSettings.tsx       # Legend placement, style & label overrides
│   ├── AppearanceSettings.tsx   # Palettes, series/slice colors & chart geometry
│   ├── ExportControls.tsx       # PNG / JPEG download controls
│   ├── ProjectsView.tsx         # Saved project library with search & filters
│   ├── ProjectCard.tsx          # Project summary card with open/rename/delete
│   ├── SaveProjectModal.tsx     # Save, update, copy, and rename modal
│   ├── ConfirmationModal.tsx    # Confirmation dialog for destructive actions
│   ├── DocumentationView.tsx    # Built-in usage & privacy guide
│   ├── EmptyState.tsx           # Reusable empty and error states
│   └── ToastNotification.tsx    # Accessible live notification stack
├── data/
│   ├── palettes.ts              # 6 curated chart colour palettes
│   └── sampleDatasets.ts        # 5 built-in datasets + starter table + sample CSV
├── hooks/
│   ├── useChartState.ts         # Synchronised dataset, config & session state
│   ├── useCSVImport.ts          # File parsing workflow hook
│   └── useLocalStorage.ts       # Project persistence & theme hooks
├── types/
│   ├── chart.ts                 # Chart configuration & processed output types
│   ├── dataset.ts               # Column, row & validation issue types
│   └── project.ts               # Project, view, toast & confirmation types
├── utils/
│   ├── dataValidation.ts        # Strict numeric parsing & chart-specific rules
│   ├── dataProcessing.ts        # Dataset transformation into chart series/slices
│   ├── csvParser.ts             # PapaParse wrapper & header/type inference
│   ├── chartExport.ts           # Client-side 2x PNG/JPEG exporter
│   └── storageManager.ts        # Safe LocalStorage read/write & validation
├── App.tsx
├── index.css
└── main.tsx
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ and **npm** (or **bun** / **pnpm**)

### Installation & Local Development

```bash
# 1. Clone the repository
git clone <your-repository-url>
cd chartcraft

# 2. Install dependencies
npm install

# 3. Start the local development server
npm run dev
```

The application will be available at `http://localhost:3000`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server on port `3000` |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Serves the production build locally for verification |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Removes build output artifacts |

---

## Workflow Overview

1. **Start from the Dashboard**: Create a new chart, import a local CSV file, reopen a saved project, or explore one of the five built-in sample datasets.
2. **Edit or Import Data**: Modify cells directly in the Data Editor, toggle column types (`#` Number vs. `T` Text), and resolve any highlighted validation issues.
3. **Choose & Customise a Chart**: Switch between Bar, Line, and Pie charts while keeping your dataset intact, then refine titles, axes, legends, palettes, and series colours in real time.
4. **Save & Export**: Save projects locally to your browser's `LocalStorage` and download clean PNG or JPEG images ready for reports and presentations.

---

## Privacy & Client-Only Architecture

- **Zero Backend or External APIs**: No database, authentication layer, analytics trackers, or external API calls.
- **Local Data Processing**: Uploaded CSV files and manually entered datasets never leave your browser.
- **Browser Storage Notice**: Saved projects are persisted in your browser's `LocalStorage`. Clearing browser site data or using a different browser or device will remove access to locally stored projects.

---

## License

This project is open source and available under the [Apache-2.0 License](LICENSE).
