// ==========================================
// CHART VARIABLES
// ==========================================

let riskChart = null;
let productRiskChart = null;
let priceChart = null;

let historyRecords = [];


// ==========================================
// PAGE INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("productForm");
    const clearButton = document.getElementById("clearHistory");
    const searchInput = document.getElementById("historySearch");
    const riskFilter = document.getElementById("riskFilter");

    if (form) {
        form.addEventListener("submit", analyzeProduct);
    }

    if (clearButton) {
        clearButton.addEventListener("click", clearDatabaseHistory);
    }

    if (searchInput) {
        searchInput.addEventListener("input", filterHistory);
    }

    if (riskFilter) {
        riskFilter.addEventListener("change", filterHistory);
    }

    loadHistory();

});


// ==========================================
// ANALYZE PRODUCT
// ==========================================

async function analyzeProduct(event) {

    event.preventDefault();

    const button = document.getElementById("analyzeButton");

    const productData = {
        product_name: getInputValue("product_name"),
        original_price: getInputValue("original_price"),
        selling_price: getInputValue("selling_price"),
        average_price: getInputValue("average_price"),
        rating: getInputValue("rating"),
        reviews: getInputValue("reviews"),
        review_text: getInputValue("review_text")
    };

    if (button) {
        button.disabled = true;
        button.textContent = "Analyzing...";
    }

    try {

        const response = await fetch("/analyze", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(productData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Product analysis failed.");
        }

        displayResult(result);

        await loadHistory();

    }

    catch (error) {

        alert(error.message || "Unable to connect to the server.");

        console.error("Analysis error:", error);

    }

    finally {

        if (button) {
            button.disabled = false;
            button.innerHTML = "<span>✦</span> Analyze Product";
        }

    }

}


// ==========================================
// GET INPUT VALUE SAFELY
// ==========================================

function getInputValue(id) {

    const element = document.getElementById(id);

    return element ? element.value : "";

}


// ==========================================
// DISPLAY ANALYSIS RESULTS
// ==========================================

function displayResult(data) {

    const resultDiv = document.getElementById("result");

    if (!resultDiv) return;

    const warnings = Array.isArray(data.warnings)
        ? data.warnings
        : [];

    const reviewWarnings = Array.isArray(data.review_warnings)
        ? data.review_warnings
        : [];

    const riskScore = Number(data.risk_score) || 0;
    const reviewScore = Number(data.review_risk_score) || 0;

    const riskClass = riskScore >= 50
        ? "high-risk"
        : riskScore >= 25
            ? "medium-risk"
            : "low-risk";

    const warningHTML = warnings.length
        ? warnings.map(w => `<li>${escapeHTML(w)}</li>`).join("")
        : "<li>No price manipulation indicators detected.</li>";

    const reviewWarningHTML = reviewWarnings.length
        ? reviewWarnings.map(w => `<li>${escapeHTML(w)}</li>`).join("")
        : "<li>No suspicious review patterns detected.</li>";

    resultDiv.innerHTML = `

        <h3>Product Analysis Results</h3>

        <p>
            <strong>Product:</strong>
            ${escapeHTML(data.product)}
        </p>

        <div class="report-grid">

            <div class="report-item">
                <span>Claimed Discount</span>
                <h2>${formatNumber(data.discount)}%</h2>
            </div>

            <div class="report-item">
                <span>Actual Discount</span>
                <h2>${formatNumber(data.actual_discount)}%</h2>
            </div>

            <div class="report-item">
                <span>Price Inflation</span>
                <h2>${formatNumber(data.price_inflation)}%</h2>
            </div>

        </div>

        <div class="risk-box ${riskClass}">

            <h2>${escapeHTML(data.status || "Unknown")}</h2>

            <h3>
                Overall Risk Score:
                ${riskScore}/100
            </h3>

        </div>

        <h3>Price Analysis Warnings</h3>

        <ul class="warning-list">
            ${warningHTML}
        </ul>

        <hr>

        <h3>Customer Review Analysis</h3>

        <p>
            Review Risk Score:
            <strong>${reviewScore}/100</strong>
        </p>

        <p>
            Review Status:
            <strong>${escapeHTML(data.review_status || "Not available")}</strong>
        </p>

        <h3>Review Warnings</h3>

        <ul class="warning-list">
            ${reviewWarningHTML}
        </ul>

        <p class="disclaimer">
            Note: This prototype uses rule-based indicators.
            A high risk score does not prove that a product
            or review is fraudulent.
        </p>

    `;

}


// ==========================================
// LOAD ANALYSIS HISTORY
// ==========================================

async function loadHistory() {

    try {

        const response = await fetch("/history");

        if (!response.ok) {
            throw new Error("Could not load analysis history.");
        }

        const records = await response.json();

        historyRecords = Array.isArray(records) ? records : [];

        populateComparisonOptions(historyRecords);

        filterHistory();

        updateDashboard(historyRecords);

        updateCharts(historyRecords);

    }

    catch (error) {

        console.error("History loading error:", error);

    }

}


// ==========================================
// DISPLAY HISTORY TABLE
// ==========================================

function displayHistory(records) {

    const table = document.getElementById("historyTable");

    if (!table) return;

    if (!records.length) {

        table.innerHTML = `
            <tr>
                <td colspan="4" class="empty-table">
                    No analysis history available.
                </td>
            </tr>
        `;

        return;

    }

    table.innerHTML = records.map(record => `

        <tr>
            <td>${escapeHTML(record.product)}</td>
            <td>${formatNumber(record.discount)}%</td>
            <td>${Number(record.risk_score) || 0}/100</td>
            <td>${escapeHTML(record.status)}</td>
        </tr>

    `).join("");

}


// ==========================================
// SEARCH AND FILTER HISTORY
// ==========================================

function filterHistory() {

    const searchInput = document.getElementById("historySearch");
    const riskFilter = document.getElementById("riskFilter");

    const searchValue = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    const selectedRisk = riskFilter
        ? riskFilter.value
        : "All";

    let filteredRecords = historyRecords.filter(record => {

        return String(record.product || "")
            .toLowerCase()
            .includes(searchValue);

    });

    if (selectedRisk !== "All") {

        filteredRecords = filteredRecords.filter(record => {

            const score = Number(record.risk_score) || 0;

            if (selectedRisk === "Low") {
                return score < 25;
            }

            if (selectedRisk === "Medium") {
                return score >= 25 && score < 50;
            }

            if (selectedRisk === "High") {
                return score >= 50;
            }

            return true;

        });

    }

    displayHistory(filteredRecords);

}


// ==========================================
// UPDATE DASHBOARD STATISTICS
// ==========================================

function updateDashboard(records) {

    const total = records.length;

    const lowRisk = records.filter(record =>
        Number(record.risk_score) < 25
    ).length;

    const suspicious = records.filter(record =>
        Number(record.risk_score) >= 25
    ).length;

    const averageRisk = total
        ? records.reduce((sum, record) => {
            return sum + (Number(record.risk_score) || 0);
        }, 0) / total
        : 0;

    const totalElement = document.getElementById("totalAnalyzed");
    const safeElement = document.getElementById("safeProducts");
    const suspiciousElement = document.getElementById("suspiciousProducts");
    const averageElement = document.getElementById("averageRisk");

    if (totalElement) totalElement.textContent = total;
    if (safeElement) safeElement.textContent = lowRisk;
    if (suspiciousElement) suspiciousElement.textContent = suspicious;

    if (averageElement) {
        averageElement.textContent = averageRisk.toFixed(1);
    }

}


// ==========================================
// UPDATE ALL CHARTS
// ==========================================

function updateCharts(records) {

    if (typeof Chart === "undefined") {

        console.error("Chart.js could not be loaded.");

        return;

    }

    updateRiskChart(records);
    updateProductRiskChart(records);
    updatePriceChart(records);

}


// ==========================================
// RISK DISTRIBUTION CHART
// ==========================================

function updateRiskChart(records) {

    const canvas = document.getElementById("riskChart");

    if (!canvas) return;

    const low = records.filter(record =>
        Number(record.risk_score) < 25
    ).length;

    const medium = records.filter(record =>
        Number(record.risk_score) >= 25 &&
        Number(record.risk_score) < 50
    ).length;

    const high = records.filter(record =>
        Number(record.risk_score) >= 50
    ).length;

    if (riskChart) {
        riskChart.destroy();
    }

    riskChart = new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: ["Low Risk", "Medium Risk", "High Risk"],

            datasets: [{
                data: [low, medium, high],
                backgroundColor: ["#28a879", "#f0b84b", "#e45c5c"],
                borderWidth: 2,
                borderColor: "#ffffff"
            }]

        },

        options: {

            responsive: true,
            maintainAspectRatio: true,

            plugins: {
                legend: {
                    position: "bottom"
                }
            }

        }

    });

}

