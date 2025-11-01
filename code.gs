/**
 * Portfolio Heatmap - Complete Solution
 * TradingView-style visualization for Google Sheets
 */

function onOpen() {
  var ui = SpreadsheetApp.getUi();
  ui.createMenu('📊 Portfolio Heatmap')
    .addItem('🔥 Show Heatmap', 'showHeatmap')
    .addToUi();
}

function showHeatmap() {
  var html = HtmlService.createHtmlOutputFromFile('Heatmap')
    .setWidth(1400)
    .setHeight(900)
    .setTitle('Portfolio Heatmap');
  SpreadsheetApp.getUi().showModalDialog(html, 'Portfolio Heatmap');
}

function getPortfolioData() {
  try {
    var sheet = SpreadsheetApp.getActiveSheet();
    var lastRow = sheet.getLastRow();

    if (lastRow < 2) {
      throw new Error('No data found in sheet');
    }

    // Get data from columns B through AE (including rich data columns)
    var dataRange = sheet.getRange("B2:AE" + lastRow);
    var data = dataRange.getValues();

    var portfolioData = [];
    var totalValue = 0;

    data.forEach(function(row, index) {
      try {
        // Column mapping (0-indexed starting from B):
        // 0=B:Stock, 1=C:Short label, 2=D:Name, 3=E:Currency, 4=F:Google price
        // 5=G:Change (amount), 6=H:Change (%) (e.g. "0.25%")
        // 7=I:Shares, 8=J:Change in Amount, 9=K:Market value USD, 10=L:Market value HKD,
        // 11=M:Cost, 12=N:Cost/Shares, 13=O:Portfolio %,
        // 14=P:Unrealised Gain/Loss, 15=Q:Unrealised Gain/Loss (%)
        // 16=R:Realised Gain/Loss, 17=S:Dividends, 18=T:Total Gain/Loss
        // 19=U:Volume, 20=V:Market Cap, 21=W:Dividend Yield, 22=X:PE, 23=Y:EPS
        // 24=Z:52W High, 25=AA:52W Low, 26=AB:% from high, 27=AC:% from low, 28=AD:Beta, 29=AE:YTD

        var fullSymbol = row[0].toString(); // Column B: Stock
        var symbol = fullSymbol.replace('NASDAQ:', '').replace('NYSE:', '').replace('NYSEARCA:', '').trim();
        var stockName = row[2] ? row[2].toString() : symbol; // Column D: Name

        // Extract daily change percentage from Column H (index 6)
        var percentValue = row[6];
        var dailyChange = 0;

        try {
          if (percentValue !== null && percentValue !== '') {
            if (typeof percentValue === 'number') {
              // Values returned by GOOGLEFINANCE are decimals (e.g. 0.0123 = 1.23%).
              // If the sheet stores an already-converted percent (e.g. 1.23), keep it as-is.
              dailyChange = Math.abs(percentValue) < 1
                ? percentValue * 100
                : percentValue;
            } else {
              var numericPart = percentValue.toString().replace('%', '').trim();
              dailyChange = parseFloat(numericPart);
            }
          }
        } catch (e) {
          Logger.log('Error parsing daily change for row ' + (index + 2) + ': ' + e.toString());
          dailyChange = 0;
        }

        var googlePrice = parseFloat(row[4]) || 0; // Column F: Google price
        var shares = parseFloat(row[7]) || 0; // Column I: Shares
        var changeInAmount = parseFloat(row[8]) || 0; // Column J: Change in Amount (daily gain)
        var marketValueUSD = parseFloat(row[9]) || 0; // Column K: Market value USD
        var marketValueHKD = parseFloat(row[10]) || 0; // Column L: Market value HKD
        var cost = parseFloat(row[11]) || 0; // Column M: Cost
        var costPerShare = parseFloat(row[12]) || 0; // Column N: Cost/Shares
        var portfolioPct = parseFloat(row[13]) || 0; // Column O: Portfolio %
        var unrealizedGainUSD = parseFloat(row[14]) || 0; // Column P: Unrealised Gain/Loss
        var unrealizedGainPct = (parseFloat(row[15]) || 0) * 100; // Column Q: Unrealsed Gain/Loss (%) (convert from decimal to %)
        var totalGainLoss = parseFloat(row[18]) || 0; // Column T: Total Gain/Loss

        // Calculate total gain percentage: (Total Gain/Loss) / Cost * 100
        var totalGainPct = 0;
        if (cost !== 0) {
          totalGainPct = (totalGainLoss / cost) * 100;
        }

        // Rich data columns (T-AD)
        var volume = row[19] || 0; // Column U: Volume
        var marketCap = parseFloat(row[20]) || 0; // Column V: Market Cap (in Mil)
        var dividendYield = (parseFloat(row[21]) || 0) * 100; // Column W: Dividend Yield (convert from decimal to %)
        var pe = parseFloat(row[22]) || 0; // Column X: PE
        var eps = parseFloat(row[23]) || 0; // Column Y: EPS
        var week52High = parseFloat(row[24]) || 0; // Column Z: 52 Week High
        var week52Low = parseFloat(row[25]) || 0; // Column AA: 52 Week Low
        var pctFromHigh = (parseFloat(row[26]) || 0) * 100; // Column AB: % from high (convert from decimal to %)
        var pctFromLow = (parseFloat(row[27]) || 0) * 100; // Column AC: % from low (convert from decimal to %)
        var beta = parseFloat(row[28]) || 0; // Column AD: Beta
        var ytd = (parseFloat(row[29]) || 0) * 100; // Column AE: YTD (convert from decimal to %)

        if (symbol && marketValueUSD > 0) {
          portfolioData.push({
            symbol: symbol,
            fullSymbol: fullSymbol,
            stockName: stockName,
            googlePrice: googlePrice,
            shares: shares,
            marketValueUSD: marketValueUSD,
            marketValueHKD: marketValueHKD,
            cost: cost,
            costPerShare: costPerShare,
            portfolioPct: portfolioPct,
            dailyGainAmount: changeInAmount,
            dailyChange: dailyChange,
            unrealizedGainUSD: unrealizedGainUSD,
            unrealizedGainPct: unrealizedGainPct,
            totalGainLoss: totalGainLoss,
            totalGainPct: totalGainPct,
            volume: volume,
            marketCap: marketCap,
            dividendYield: dividendYield,
            pe: pe,
            eps: eps,
            week52High: week52High,
            week52Low: week52Low,
            pctFromHigh: pctFromHigh,
            pctFromLow: pctFromLow,
            beta: beta,
            ytd: ytd
          });

          totalValue += marketValueUSD;
        }
      } catch (e) {
        Logger.log('Error processing row ' + (index + 2) + ': ' + e.toString());
      }
    });

    // Calculate actual portfolio percentages
    portfolioData.forEach(function(item) {
      item.actualPct = (item.marketValueUSD / totalValue) * 100;
    });

    Logger.log('Processed ' + portfolioData.length + ' stocks');
    portfolioData.forEach(function(item) {
      Logger.log(item.symbol + ': dailyChange=' + item.dailyChange + '%, unrealizedGainPct=' + item.unrealizedGainPct + '%');
    });

    return {
      success: true,
      data: portfolioData,
      totalValue: totalValue,
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    Logger.log('Full error: ' + error.toString());
    return {
      success: false,
      error: error.toString(),
      data: []
    };
  }
}
