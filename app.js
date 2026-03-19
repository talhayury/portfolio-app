const STORAGE_KEY = "portfolio_transactions_v2";

const STOCKS = [
  { code: "AEFES", name: "Anadolu Efes" },
  { code: "AKBNK", name: "Akbank" },
  { code: "AKSA", name: "Aksa" },
  { code: "AKSEN", name: "Aksa Enerji" },
  { code: "ALARK", name: "Alarko Holding" },
  { code: "ARCLK", name: "Arçelik" },
  { code: "ASELS", name: "Aselsan" },
  { code: "ASTOR", name: "Astor Enerji" },
  { code: "BIMAS", name: "BİM Mağazalar" },
  { code: "BRYAT", name: "Borusan Yatırım" },
  { code: "CIMSA", name: "Çimsa" },
  { code: "DOAS", name: "Doğuş Otomotiv" },
  { code: "EKGYO", name: "Emlak Konut GYO" },
  { code: "ENJSA", name: "Enerjisa" },
  { code: "ENKAI", name: "Enka İnşaat" },
  { code: "EREGL", name: "Ereğli Demir Çelik" },
  { code: "FROTO", name: "Ford Otosan" },
  { code: "GARAN", name: "Garanti BBVA" },
  { code: "GESAN", name: "Girişim Elektrik" },
  { code: "GUBRF", name: "Gübre Fabrikaları" },
  { code: "HEKTS", name: "Hektaş" },
  { code: "ISCTR", name: "İş Bankası C" },
  { code: "KCHOL", name: "Koç Holding" },
  { code: "KONTR", name: "Kontrolmatik" },
  { code: "KOZAA", name: "Koza Anadolu Metal" },
  { code: "KOZAL", name: "Koza Altın" },
  { code: "KRDMD", name: "Kardemir D" },
  { code: "MAVI", name: "Mavi Giyim" },
  { code: "MGROS", name: "Migros" },
  { code: "ODAS", name: "Odaş Elektrik" },
  { code: "OTKAR", name: "Otokar" },
  { code: "OYAKC", name: "OYAK Çimento" },
  { code: "PETKM", name: "Petkim" },
  { code: "PGSUS", name: "Pegasus" },
  { code: "SAHOL", name: "Sabancı Holding" },
  { code: "SASA", name: "Sasa Polyester" },
  { code: "SISE", name: "Şişecam" },
  { code: "SMRTG", name: "Smart Güneş" },
  { code: "TCELL", name: "Turkcell" },
  { code: "THYAO", name: "Türk Hava Yolları" },
  { code: "TOASO", name: "Tofaş" },
  { code: "TSKB", name: "TSKB" },
  { code: "TAVHL", name: "TAV Havalimanları" },
  { code: "TKFEN", name: "Tekfen Holding" },
  { code: "TTRAK", name: "Türk Traktör" },
  { code: "TUPRS", name: "Tüpraş" },
  { code: "ULKER", name: "Ülker" },
  { code: "VAKBN", name: "Vakıfbank" },
  { code: "VESBE", name: "Vestel Beyaz Eşya" },
  { code: "VESTL", name: "Vestel" },
  { code: "YKBNK", name: "Yapı Kredi" },
  { code: "ZOREN", name: "Zorlu Enerji" }
];

const transactionForm = document.getElementById("transactionForm");
const typeSelect = document.getElementById("type");

const symbolInput = document.getElementById("symbol");
const symbolSearchInput = document.getElementById("symbolSearch");
const stockSuggestions = document.getElementById("stockSuggestions");

const dateInput = document.getElementById("date");
const quantityInput = document.getElementById("quantity");
const priceInput = document.getElementById("price");
const amountInput = document.getElementById("amount");
const commissionInput = document.getElementById("commission");
const taxInput = document.getElementById("tax");
const noteInput = document.getElementById("note");

const quantityGroup = document.getElementById("quantityGroup");
const priceGroup = document.getElementById("priceGroup");
const amountGroup = document.getElementById("amountGroup");

const transactionsTableBody = document.getElementById("transactionsTableBody");
const summaryTableBody = document.getElementById("summaryTableBody");
const clearAllBtn = document.getElementById("clearAllBtn");

function formatMoney(value) {
  const num = Number(value || 0);
  return new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num) + " TL";
}

function formatNumber(value) {
  const num = Number(value || 0);
  return new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4
  }).format(num);
}

function getTransactions() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function saveTransactions(transactions) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function setToday() {
  const today = new Date().toISOString().split("T")[0];
  dateInput.value = today;
}

function toggleFields() {
  const type = typeSelect.value;

  if (type === "TEMETTU") {
    quantityGroup.style.display = "none";
    priceGroup.style.display = "none";
    amountGroup.style.display = "flex";
    quantityInput.required = false;
    priceInput.required = false;
    amountInput.required = true;
  } else {
    quantityGroup.style.display = "flex";
    priceGroup.style.display = "flex";
    amountGroup.style.display = "none";
    quantityInput.required = true;
    priceInput.required = true;
    amountInput.required = false;
  }
}

