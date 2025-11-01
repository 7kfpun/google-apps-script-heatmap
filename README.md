# Portfolio Heatmap (Google Apps Script)

Interactive, TradingView-inspired heatmap for visualizing your stock portfolio directly within Google Sheets.

## Files

| File | Description |
| --- | --- |
| `code.gs` | Google Apps Script backend that fetches and prepares portfolio data from the sheet. |
| `Heatmap.html` | Frontend heatmap UI (HTML/CSS/JS) rendered in the Google Sheets modal dialog. |

## Getting Started

1. Open your Google Sheet and launch Apps Script (`Extensions > Apps Script`).
2. Replace the default files with the contents of `code.gs` and `Heatmap.html`.
3. Verify your sheet matches the layout described below.
4. Refresh the spreadsheet and use **📊 Portfolio Heatmap → 🔥 Show Heatmap**.
5. Explore the Daily/Total and Privacy toggles to change the view or mask sensitive data.

## Sheet Layout

Configure your data starting in row 1 with headers across columns A through AE.

| Column | Header | Used in Heatmap | Requirement | Example Formula* |
| --- | --- | --- | --- | --- |
| A | Last 30 days | No | Optional | — |
| B | Stock | Yes (ticker lookup, tooltips) | **Required** | — |
| C | Short label | No | Optional | — |
| D | Name | Yes (tooltip) | Optional (falls back to ticker) | — |
| E | Currency | No | Optional | — |
| F | Google price | Yes (tile value, tooltip) | Recommended | `=GOOGLEFINANCE(B2,"price")` |
| G | Change | No (legacy) | Optional | `=GOOGLEFINANCE(B2,"change")` |
| H | % | Yes (Daily % view) | **Required** for Daily % | `=GOOGLEFINANCE(B2,"changepct")` |
| I | Shares | Tooltip only | Optional | — |
| J | Change in Amount | Yes (Daily $ view) | **Required** for Daily $ | `=GOOGLEFINANCE(B2,"change") * I2` |
| K | Market value (USD) | Yes (tile sizing, totals) | **Required** | — |
| L | Market value (HKD) | No (legacy) | Optional | — |
| M | Cost | Tooltip only | Optional | — |
| N | Cost / Shares | Tooltip only | Optional | — |
| O | Portfolio % | Tooltip only | Optional | — |
| P | Unrealised Gain/Loss | Tooltip only | Optional | — |
| Q | Unrealised Gain/Loss (%) | Tooltip only | Optional | — |
| R | Realised Gain/Loss | Tooltip only | Optional | — |
| S | Dividends Collected | Tooltip only | Optional | — |
| T | Total Gain/Loss | Yes (Total $ view) | **Required** for Total $ | — |
| U | Volume | Tooltip only | Optional | `=GOOGLEFINANCE(B2,"volume")` |
| V | Market Cap (in Mil) | Tooltip only | Optional | `=GOOGLEFINANCE(B2,"marketcap") / 1000000` |
| W | Dividend Yield | Tooltip only | Optional | `=GOOGLEFINANCE(B2,"yield")` |
| X | PE | Tooltip only | Optional | `=GOOGLEFINANCE(B2,"pe")` |
| Y | EPS | Tooltip only | Optional | `=GOOGLEFINANCE(B2,"eps")` |
| Z | 52 Week High | Tooltip only | Optional | `=GOOGLEFINANCE(B2,"high52")` |
| AA | 52 Week Low | Tooltip only | Optional | `=GOOGLEFINANCE(B2,"low52")` |
| AB | % from high | Tooltip only | Optional | — |
| AC | % from low | Tooltip only | Optional | — |
| AD | Beta | Tooltip only | Optional | `=GOOGLEFINANCE(B2,"beta")` |
| AE | YTD | Tooltip only | Optional | — |

*Adjust row references (`B2`, `I2`, etc.) for your sheet. Wrap formulas with `IFERROR`/`IF` if you prefer suppressing blank results.

### Data Formatting Tips

- **Decimal-based percentages** (columns Q, W, AB, AC, AE) should remain in decimal format in the sheet (e.g. `0.1234` for 12.34%). The script converts them to percentages for display.
- **Daily % (column H)** can be stored as a decimal (e.g. `0.0123`) or as a formatted percentage/string (e.g. `1.23%`). Numeric values with an absolute value under 1 are treated as decimals and scaled by 100.
- **Market values**: Provide USD (column K) and HKD (column L) values where available. If HKD isn’t used, leave it at 0.
- **Logos**: Extend the `logoUrls` map in `Heatmap.html` with Clearbit domains for any additional tickers.
- **Privacy toggles**: Activated from the UI; no sheet changes required.

### Running the Heatmap

1. Switch between Daily %, Total Gain %, Daily $, or Total $ using the toggle group at the top of the modal.
2. Use the Privacy button to mask values when presenting or recording screens.
3. Hover any tile to see detailed metrics in the tooltip (disabled while privacy mode is active).
