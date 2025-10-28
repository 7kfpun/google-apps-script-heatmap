# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Google Apps Script project that creates a TradingView-style portfolio heatmap visualization for Google Sheets. It displays stock holdings as an interactive treemap where tile size represents portfolio allocation and color represents performance (daily change or total gain).

### Recent Updates (Latest)

**Major Improvements:**
- **Total Gain % Calculation**: Now correctly calculates as (Column S / Column L) * 100, representing total gain/loss including realized gains and dividends
- **Enhanced Tooltips**: Added comprehensive market metrics including Volume, Market Cap, P/E, EPS, Dividend Yield, Beta, YTD, and 52-week range data
- **2-Column Tooltip Layout**: Market metrics and 52-week range displayed in compact 2-column grid for better readability
- **Color Range Updates**: Total Gain mode now supports -300% to +300% symmetric range (previously -50% to +300%)
- **Percentage Format Fixes**: All percentage columns (P, V, AA, AB, AD) now correctly convert from decimal format (0.0044 → 0.44%)
- **Error Handling**: Added comprehensive error handling for malformed Change column data with logging
- **Stock Names**: Tooltips now display company names (Column D) alongside ticker symbols
- **Daily Gain Mode**: Added a “Daily $” tab that sizes tiles by absolute daily gain/loss while keeping colors tied to intraday percent moves
- **Total Gain Mode**: Added a “Total $” tab that sizes tiles by absolute unrealised + realised gain/loss while coloring by total gain percentage
- **Privacy Toggle**: Privacy button now cycles through Partial (showing only ticker/price/change) and Full (blank tiles/logos) modes, with tooltips disabled whenever privacy is active

**Technical Changes:**
- Backend now reads columns B through AD (previously B-P) to include all market metrics
- All percentage values from spreadsheet are converted from decimal to percentage by multiplying by 100
- Tooltip max-width increased to 350px with vertical scrolling support

## Architecture

### Two-File Structure

1. **code.gs** - Google Apps Script backend
   - `onOpen()`: Creates custom menu in Google Sheets UI
   - `showHeatmap()`: Opens the modal dialog with the visualization
   - `getPortfolioData()`: Parses portfolio data from columns B-AD of the active sheet

2. **Heatmap.html** - Frontend visualization
   - Self-contained HTML with inline CSS and JavaScript
   - Uses `google.script.run` API to communicate with backend
   - Implements squarified treemap algorithm for optimal tile layout
   - Renders interactive tiles with logos, prices, and performance metrics

### Data Flow

```
Google Sheet (columns B-AD)
    ↓ (getPortfolioData)
Apps Script parsing & calculation
    ↓ (google.script.run)
Frontend treemap rendering with tooltips
```

### Sheet Column Mapping

The script expects specific columns in the Google Sheet (row 1 contains headers):

**Columns A-N (Primary Data):**
- A: Last 30 days
- B: Stock (format: "NASDAQ:AAPL", "NYSE:TSLA", etc.)
- C: Short label
- D: Name
- E: Currency
- F: Google price
- G: Change (format: "-0.22 (0.05%)" - amount and percentage)
- H: Shares
- I: Change in Amount
- J: Market value (USD)
- K: Market value (HKD)
- L: Cost
- M: Cost / Shares
- N: Portfolio %

**Columns O-S (Gains/Losses):**
- O: Unrealised Gain/Loss (USD)
- P: Unrealised Gain/Loss (%)
- Q: Realised Gain/Loss
- R: Dividends Collected
- S: Total Gain/Loss

**Columns T-AD (Market Metrics):**
- T: Volume
- U: Market Cap (in Mil)
- V: Dividend Yield
- W: PE
- X: EPS
- Y: 52 Week High
- Z: 52 Week Low
- AA: % from high
- AB: % from low
- AC: Beta
- AD: YTD

**Note:** The script reads columns B through AD (see code.gs:31)

### Data Format Details

**Percentage Columns - Decimal to Percentage Conversion:**
Several columns store percentages as decimals in Google Sheets and must be converted by multiplying by 100:
- **Column P (Unrealised Gain/Loss %)**: 0.0044 → 0.44%
- **Column V (Dividend Yield)**: 0.0039 → 0.39%
- **Column AA (% from high)**: -0.0000 → -0.00%
- **Column AB (% from low)**: 0.4281 → 42.81%
- **Column AD (YTD)**: 0.1502 → 15.02%

These conversions happen in code.gs:81, 93, 98-101.

**Column G (Change) - Composite Format:**
The Change column contains both the absolute change amount and percentage change in a single cell:
- Format: `"-0.03 (-0.03%)"` or `"1.41 (0.73%)"`
- Components: `"[amount] ([percentage]%)"`
- The script extracts the percentage using regex: `/\(([+-]?\d+\.?\d*%)\)/` (see code.gs:53)
- Example parsing:
  - Input: `"-4.62 (-0.36%)"`
  - Extracted: `-0.36` (percentage only, used for daily change visualization)

**Column B (Stock) - Exchange Prefix Format:**
Stock symbols include exchange prefixes:
- NASDAQ stocks: `"NASDAQ:AAPL"`, `"NASDAQ:NVDA"`, `"NASDAQ:TSLA"`
- NYSE stocks: `"NYSE:TSM"`
- NYSEARCA (ETFs): `"NYSEARCA:VTI"`
- The script strips these prefixes for display: `symbol.replace('NASDAQ:', '').replace('NYSE:', '').replace('NYSEARCA:', '')` (see code.gs:46)

