// Mock Stock Data
const mockStockData = {
    AAPL: {
        name: 'Apple Inc.',
        symbol: 'AAPL',
        price: 178.45,
        change: 2.35,
        changePercent: 1.33,
        marketCap: '2.8T',
        volume: '52.3M',
        high52: 199.62,
        low52: 164.08
    },
    TSLA: {
        name: 'Tesla, Inc.',
        symbol: 'TSLA',
        price: 242.84,
        change: -3.21,
        changePercent: -1.30,
        marketCap: '771.2B',
        volume: '98.7M',
        high52: 299.29,
        low52: 152.37
    },
    MSFT: {
        name: 'Microsoft Corporation',
        symbol: 'MSFT',
        price: 378.91,
        change: 5.67,
        changePercent: 1.52,
        marketCap: '2.8T',
        volume: '23.4M',
        high52: 384.30,
        low52: 309.45
    },
    GOOGL: {
        name: 'Alphabet Inc.',
        symbol: 'GOOGL',
        price: 141.80,
        change: 1.92,
        changePercent: 1.37,
        marketCap: '1.8T',
        volume: '28.9M',
        high52: 153.78,
        low52: 121.46
    },
    AMZN: {
        name: 'Amazon.com, Inc.',
        symbol: 'AMZN',
        price: 178.25,
        change: -2.15,
        changePercent: -1.19,
        marketCap: '1.8T',
        volume: '45.6M',
        high52: 191.70,
        low52: 139.52
    }
};

// State
let currentSymbol = 'AAPL';
let currentRange = '1D';
let autoRefreshInterval = null;
let priceChart = null;
let volumeChart = null;

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const refreshBtn = document.getElementById('refreshBtn');
const themeToggle = document.getElementById('themeToggle');
const lastUpdated = document.getElementById('lastUpdated');
const loadingState = document.getElementById('loadingState');
const errorState = document.getElementById('errorState');
const summaryContent = document.getElementById('summaryContent');
const retryBtn = document.getElementById('retryBtn');
const autoRefreshToggle = document.getElementById('autoRefreshToggle');
const addToWatchlistBtn = document.getElementById('addToWatchlist');
const watchlistContent = document.getElementById('watchlistContent');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadStockData(currentSymbol);
    setupEventListeners();
    loadWatchlist();
    updateLastUpdatedTime();
});

// Event Listeners
function setupEventListeners() {
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    refreshBtn.addEventListener('click', () => {
        refreshBtn.style.transform = 'rotate(360deg)';
        setTimeout(() => refreshBtn.style.transform = '', 600);
        loadStockData(currentSymbol);
    });
    
    themeToggle.addEventListener('click', toggleTheme);
    retryBtn.addEventListener('click', () => loadStockData(currentSymbol));
    autoRefreshToggle.addEventListener('change', handleAutoRefresh);
    addToWatchlistBtn.addEventListener('click', addToWatchlist);
    
    document.querySelectorAll('.time-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentRange = e.target.dataset.range;
            updateCharts();
        });
    });
}

// Search Handler
function handleSearch() {
    const symbol = searchInput.value.trim().toUpperCase();
    if (symbol) {
        currentSymbol = symbol;
        loadStockData(symbol);
    }
}

// Load Stock Data
function loadStockData(symbol) {
    showLoading();
    
    setTimeout(() => {
        const stockData = mockStockData[symbol];
        
        if (stockData) {
            displayStockData(stockData);
            updateCharts();
            updateLastUpdatedTime();
            hideLoading();
        } else {
            showError();
        }
    }, 800);
}

// Display Stock Data
function displayStockData(data) {
    document.getElementById('companyName').textContent = data.name;
    document.getElementById('stockSymbol').textContent = data.symbol;
    
    const priceElement = document.getElementById('currentPrice');
    animateValue(priceElement, 0, data.price, 800, true);
    
    const changeElement = document.getElementById('priceChange');
    const isPositive = data.change >= 0;
    changeElement.className = `price-change ${isPositive ? 'positive' : 'negative'}`;
    changeElement.textContent = `${isPositive ? '+' : ''}$${Math.abs(data.change).toFixed(2)} (${isPositive ? '+' : ''}${data.changePercent.toFixed(2)}%)`;
    
    document.getElementById('marketCap').textContent = data.marketCap;
    document.getElementById('volume').textContent = data.volume;
    document.getElementById('high52').textContent = `$${data.high52.toFixed(2)}`;
    document.getElementById('low52').textContent = `$${data.low52.toFixed(2)}`;
}

// Animate Number
function animateValue(element, start, end, duration, isCurrency = false) {
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const value = start + (end - start) * progress;
        
        element.textContent = isCurrency ? `$${value.toFixed(2)}` : value.toFixed(2);
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// Generate Mock Chart Data
function generateChartData(range) {
    const basePrice = mockStockData[currentSymbol]?.price || 100;
    const dataPoints = {
        '1D': 24,
        '1W': 7,
        '1M': 30,
        '1Y': 12
    };
    
    const count = dataPoints[range] || 24;
    const labels = [];
    const prices = [];
    const volumes = [];
    
    for (let i = 0; i < count; i++) {
        const variance = (Math.random() - 0.5) * 10;
        prices.push(basePrice + variance);
        volumes.push(Math.floor(Math.random() * 50000000) + 10000000);
        
        if (range === '1D') {
            labels.push(`${i}:00`);
        } else if (range === '1W') {
            labels.push(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]);
        } else if (range === '1M') {
            labels.push(`Day ${i + 1}`);
        } else {
            labels.push(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i]);
        }
    }
    
    return { labels, prices, volumes };
}

