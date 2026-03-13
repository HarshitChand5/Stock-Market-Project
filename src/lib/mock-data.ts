// Mock stock data used when API keys are not configured
export interface StockData {
    symbol: string;
    companyName: string;
    price: number;
    change: number;
    changePercent: number;
    volume: number;
    marketCap: number;
    high52: number;
    low52: number;
    open: number;
    previousClose: number;
    dayHigh: number;
    dayLow: number;
}

export interface StockHistoryPoint {
    date: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}

export interface MarketIndex {
    name: string;
    symbol: string;
    value: number;
    change: number;
    changePercent: number;
}

export interface NewsItem {
    id: string;
    title: string;
    description: string;
    url: string;
    imageUrl: string;
    source: string;
    publishedAt: string;
    category: string;
}

export const mockStocks: StockData[] = [
    { symbol: "AAPL", companyName: "Apple Inc.", price: 178.72, change: 2.34, changePercent: 1.33, volume: 54_302_100, marketCap: 2_780_000_000_000, high52: 199.62, low52: 124.17, open: 176.38, previousClose: 176.38, dayHigh: 179.43, dayLow: 175.82 },
    { symbol: "MSFT", companyName: "Microsoft Corp.", price: 378.91, change: 4.12, changePercent: 1.10, volume: 22_145_600, marketCap: 2_810_000_000_000, high52: 384.30, low52: 275.37, open: 374.79, previousClose: 374.79, dayHigh: 380.12, dayLow: 373.50 },
    { symbol: "GOOGL", companyName: "Alphabet Inc.", price: 141.80, change: -0.56, changePercent: -0.39, volume: 18_923_400, marketCap: 1_780_000_000_000, high52: 153.78, low52: 102.21, open: 142.36, previousClose: 142.36, dayHigh: 143.10, dayLow: 140.92 },
    { symbol: "AMZN", companyName: "Amazon.com Inc.", price: 178.25, change: 3.76, changePercent: 2.15, volume: 42_567_800, marketCap: 1_850_000_000_000, high52: 189.77, low52: 118.35, open: 174.49, previousClose: 174.49, dayHigh: 179.10, dayLow: 173.82 },
    { symbol: "NVDA", companyName: "NVIDIA Corp.", price: 875.28, change: 18.43, changePercent: 2.15, volume: 38_456_200, marketCap: 2_160_000_000_000, high52: 974.00, low52: 298.06, open: 856.85, previousClose: 856.85, dayHigh: 882.50, dayLow: 852.30 },
    { symbol: "META", companyName: "Meta Platforms", price: 505.75, change: -3.21, changePercent: -0.63, volume: 15_234_500, marketCap: 1_290_000_000_000, high52: 531.49, low52: 274.38, open: 508.96, previousClose: 508.96, dayHigh: 511.20, dayLow: 503.15 },
    { symbol: "TSLA", companyName: "Tesla Inc.", price: 238.45, change: -5.67, changePercent: -2.32, volume: 98_123_400, marketCap: 757_000_000_000, high52: 299.29, low52: 152.37, open: 244.12, previousClose: 244.12, dayHigh: 245.80, dayLow: 236.20 },
    { symbol: "JPM", companyName: "JPMorgan Chase", price: 195.12, change: 1.89, changePercent: 0.98, volume: 8_456_200, marketCap: 562_000_000_000, high52: 200.94, low52: 135.19, open: 193.23, previousClose: 193.23, dayHigh: 196.30, dayLow: 192.50 },
    { symbol: "V", companyName: "Visa Inc.", price: 279.55, change: 0.87, changePercent: 0.31, volume: 6_789_100, marketCap: 572_000_000_000, high52: 290.96, low52: 227.79, open: 278.68, previousClose: 278.68, dayHigh: 280.90, dayLow: 277.60 },
    { symbol: "WMT", companyName: "Walmart Inc.", price: 165.32, change: 1.23, changePercent: 0.75, volume: 7_234_500, marketCap: 445_000_000_000, high52: 169.94, low52: 132.37, open: 164.09, previousClose: 164.09, dayHigh: 166.10, dayLow: 163.50 },
    { symbol: "BRK.B", companyName: "Berkshire Hathaway", price: 408.90, change: 2.15, changePercent: 0.53, volume: 3_456_700, marketCap: 885_000_000_000, high52: 416.67, low52: 325.00, open: 406.75, previousClose: 406.75, dayHigh: 410.20, dayLow: 405.30 },
    { symbol: "UNH", companyName: "UnitedHealth Group", price: 527.80, change: -4.56, changePercent: -0.86, volume: 2_891_300, marketCap: 489_000_000_000, high52: 554.70, low52: 436.38, open: 532.36, previousClose: 532.36, dayHigh: 533.90, dayLow: 525.10 },
];

