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

    // Get data from columns B through AD (including rich data columns)
    var dataRange = sheet.getRange("B2:AD" + lastRow);
    var data = dataRange.getValues();

    var portfolioData = [];
    var totalValue = 0;

    data.forEach(function(row, index) {
      try {
        // Column mapping (0-indexed starting from B):
        // 0=B:Stock, 1=C:Short label, 2=D:Name, 3=E:Currency, 4=F:Google price, 5=G:Change (with percentage)
        // 6=H:Shares, 7=I:Change in Amount, 8=J:Market value USD, 9=K:Market value HKD,
        // 10=L:Cost, 11=M:Cost/Shares, 12=N:Portfolio %,
        // 13=O:Unrealised Gain/Loss, 14=P:Unrealised Gain/Loss (%)
        // 15=Q:Realised Gain/Loss, 16=R:Dividends, 17=S:Total Gain/Loss
        // 18=T:Volume, 19=U:Market Cap, 20=V:Dividend Yield, 21=W:PE, 22=X:EPS
        // 23=Y:52W High, 24=Z:52W Low, 25=AA:% from high, 26=AB:% from low, 27=AC:Beta, 28=AD:YTD

        var fullSymbol = row[0].toString(); // Column B: Stock
        var symbol = fullSymbol.replace('NASDAQ:', '').replace('NYSE:', '').replace('NYSEARCA:', '').trim();
        var stockName = row[2] ? row[2].toString() : symbol; // Column D: Name

        // Extract daily change percentage from Column G (index 5)
        // Format: "-0.22 (0.05%)" - we want the percentage in parentheses
        var changeText = row[5] ? row[5].toString() : '0';
        var dailyChange = 0;

        try {
          var percentMatch = changeText.match(/\(([+-]?\d+\.?\d*%)\)/);
          if (percentMatch) {
            dailyChange = parseFloat(percentMatch[1].replace('%', ''));
            if (isNaN(dailyChange)) {
              Logger.log('Warning: Invalid daily change format for row ' + (index + 2) + ': ' + changeText);
              dailyChange = 0;
            }
          } else if (changeText !== '0' && changeText !== '') {
            Logger.log('Warning: Could not parse daily change for row ' + (index + 2) + ': ' + changeText);
          }
        } catch (e) {
          Logger.log('Error parsing daily change for row ' + (index + 2) + ': ' + e.toString());
          dailyChange = 0;
        }

        var googlePrice = parseFloat(row[4]) || 0; // Column F: Google price
        var shares = parseFloat(row[6]) || 0; // Column H: Shares
        var changeInAmount = parseFloat(row[7]) || 0; // Column I: Change in Amount (daily gain)
        var marketValueUSD = parseFloat(row[8]) || 0; // Column J: Market value USD
        var marketValueHKD = parseFloat(row[9]) || 0; // Column K: Market value HKD
        var cost = parseFloat(row[10]) || 0; // Column L: Cost
        var costPerShare = parseFloat(row[11]) || 0; // Column M: Cost/Shares
        var portfolioPct = parseFloat(row[12]) || 0; // Column N: Portfolio %
        var unrealizedGainUSD = parseFloat(row[13]) || 0; // Column O: Unrealised Gain/Loss
        var unrealizedGainPct = (parseFloat(row[14]) || 0) * 100; // Column P: Unrealised Gain/Loss (%) (convert from decimal to %)
        var totalGainLoss = parseFloat(row[17]) || 0; // Column S: Total Gain/Loss

        // Calculate total gain percentage: (Total Gain/Loss) / Cost * 100
        var totalGainPct = 0;
        if (cost !== 0) {
          totalGainPct = (totalGainLoss / cost) * 100;
        }

        // Rich data columns (T-AD)
        var volume = row[18] || 0; // Column T: Volume
        var marketCap = parseFloat(row[19]) || 0; // Column U: Market Cap (in Mil)
        var dividendYield = (parseFloat(row[20]) || 0) * 100; // Column V: Dividend Yield (convert from decimal to %)
        var pe = parseFloat(row[21]) || 0; // Column W: PE
        var eps = parseFloat(row[22]) || 0; // Column X: EPS
        var week52High = parseFloat(row[23]) || 0; // Column Y: 52 Week High
        var week52Low = parseFloat(row[24]) || 0; // Column Z: 52 Week Low
        var pctFromHigh = (parseFloat(row[25]) || 0) * 100; // Column AA: % from high (convert from decimal to %)
        var pctFromLow = (parseFloat(row[26]) || 0) * 100; // Column AB: % from low (convert from decimal to %)
        var beta = parseFloat(row[27]) || 0; // Column AC: Beta
        var ytd = (parseFloat(row[28]) || 0) * 100; // Column AD: YTD (convert from decimal to %)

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