// ==========================================
// PRODUCT RISK CHART
// ==========================================

function updateProductRiskChart(records) {

    const canvas = document.getElementById("productRiskChart");

    if (!canvas) return;

    // Keep only the latest analysis for each product
    const uniqueProducts = [];
    const seenProducts = new Set();

    records.forEach(record => {

        const productName = String(record.product || "")
            .trim()
            .toLowerCase();

        if (!seenProducts.has(productName)) {

            seenProducts.add(productName);
            uniqueProducts.push(record);

        }

    });

    // Display maximum 10 products
    const latestRecords = uniqueProducts.slice(0, 10).reverse();

    const labels = latestRecords.map(record =>
        record.product
    );

    const scores = latestRecords.map(record =>
        Number(record.risk_score) || 0
    );

    if (productRiskChart) {
        productRiskChart.destroy();
    }

    productRiskChart = new Chart(canvas, {

        type: "bar",

        data: {

            labels: labels,

            datasets: [{

                label: "Risk Score",

                data: scores,

                backgroundColor: scores.map(score => {

                    if (score >= 50) return "#e45c5c";

                    if (score >= 25) return "#f0b84b";

                    return "#28a879";

                }),

                borderRadius: 6,

                borderSkipped: false,

                // Makes zero-score bars visible
                minBarLength: 4

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: true,

            scales: {

                y: {

                    beginAtZero: true,

                    max: 100,

                    title: {
                        display: true,
                        text: "Risk Score"
                    }

                },

                x: {

                    title: {
                        display: true,
                        text: "Products"
                    }

                }

            },

            plugins: {

                legend: {
                    display: false
                },

                tooltip: {

                    callbacks: {

                        label: function(context) {

                            return "Risk Score: " +
                                scores[context.dataIndex] +
                                "/100";

                        }

                    }

                }

            }

        }

    });

}

// ==========================================
// PRICE COMPARISON CHART
// ==========================================

function updatePriceChart(records) {

    const canvas = document.getElementById("priceChart");

    if (!canvas) return;

    const chartCard = canvas.closest(".chart-card");

    const priceRecords = records.filter(record => {

        return [
            record.original_price,
            record.selling_price,
            record.average_price
        ].every(value =>
            value !== null &&
            value !== undefined &&
            Number.isFinite(Number(value))
        );

    });

    if (!priceRecords.length) {

        if (chartCard) {
            chartCard.style.display = "none";
        }

        if (priceChart) {
            priceChart.destroy();
            priceChart = null;
        }

        return;

    }

    if (chartCard) {
        chartCard.style.display = "";
    }

    const latestRecords = priceRecords.slice(0, 10).reverse();

    const labels = latestRecords.map(record => record.product);

    const originalPrices = latestRecords.map(record =>
        Number(record.original_price)
    );

    const sellingPrices = latestRecords.map(record =>
        Number(record.selling_price)
    );

    const averagePrices = latestRecords.map(record =>
        Number(record.average_price)
    );

    if (priceChart) {
        priceChart.destroy();
    }

    priceChart = new Chart(canvas, {

        type: "bar",

        data: {

            labels: labels,

            datasets: [

                {
                    label: "Original Price",
                    data: originalPrices,
                    backgroundColor: "#7865ef",
                    borderRadius: 5
                },

                {
                    label: "Selling Price",
                    data: sellingPrices,
                    backgroundColor: "#28a879",
                    borderRadius: 5
                },

                {
                    label: "30-Day Average Price",
                    data: averagePrices,
                    backgroundColor: "#f0b84b",
                    borderRadius: 5
                }

            ]

        },

        options: {

            responsive: true,
            maintainAspectRatio: true,

            scales: {

                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Price (₹)"
                    }
                }

            },

            plugins: {

                legend: {
                    display: true,
                    position: "bottom"
                },

                tooltip: {

                    callbacks: {

                        label: function(context) {

                            return context.dataset.label +
                                ": ₹" +
                                Number(context.raw).toLocaleString("en-IN");

                        }

                    }

                }

            }

        }

    });

}