**Numeric Columns:**
All numeric values are stored as numbers (not formatted strings) in columns F, H-AD, except:
- Column G uses composite string format (described above)
- Currency values in J-L are raw numbers (e.g., 53680.00, not "$53,680.00")
- Percentage columns (P, V, AA, AB, AD) store as decimals and require *100 conversion

### Key Frontend Features

- **Treemap Algorithm**: Custom `squarify()` function creates proportional rectangular tiles
- **Dual Color Schemes**:
  - Daily mode: Red (-5%) → Gray (-0.5% to +0.5% neutral zone) → Green (+5%)
  - Total gain mode: Red (-300%) → Gray (-3% to +3% neutral zone) → Green (+300%)
- **Company Logos**: Fetched from Clearbit API using domain mapping (logoUrls object)
- **Enhanced Interactive Tooltips**:
  - Display stock name and ticker symbol
  - Show both Unrealized Gain % and Total Gain % (including realized gains)
  - 4 organized sections: Basic Info, Portfolio Info, Market Metrics (2-column), 52-Week Range (2-column)
  - Include all rich data: Volume, Market Cap, P/E, EPS, Dividend Yield, Beta, YTD, 52-week high/low
  - Max-width: 350px with vertical scrolling
- **Responsive Layout**: Tiles adjust font sizes and displayed information based on available space

## Development Commands

This is a Google Apps Script project. To work with it:

1. **Deploy to Google Sheets**:
   - Open Google Sheets
   - Extensions → Apps Script
   - Copy `code.gs` content to Code.gs
   - Create new HTML file named "Heatmap"
   - Copy `Heatmap.html` content to Heatmap.html
   - Save and refresh your spreadsheet

2. **Testing**:
   - Run from custom menu: "📊 Portfolio Heatmap" → "🔥 Show Heatmap"
   - View logs: Apps Script Editor → Executions

3. **Debugging**:
   - Backend: Use `Logger.log()` statements in code.gs
   - Frontend: Use browser DevTools console when modal is open

## Key Implementation Details

### Color Calculation

- **Daily Mode** (`getColor()` - Heatmap.html:439): Smooth gradient with gray neutral zone between -0.5% and +0.5%. Values clamped to -5% to +5% range.
- **Total Gain Mode** (`getColorForTotalGain()` - Heatmap.html:468): Symmetric range from -300% to +300% with gray neutral zone between -3% and +3%.

Both color functions prevent extreme outliers from skewing the visualization while maintaining visual distinction for significant movements.

### Total Gain % Calculation

The "Total Gain %" view uses a **different calculation** than "Unrealized Gain %":
- **Unrealized Gain %** (Column P): `(Market Value - Cost) / Cost * 100` - only paper gains
- **Total Gain %** (Calculated): `(Column S / Column L) * 100` - includes realized gains, dividends, and unrealized gains

This distinction is important: Total Gain represents the complete return on investment, while Unrealized Gain only shows current holdings performance.

### Treemap Layout

The `squarify()` algorithm (Heatmap.html:615) prioritizes aspect ratios close to 1:1 for better readability. It processes items in descending market value order and arranges them in horizontal rows. The algorithm dynamically adjusts row heights to minimize aspect ratio distortion.

### Logo Handling

Company logos are hardcoded in the `logoUrls` object (Heatmap.html:414-436) mapping ticker symbols to company domains. The frontend includes `onerror` handlers to gracefully hide missing logos. To add new logos, simply add entries like: `'SYMBOL': 'https://logo.clearbit.com/domain.com'`

### Error Handling

Comprehensive error handling throughout:
- **Backend** (code.gs:57-71): Try-catch around Change column parsing with detailed logging
- **Backend** (code.gs:136-139): Row-level error catching to prevent single bad row from breaking entire load
- **Backend** (code.gs:158-166): Top-level error catching returns `{success, data, error}` structure
- **Frontend** (Heatmap.html:905-913): User-friendly error display with retry button
- **Formatters** (Heatmap.html:498-574): All format functions check for `NaN` and invalid values

## Common Modifications

- **Add new stock logos**: Update `logoUrls` object in Heatmap.html:414-436
  - Example: `'TSLA': 'https://logo.clearbit.com/tesla.com'`
- **Adjust color ranges**:
  - Daily mode: Modify `getColor()` in Heatmap.html:439 (currently -5% to +5%)
  - Total gain mode: Modify `getColorForTotalGain()` in Heatmap.html:468 (currently -300% to +300%)
- **Change column mapping**: Update indices in code.gs:39-46 (column comments) and code.gs:73-101 (data extraction)
- **Add/remove tooltip sections**: Modify `showTooltip()` function in Heatmap.html:741-866
- **Customize UI styling**: Edit CSS in Heatmap.html:7-363
- **Change tooltip layout**: Modify grid layouts in Heatmap.html:805 (Market Metrics) and 837 (52-Week Range)

## Important Notes

1. **Percentage Format**: When adding new percentage columns from the spreadsheet, remember to multiply by 100 if they're stored as decimals (like columns P, V, AA, AB, AD)
2. **Total Gain vs Unrealized Gain**: These are different metrics - Total Gain includes realized gains and dividends from Column S, while Unrealized Gain is only paper gains from Column P
3. **Column Dependencies**: If you modify which columns are read (currently B-AD), update:
   - `dataRange` in code.gs:31
   - Column mapping comments in code.gs:40-46
   - Data extraction logic in code.gs:73-101