// Update Charts
function updateCharts() {
    const data = generateChartData(currentRange);
    
    if (priceChart) priceChart.destroy();
    if (volumeChart) volumeChart.destroy();
    
    const isDark = !document.body.classList.contains('light-mode');
    const textColor = isDark ? '#a0aec0' : '#4a5568';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    
    // Price Chart
    const priceCtx = document.getElementById('priceChart').getContext('2d');
    priceChart = new Chart(priceCtx, {
        type: 'line',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Price',
                data: data.prices,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 6,
                pointHoverBackgroundColor: '#667eea'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: isDark ? 'rgba(21, 25, 50, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                    titleColor: textColor,
                    bodyColor: textColor,
                    borderColor: gridColor,
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: (context) => `$${context.parsed.y.toFixed(2)}`
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: gridColor },
                    ticks: { color: textColor }
                },
                y: {
                    grid: { color: gridColor },
                    ticks: {
                        color: textColor,
                        callback: (value) => `$${value.toFixed(0)}`
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });
    
    // Volume Chart
    const volumeCtx = document.getElementById('volumeChart').getContext('2d');
    volumeChart = new Chart(volumeCtx, {
        type: 'bar',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Volume',
                data: data.volumes,
                backgroundColor: data.volumes.map((_, i) => 
                    i > 0 && data.prices[i] > data.prices[i - 1] 
                        ? 'rgba(72, 187, 120, 0.6)' 
                        : 'rgba(245, 101, 101, 0.6)'
                ),
                borderColor: 'transparent',
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: isDark ? 'rgba(21, 25, 50, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                    titleColor: textColor,
                    bodyColor: textColor,
                    borderColor: gridColor,
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: (context) => `${(context.parsed.y / 1000000).toFixed(2)}M`
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: gridColor },
                    ticks: { color: textColor }
                },
                y: {
                    grid: { color: gridColor },
                    ticks: {
                        color: textColor,
                        callback: (value) => `${(value / 1000000).toFixed(0)}M`
                    }
                }
            }
        }
    });
}

// Theme Toggle
function toggleTheme() {
    document.body.classList.toggle('light-mode');
    themeToggle.textContent = document.body.classList.contains('light-mode') ? '☀️' : '🌙';
    updateCharts();
}

// Auto Refresh
function handleAutoRefresh(e) {
    if (e.target.checked) {
        autoRefreshInterval = setInterval(() => {
            loadStockData(currentSymbol);
        }, 30000);
    } else {
        clearInterval(autoRefreshInterval);
    }
}

// Watchlist Functions
function loadWatchlist() {
    const watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
    renderWatchlist(watchlist);
}

function addToWatchlist() {
    const watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
    
    if (!watchlist.includes(currentSymbol) && mockStockData[currentSymbol]) {
        watchlist.push(currentSymbol);
        localStorage.setItem('watchlist', JSON.stringify(watchlist));
        renderWatchlist(watchlist);
    }
}

function removeFromWatchlist(symbol) {
    let watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
    watchlist = watchlist.filter(s => s !== symbol);
    localStorage.setItem('watchlist', JSON.stringify(watchlist));
    renderWatchlist(watchlist);
}

function renderWatchlist(watchlist) {
    if (watchlist.length === 0) {
        watchlistContent.innerHTML = '<p class="empty-state">No stocks in watchlist</p>';
        return;
    }
    
    watchlistContent.innerHTML = watchlist.map(symbol => {
        const stock = mockStockData[symbol];
        if (!stock) return '';
        
        const isPositive = stock.change >= 0;
        return `
            <div class="watchlist-item" data-symbol="${symbol}">
                <div class="watchlist-item-header">
                    <span class="watchlist-symbol">${symbol}</span>
                    <button class="remove-btn" data-symbol="${symbol}">×</button>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span class="watchlist-price">$${stock.price.toFixed(2)}</span>
                    <span class="watchlist-change ${isPositive ? 'positive' : 'negative'}">
                        ${isPositive ? '+' : ''}${stock.changePercent.toFixed(2)}%
                    </span>
                </div>
            </div>
        `;
    }).join('');
    
    document.querySelectorAll('.watchlist-item').forEach(item => {
        item.addEventListener('click', (e) => {
            if (!e.target.classList.contains('remove-btn')) {
                const symbol = item.dataset.symbol;
                currentSymbol = symbol;
                searchInput.value = symbol;
                loadStockData(symbol);
            }
        });
    });
    
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeFromWatchlist(btn.dataset.symbol);
        });
    });
}

// UI State Functions
function showLoading() {
    loadingState.style.display = 'block';
    errorState.style.display = 'none';
    summaryContent.style.display = 'none';
}

function hideLoading() {
    loadingState.style.display = 'none';
    summaryContent.style.display = 'block';
}

function showError() {
    loadingState.style.display = 'none';
    errorState.style.display = 'block';
    summaryContent.style.display = 'none';
}

function updateLastUpdatedTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit'
    });
    lastUpdated.textContent = `Last updated: ${timeString}`;
}