// ==========================================
// CLEAR ANALYSIS HISTORY
// ==========================================

async function clearDatabaseHistory() {

    const confirmed = confirm(
        "Are you sure you want to clear all analysis history?"
    );

    if (!confirmed) return;

    try {

        const response = await fetch("/clear-history", {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to clear history.");
        }

        historyRecords = [];

        const searchInput = document.getElementById("historySearch");
        const riskFilter = document.getElementById("riskFilter");
        const resultDiv = document.getElementById("result");

        if (searchInput) searchInput.value = "";
        if (riskFilter) riskFilter.value = "All";

        if (resultDiv) {

            resultDiv.innerHTML = `

                <div class="empty-result">

                    <div>🔍</div>

                    <h3>No Analysis Yet</h3>

                    <p>
                        Enter product details and click Analyze Product
                        to see the report.
                    </p>

                </div>

            `;

        }

        await loadHistory();

        alert("Analysis history cleared successfully!");

    }

    catch (error) {

        alert(error.message || "Unable to clear history.");

        console.error("Clear history error:", error);

    }

}


// ==========================================
// POPULATE COMPARISON DROPDOWNS
// ==========================================

function populateComparisonOptions(records) {

    const select1 = document.getElementById("compareProduct1");
    const select2 = document.getElementById("compareProduct2");

    if (!select1 || !select2) return;

    const previous1 = select1.value;
    const previous2 = select2.value;

    const options = `

        <option value="">Select Product</option>

        ${records.map(record => `

            <option value="${escapeHTML(record.id)}">
                ${escapeHTML(record.product)}
                (ID: ${escapeHTML(record.id)})
            </option>

        `).join("")}

    `;

    select1.innerHTML = options;
    select2.innerHTML = options;

    if (records.some(record => String(record.id) === previous1)) {
        select1.value = previous1;
    }

    if (records.some(record => String(record.id) === previous2)) {
        select2.value = previous2;
    }

}


// ==========================================
// COMPARE TWO PRODUCTS
// ==========================================

function compareProducts() {

    const select1 = document.getElementById("compareProduct1");
    const select2 = document.getElementById("compareProduct2");
    const output = document.getElementById("comparisonResult");

    if (!select1 || !select2 || !output) return;

    const id1 = select1.value;
    const id2 = select2.value;

    if (!id1 || !id2) {
        alert("Please select both products.");
        return;
    }

    if (id1 === id2) {
        alert("Please select two different products.");
        return;
    }

    const product1 = historyRecords.find(record =>
        String(record.id) === id1
    );

    const product2 = historyRecords.find(record =>
        String(record.id) === id2
    );

    if (!product1 || !product2) {
        alert("Product not found.");
        return;
    }

    function formatPrice(value) {

        if (value === null || value === undefined || value === "") {
            return "Not available";
        }

        const number = Number(value);

        return Number.isFinite(number)
            ? "₹" + number.toLocaleString("en-IN")
            : "Not available";

    }

    output.innerHTML = `

        <h3 style="margin-top:25px;">
            Comparison Results
        </h3>

        <div class="comparison-table-wrapper">

            <table>

                <thead>

                    <tr>
                        <th>Feature</th>
                        <th>${escapeHTML(product1.product)}</th>
                        <th>${escapeHTML(product2.product)}</th>
                    </tr>

                </thead>

                <tbody>

                    <tr>
                        <td>Original Price</td>
                        <td>${formatPrice(product1.original_price)}</td>
                        <td>${formatPrice(product2.original_price)}</td>
                    </tr>

                    <tr>
                        <td>Selling Price</td>
                        <td>${formatPrice(product1.selling_price)}</td>
                        <td>${formatPrice(product2.selling_price)}</td>
                    </tr>

                    <tr>
                        <td>30-Day Average Price</td>
                        <td>${formatPrice(product1.average_price)}</td>
                        <td>${formatPrice(product2.average_price)}</td>
                    </tr>

                    <tr>
                        <td>Claimed Discount</td>
                        <td>${formatNumber(product1.discount)}%</td>
                        <td>${formatNumber(product2.discount)}%</td>
                    </tr>

                    <tr>
                        <td>Risk Score</td>
                        <td>${Number(product1.risk_score) || 0}/100</td>
                        <td>${Number(product2.risk_score) || 0}/100</td>
                    </tr>

                    <tr>
                        <td>Review Risk</td>
                        <td>${Number(product1.review_risk_score) || 0}/100</td>
                        <td>${Number(product2.review_risk_score) || 0}/100</td>
                    </tr>

                    <tr>
                        <td>Status</td>
                        <td>${escapeHTML(product1.status)}</td>
                        <td>${escapeHTML(product2.status)}</td>
                    </tr>

                </tbody>

            </table>

        </div>

        <p style="margin-top:15px;">
            <strong>
                Lower risk scores indicate fewer detected risk indicators.
            </strong>
        </p>

    `;

}


// ==========================================
// FORMAT NUMBERS
// ==========================================

function formatNumber(value) {

    const number = Number(value);

    return Number.isFinite(number)
        ? number.toFixed(2)
        : "0.00";

}


// ==========================================
// HTML ESCAPING
// ==========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"

    })[character]);

}