export const mockIndices: MarketIndex[] = [
    { name: "S&P 500", symbol: "SPX", value: 5_021.84, change: 21.37, changePercent: 0.43 },
    { name: "Dow Jones", symbol: "DJI", value: 38_996.39, change: 134.58, changePercent: 0.35 },
    { name: "NASDAQ", symbol: "IXIC", value: 15_996.82, change: 78.81, changePercent: 0.50 },
    { name: "Russell 2000", symbol: "RUT", value: 2_047.69, change: -8.35, changePercent: -0.41 },
];

export function generateMockHistory(days: number = 90, basePrice: number = 150): StockHistoryPoint[] {
    const history: StockHistoryPoint[] = [];
    let price = basePrice;
    const now = new Date();

    for (let i = days; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        if (date.getDay() === 0 || date.getDay() === 6) continue;

        const volatility = (Math.random() - 0.48) * 5;
        price = Math.max(price + volatility, basePrice * 0.7);
        const dayRange = Math.random() * 4 + 1;
        const open = price - (Math.random() * dayRange - dayRange / 2);
        const close = price;
        const high = Math.max(open, close) + Math.random() * 2;
        const low = Math.min(open, close) - Math.random() * 2;

        history.push({
            date: date.toISOString().split("T")[0],
            open: parseFloat(open.toFixed(2)),
            high: parseFloat(high.toFixed(2)),
            low: parseFloat(low.toFixed(2)),
            close: parseFloat(close.toFixed(2)),
            volume: Math.floor(Math.random() * 50000000) + 10000000,
        });
    }

    return history;
}

export function generateMockPrediction(currentPrice: number, days: number = 7): { date: string; predicted: number; lower: number; upper: number }[] {
    const predictions = [];
    let price = currentPrice;
    const now = new Date();

    for (let i = 1; i <= days; i++) {
        const date = new Date(now);
        date.setDate(date.getDate() + i);
        const change = (Math.random() - 0.45) * 3;
        price += change;
        const confidence = 2 + Math.random() * 3;
        predictions.push({
            date: date.toISOString().split("T")[0],
            predicted: parseFloat(price.toFixed(2)),
            lower: parseFloat((price - confidence).toFixed(2)),
            upper: parseFloat((price + confidence).toFixed(2)),
        });
    }

    return predictions;
}