function showSuggestions(filteredStocks) {
  if (!filteredStocks.length) {
    stockSuggestions.innerHTML = `<div class="no-result">Eşleşen hisse bulunamadı</div>`;
    stockSuggestions.classList.add("show");
    return;
  }

  stockSuggestions.innerHTML = filteredStocks.map(stock => `
    <div class="suggestion-item" data-code="${stock.code}" data-name="${stock.name}">
      <span class="suggestion-code">${stock.code}</span>
      <span class="suggestion-name">${stock.name}</span>
    </div>
  `).join("");

  stockSuggestions.classList.add("show");
}

function hideSuggestions() {
  stockSuggestions.classList.remove("show");
}

function filterStocks(query) {
  const q = query.trim().toLowerCase();

  if (!q) {
    hideSuggestions();
    return;
  }

  const filtered = STOCKS.filter(stock =>
    stock.code.toLowerCase().includes(q) ||
    stock.name.toLowerCase().includes(q)
  ).slice(0, 10);

  showSuggestions(filtered);
}

function selectStock(code, name) {
  symbolInput.value = code;
  symbolSearchInput.value = `${code} - ${name}`;
  hideSuggestions();
}

function createTransactionObject() {
  const type = typeSelect.value;
  const symbol = symbolInput.value.trim().toUpperCase();
  const date = dateInput.value;
  const commission = Number(commissionInput.value || 0);
  const tax = Number(taxInput.value || 0);
  const note = noteInput.value.trim();

  if (!symbol) {
    alert("Lütfen listeden bir hisse seç.");
    return null;
  }

  if (!date) {
    alert("Tarih zorunlu.");
    return null;
  }

  if (type === "TEMETTU") {
    const amount = Number(amountInput.value || 0);

    if (amount <= 0) {
      alert("Temettü tutarı 0'dan büyük olmalı.");
      return null;
    }

    return {
      id: crypto.randomUUID(),
      symbol,
      type,
      date,
      quantity: 0,
      price: 0,
      amount,
      commission,
      tax,
      note
    };
  }

  const quantity = Number(quantityInput.value || 0);
  const price = Number(priceInput.value || 0);

  if (quantity <= 0 || price <= 0) {
    alert("Adet ve fiyat 0'dan büyük olmalı.");
    return null;
  }

  return {
    id: crypto.randomUUID(),
    symbol,
    type,
    date,
    quantity,
    price,
    amount: quantity * price,
    commission,
    tax,
    note
  };
}

function resetForm() {
  transactionForm.reset();
  symbolInput.value = "";
  symbolSearchInput.value = "";
  commissionInput.value = 0;
  taxInput.value = 0;
  setToday();
  toggleFields();
  hideSuggestions();
}

function getTypeBadge(type) {
  if (type === "ALIS") return `<span class="badge buy">ALIŞ</span>`;
  if (type === "SATIS") return `<span class="badge sell">SATIŞ</span>`;
  return `<span class="badge dividend">TEMETTÜ</span>`;
}

function renderTransactions() {
  const transactions = getTransactions().sort((a, b) => {
    if (a.date === b.date) return 0;
    return a.date.localeCompare(b.date);
  });

  if (transactions.length === 0) {
    transactionsTableBody.innerHTML = `
      <tr>
        <td colspan="10" class="empty">Henüz işlem yok</td>
      </tr>
    `;
    return;
  }

  transactionsTableBody.innerHTML = transactions.map(tx => `
    <tr>
      <td>${tx.date}</td>
      <td>${tx.symbol}</td>
      <td>${getTypeBadge(tx.type)}</td>
      <td>${tx.type === "TEMETTU" ? "-" : formatNumber(tx.quantity)}</td>
      <td>${tx.type === "TEMETTU" ? "-" : formatMoney(tx.price)}</td>
      <td>${formatMoney(tx.amount)}</td>
      <td>${formatMoney(tx.commission)}</td>
      <td>${formatMoney(tx.tax)}</td>
      <td>${tx.note || "-"}</td>
      <td>
        <button class="btn danger small" onclick="deleteTransaction('${tx.id}')">Sil</button>
      </td>
    </tr>
  `).join("");
}