export const mockNews: NewsItem[] = [
    { id: "1", title: "Fed Signals Potential Rate Cut in Coming Months", description: "Federal Reserve officials hinted at possible interest rate reductions as inflation shows signs of cooling, boosting market sentiment across major indices.", url: "#", imageUrl: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&h=250&fit=crop", source: "Reuters", publishedAt: "2024-02-15T10:30:00Z", category: "economy" },
    { id: "2", title: "NVIDIA Surpasses Expectations with Record Quarter", description: "NVIDIA reported record quarterly revenue driven by unprecedented demand for AI chips, sending shares soaring in after-hours trading.", url: "#", imageUrl: "https://images.unsplash.com/photo-1639322537228-f710d846310a?w=400&h=250&fit=crop", source: "Bloomberg", publishedAt: "2024-02-15T09:00:00Z", category: "tech" },
    { id: "3", title: "Apple Unveils New AI Strategy at Developer Conference", description: "Apple announced a comprehensive AI integration plan across its product lineup, signaling a major shift in the company's strategic direction.", url: "#", imageUrl: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400&h=250&fit=crop", source: "CNBC", publishedAt: "2024-02-14T14:20:00Z", category: "tech" },
    { id: "4", title: "Global Markets Rally on Strong Economic Data", description: "Stock markets around the world surged as key economic indicators pointed to resilient growth despite ongoing geopolitical uncertainties.", url: "#", imageUrl: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=400&h=250&fit=crop", source: "Financial Times", publishedAt: "2024-02-14T08:45:00Z", category: "markets" },
    { id: "5", title: "Tesla Announces Breakthrough in Battery Technology", description: "Tesla revealed a next-generation battery cell that promises 40% more range and significantly lower production costs, potentially revolutionizing the EV market.", url: "#", imageUrl: "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=400&h=250&fit=crop", source: "TechCrunch", publishedAt: "2024-02-13T16:00:00Z", category: "tech" },
    { id: "6", title: "Cryptocurrency Market Sees Renewed Institutional Interest", description: "Major financial institutions are increasing their crypto holdings as Bitcoin approaches new highs, signaling growing mainstream adoption.", url: "#", imageUrl: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=400&h=250&fit=crop", source: "CoinDesk", publishedAt: "2024-02-13T11:30:00Z", category: "crypto" },
];

export const learningContent = [
    {
        category: "Stock Market Basics",
        items: [
            { title: "What is the Stock Market?", slug: "what-is-stock-market", summary: "Learn the fundamentals of stock markets, how they work, and why they exist.", content: "The stock market is a collection of exchanges where stocks (pieces of ownership in businesses) are traded. It provides a platform for companies to raise capital by selling shares and for investors to buy and sell those shares.\n\n## How Does It Work?\n\nWhen a company decides to go public, it conducts an Initial Public Offering (IPO), listing its shares on a stock exchange. After the IPO, investors can buy and sell these shares on the secondary market.\n\n## Key Players\n\n- **Investors**: Individuals or institutions who buy stocks\n- **Brokers**: Intermediaries who execute trades\n- **Market Makers**: Firms that provide liquidity\n- **Regulators**: Bodies like the SEC that ensure fair markets\n\n## Why Invest in Stocks?\n\n1. **Capital Appreciation**: Stock prices can increase over time\n2. **Dividends**: Some companies share profits with shareholders\n3. **Ownership**: Stockholders own a piece of the company\n4. **Liquidity**: Stocks can be easily bought and sold" },
            { title: "Understanding NSE and BSE", slug: "nse-bse-explained", summary: "A comprehensive guide to India's two major stock exchanges.", content: "## National Stock Exchange (NSE)\n\nThe NSE is India's largest stock exchange by trading volume. Established in 1992, it introduced electronic trading in India.\n\n### Key Features\n- **NIFTY 50**: The benchmark index comprising 50 major stocks\n- **Fully electronic**: All trading is done electronically\n- **Derivatives**: Offers futures and options trading\n\n## Bombay Stock Exchange (BSE)\n\nThe BSE, established in 1875, is Asia's oldest stock exchange.\n\n### Key Features\n- **SENSEX**: The benchmark index comprising 30 major stocks\n- **Historical significance**: One of the world's oldest exchanges\n- **Wide listing**: Over 5,000 companies listed" },
            { title: "How to Buy Your First Stock", slug: "how-to-buy-stocks", summary: "Step-by-step guide to purchasing your first stock.", content: "## Step 1: Open a Brokerage Account\n\nChoose a reputable broker that offers the features you need. Consider:\n- Commission fees\n- Research tools\n- User interface\n- Customer support\n\n## Step 2: Fund Your Account\n\nTransfer money to your brokerage account via bank transfer.\n\n## Step 3: Research Stocks\n\nBefore buying, research companies using:\n- Financial statements\n- Industry analysis\n- Analyst ratings\n- Price history\n\n## Step 4: Place Your Order\n\n- **Market Order**: Buy at current price\n- **Limit Order**: Buy at a specific price or better\n- **Stop Order**: Buy once price reaches a certain level\n\n## Step 5: Monitor Your Investment\n\nRegularly review your portfolio and stay informed about your investments." },
        ],
    },
    {
        category: "Technical Analysis",
        items: [
            { title: "Introduction to Technical Analysis", slug: "technical-analysis-intro", summary: "Learn how to read charts and identify trading patterns.", content: "## What is Technical Analysis?\n\nTechnical analysis is the study of past market data, primarily price and volume, to forecast future price movements.\n\n## Core Principles\n\n1. **Price discounts everything**: All known information is reflected in the price\n2. **Prices move in trends**: Once a trend is established, it tends to continue\n3. **History repeats itself**: Chart patterns tend to recur\n\n## Key Tools\n\n- **Candlestick Charts**: Show open, high, low, close prices\n- **Moving Averages**: Smooth out price data to identify trends\n- **RSI (Relative Strength Index)**: Measures momentum\n- **MACD**: Shows trend direction and momentum\n- **Bollinger Bands**: Measure volatility" },
            { title: "Chart Patterns Every Trader Should Know", slug: "chart-patterns", summary: "Master the most important chart patterns for trading.", content: "## Reversal Patterns\n\n### Head and Shoulders\nA bearish reversal pattern with three peaks, the middle one being the highest.\n\n### Double Top/Bottom\nTwo consecutive peaks/troughs at roughly the same price level.\n\n## Continuation Patterns\n\n### Flags and Pennants\nShort-term consolidation patterns that occur within a strong trend.\n\n### Triangles\n- **Ascending**: Higher lows, flat tops (bullish)\n- **Descending**: Flat bottoms, lower highs (bearish)\n- **Symmetrical**: Can break either way" },
        ],
    },
    {
        category: "Fundamental Analysis",
        items: [
            { title: "Understanding Financial Statements", slug: "financial-statements", summary: "Learn to read and analyze income statements, balance sheets, and cash flow statements.", content: "## The Three Main Financial Statements\n\n### 1. Income Statement\nShows revenue, expenses, and profit over a period.\n- **Revenue**: Total sales\n- **Cost of Goods Sold**: Direct costs\n- **Gross Profit**: Revenue minus COGS\n- **Net Income**: Bottom line profit\n\n### 2. Balance Sheet\nA snapshot of assets, liabilities, and equity.\n- **Assets = Liabilities + Equity**\n- **Current vs Non-Current** classifications\n\n### 3. Cash Flow Statement\nTracks actual cash movement:\n- **Operating Activities**: Core business operations\n- **Investing Activities**: Capital expenditures\n- **Financing Activities**: Debt and equity transactions" },
            { title: "Key Financial Ratios", slug: "financial-ratios", summary: "Essential ratios for evaluating stock value and company health.", content: "## Valuation Ratios\n\n- **P/E Ratio**: Price / Earnings per Share\n- **P/B Ratio**: Price / Book Value per Share\n- **PEG Ratio**: P/E / Earnings Growth Rate\n\n## Profitability Ratios\n\n- **ROE**: Net Income / Shareholders' Equity\n- **ROA**: Net Income / Total Assets\n- **Profit Margin**: Net Income / Revenue\n\n## Liquidity Ratios\n\n- **Current Ratio**: Current Assets / Current Liabilities\n- **Quick Ratio**: (Current Assets - Inventory) / Current Liabilities\n\n## Debt Ratios\n\n- **Debt-to-Equity**: Total Debt / Shareholders' Equity\n- **Interest Coverage**: EBIT / Interest Expense" },
        ],
    },
    {
        category: "Risk Management",
        items: [
            { title: "Portfolio Diversification Strategies", slug: "diversification", summary: "Learn how to spread risk across different investments.", content: "## Why Diversify?\n\nDiversification reduces risk by spreading investments across:\n- Different stocks\n- Different sectors\n- Different asset classes\n- Different geographies\n\n## The Core-Satellite Approach\n\n1. **Core (60-70%)**: Broad market index funds\n2. **Satellite (30-40%)**: Individual stocks and sector funds\n\n## Rules of Thumb\n\n- Don't put more than 5% in any single stock\n- Hold at least 15-20 stocks for adequate diversification\n- Include both growth and value stocks\n- Consider international exposure" },
            { title: "Common Beginner Mistakes to Avoid", slug: "beginner-mistakes", summary: "Learn from the most common investing mistakes beginners make.", content: "## Top Mistakes\n\n### 1. Emotional Trading\nDon't let fear or greed drive your decisions. Stick to your plan.\n\n### 2. Not Doing Research\nNever invest in something you don't understand.\n\n### 3. Trying to Time the Market\nConsistent investing beats market timing for most investors.\n\n### 4. Ignoring Fees\nHigh fees can significantly erode your returns over time.\n\n### 5. Lack of Diversification\nDon't put all your eggs in one basket.\n\n### 6. Panic Selling\nMarket downturns are normal. Stay the course.\n\n### 7. Following Hot Tips\nDo your own research instead of following social media tips." },
        ],
    },
];