function calculatePortfolioSummary() {
  const transactions = getTransactions().sort((a, b) => {
    if (a.date === b.date) return 0;
    return a.date.localeCompare(b.date);
  });

  const portfolio = {};

  for (const tx of transactions) {
    if (!portfolio[tx.symbol]) {
      portfolio[tx.symbol] = {
        symbol: tx.symbol,
        currentLot: 0,
        standardCostPool: 0,
        netCostPool: 0,
        realizedProfitTotal: 0,
        dividendTotal: 0,
        totalBuyAmount: 0,
        totalSellAmount: 0
      };
    }

    const item = portfolio[tx.symbol];

    if (tx.type === "ALIS") {
      const totalCost = tx.amount + tx.commission + tx.tax;
      item.currentLot += tx.quantity;
      item.standardCostPool += totalCost;
      item.netCostPool += totalCost;
      item.totalBuyAmount += totalCost;
    }

    if (tx.type === "SATIS") {
      if (item.currentLot <= 0) continue;
      if (tx.quantity > item.currentLot) continue;

      const avgCost = item.standardCostPool / item.currentLot;
      const soldCost = avgCost * tx.quantity;
      const saleNetAmount = tx.amount - tx.commission - tx.tax;
      const realizedProfit = saleNetAmount - soldCost;

      item.currentLot -= tx.quantity;
      item.standardCostPool -= soldCost;
      item.netCostPool -= soldCost;
      item.realizedProfitTotal += realizedProfit;
      item.netCostPool -= realizedProfit;
      item.totalSellAmount += saleNetAmount;
    }

    if (tx.type === "TEMETTU") {
      const dividendNet = tx.amount - tx.tax;
      item.dividendTotal += dividendNet;
      item.netCostPool -= dividendNet;
    }
  }

  return Object.values(portfolio).map(item => {
    const standardAverageCost = item.currentLot > 0
      ? item.standardCostPool / item.currentLot
      : 0;

    const realAverageCost = item.currentLot > 0
      ? item.netCostPool / item.currentLot
      : 0;

    return {
      ...item,
      standardAverageCost,
      realAverageCost
    };
  });
}

function renderSummary() {
  const summary = calculatePortfolioSummary();

  if (summary.length === 0) {
    summaryTableBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty">Henüz veri yok</td>
      </tr>
    `;
    return;
  }

  summaryTableBody.innerHTML = summary.map(item => {
    const realCostClass = item.realAverageCost < 0 ? "negative" : "";
    const profitClass = item.realizedProfitTotal >= 0 ? "positive" : "negative";

    return `
      <tr>
        <td>${item.symbol}</td>
        <td>${formatNumber(item.currentLot)}</td>
        <td>${formatMoney(item.standardAverageCost)}</td>
        <td class="${realCostClass}">${formatMoney(item.realAverageCost)}</td>
        <td class="${profitClass}">${formatMoney(item.realizedProfitTotal)}</td>
        <td>${formatMoney(item.dividendTotal)}</td>
        <td class="${item.netCostPool < 0 ? "negative" : ""}">${formatMoney(item.netCostPool)}</td>
      </tr>
    `;
  }).join("");
}

function deleteTransaction(id) {
  const transactions = getTransactions();
  const updated = transactions.filter(tx => tx.id !== id);
  saveTransactions(updated);
  renderAll();
}

function validateSellTransactions() {
  const transactions = getTransactions().sort((a, b) => a.date.localeCompare(b.date));
  const lotsBySymbol = {};

  for (const tx of transactions) {
    if (!lotsBySymbol[tx.symbol]) {
      lotsBySymbol[tx.symbol] = 0;
    }

    if (tx.type === "ALIS") {
      lotsBySymbol[tx.symbol] += tx.quantity;
    }

    if (tx.type === "SATIS") {
      if (tx.quantity > lotsBySymbol[tx.symbol]) {
        return {
          ok: false,
          message: `${tx.symbol} için ${tx.date} tarihli satış işleminde yeterli lot yok.`
        };
      }
      lotsBySymbol[tx.symbol] -= tx.quantity;
    }
  }

  return { ok: true };
}

function renderAll() {
  const validation = validateSellTransactions();

  renderTransactions();

  if (!validation.ok) {
    summaryTableBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty">${validation.message}</td>
      </tr>
    `;
    return;
  }

  renderSummary();
}

transactionForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const tx = createTransactionObject();
  if (!tx) return;

  const transactions = getTransactions();
  transactions.push(tx);
  saveTransactions(transactions);

  const validation = validateSellTransactions();
  if (!validation.ok) {
    transactions.pop();
    saveTransactions(transactions);
    alert(validation.message);
    return;
  }

  resetForm();
  renderAll();
});

typeSelect.addEventListener("change", toggleFields);

symbolSearchInput.addEventListener("input", function () {
  symbolInput.value = "";
  filterStocks(this.value);
});

stockSuggestions.addEventListener("click", function (e) {
  const item = e.target.closest(".suggestion-item");
  if (!item) return;

  const code = item.dataset.code;
  const name = item.dataset.name;
  selectStock(code, name);
});

document.addEventListener("click", function (e) {
  if (!e.target.closest(".stock-picker-wrap")) {
    hideSuggestions();
  }
});

symbolSearchInput.addEventListener("focus", function () {
  if (this.value.trim()) {
    filterStocks(this.value);
  }
});

clearAllBtn.addEventListener("click", function () {
  const ok = confirm("Tüm işlemler silinsin mi?");
  if (!ok) return;
  localStorage.removeItem(STORAGE_KEY);
  renderAll();
});

setToday();
toggleFields();
renderAll();