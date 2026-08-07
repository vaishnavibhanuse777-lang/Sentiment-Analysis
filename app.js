/**
 * SentimentFlow Application Controller
 */

// Application State
let appState = {
  reviews: [],          // Raw reviews loaded currently
  filteredReviews: [],  // Reviews after search & filter applications
  currentPage: 1,
  rowsPerPage: 5,
  sortColumn: 'date',
  sortDirection: 'desc',
  csvData: null         // Holds temporarily parsed CSV contents
};

// Chart.js instances
let sentimentChartInstance = null;
let correlationChartInstance = null;

// Initialize when DOM is fully loaded
document.addEventListener("DOMContentLoaded", () => {
  setupEventListeners();
  
  // Load default demo dataset (Earbuds)
  loadDemoDataset("earbuds");
});

/**
 * Sets up all UI event listeners.
 */
function setupEventListeners() {
  // Demo Selector
  const demoSelector = document.getElementById("demo-dataset");
  if (demoSelector) {
    demoSelector.addEventListener("change", (e) => {
      loadDemoDataset(e.target.value);
    });
  }

  // Live Sentiment Analyzer
  const btnAnalyze = document.getElementById("btn-analyze");
  if (btnAnalyze) {
    btnAnalyze.addEventListener("click", performLiveAnalysis);
  }

  // Drag & Drop Zone
  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("csv-file-input");

  if (dropzone && fileInput) {
    dropzone.addEventListener("click", () => fileInput.click());

    dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("dragover");
    });

    dropzone.addEventListener("dragleave", () => {
      dropzone.classList.remove("dragover");
    });

    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
      if (e.dataTransfer.files.length > 0) {
        handleCsvFile(e.dataTransfer.files[0]);
      }
    });

    fileInput.addEventListener("change", (e) => {
      if (e.target.files.length > 0) {
        handleCsvFile(e.target.files[0]);
      }
    });
  }

  // Modal Buttons
  const btnModalCancel = document.getElementById("btn-modal-cancel");
  const btnModalConfirm = document.getElementById("btn-modal-confirm");
  
  if (btnModalCancel) {
    btnModalCancel.addEventListener("click", closeModal);
  }
  
  if (btnModalConfirm) {
    btnModalConfirm.addEventListener("click", confirmCsvMapping);
  }

  // Filters & Search
  const searchFilter = document.getElementById("search-filter");
  const sentimentFilter = document.getElementById("sentiment-filter");
  const ratingFilter = document.getElementById("rating-filter");

  if (searchFilter) searchFilter.addEventListener("input", applyFilters);
  if (sentimentFilter) sentimentFilter.addEventListener("change", applyFilters);
  if (ratingFilter) ratingFilter.addEventListener("change", applyFilters);

  // Table Sorting headers
  const headers = [
    { id: 'th-reviewer', field: 'reviewer' },
    { id: 'th-date', field: 'date' },
    { id: 'th-rating', field: 'rating' },
    { id: 'th-text', field: 'text' },
    { id: 'th-sentiment', field: 'sentiment' },
    { id: 'th-score', field: 'score' }
  ];

  headers.forEach(h => {
    const el = document.getElementById(h.id);
    if (el) {
      el.addEventListener("click", () => {
        handleSort(h.field);
      });
    }
  });

  // Export CSV
  const btnExport = document.getElementById("btn-export-csv");
  if (btnExport) {
    btnExport.addEventListener("click", exportAnalysisCsv);
  }

  // Pagination buttons
  const btnPrev = document.getElementById("btn-prev-page");
  const btnNext = document.getElementById("btn-next-page");

  if (btnPrev) {
    btnPrev.addEventListener("click", () => {
      if (appState.currentPage > 1) {
        appState.currentPage--;
        renderTable();
      }
    });
  }

  if (btnNext) {
    btnNext.addEventListener("click", () => {
      const maxPages = Math.ceil(appState.filteredReviews.length / appState.rowsPerPage);
      if (appState.currentPage < maxPages) {
        appState.currentPage++;
        renderTable();
      }
    });
  }
}

/**
 * Loads a specified pre-configured demo dataset.
 * @param {string} datasetKey Key inside MOCK_DATASETS
 */
function loadDemoDataset(datasetKey) {
  if (window.MOCK_DATASETS && window.MOCK_DATASETS[datasetKey]) {
    const dataset = window.MOCK_DATASETS[datasetKey];
    
    // Process reviews through sentiment analyzer
    const processedReviews = dataset.reviews.map(r => {
      const analysis = window.analyzeSentiment(r.text);
      return {
        ...r,
        sentiment: analysis.sentiment,
        score: analysis.score,
        details: analysis
      };
    });

    appState.reviews = processedReviews;
    appState.filteredReviews = [...processedReviews];
    appState.currentPage = 1;
    appState.sortColumn = 'date';
    appState.sortDirection = 'desc';
    
    // Refresh Dashboard Views
    updateDashboard();
  }
}

/**
 * Perform single live text analysis.
 */
function performLiveAnalysis() {
  const textInput = document.getElementById("live-input").value.trim();
  const selectedRatingEl = document.querySelector('input[name="stars"]:checked');
  const rating = selectedRatingEl ? parseInt(selectedRatingEl.value) : null;

  if (!textInput) {
    alert("Please write or paste a review first!");
    return;
  }

  // Perform Analysis
  const analysis = window.analyzeSentiment(textInput);
  
  // Format live review item
  const newReview = {
    reviewer: "Live User",
    date: new Date().toISOString().split('T')[0],
    rating: rating || (analysis.sentiment === "positive" ? 5 : analysis.sentiment === "negative" ? 1 : 3),
    text: textInput,
    sentiment: analysis.sentiment,
    score: analysis.score,
    details: analysis
  };

  // Add to top of active dataset list
  appState.reviews.unshift(newReview);
  appState.filteredReviews = [...appState.reviews];
  appState.currentPage = 1;

  // Render Result Panel
  const resultPanel = document.getElementById("live-result");
  const resultRadial = document.getElementById("result-radial");
  const resultPercentage = document.getElementById("result-percentage");
  const resultTitle = document.getElementById("result-title");
  const resultScoreSummary = document.getElementById("result-score-summary");
  const posHighlights = document.getElementById("positive-highlights");
  const negHighlights = document.getElementById("negative-highlights");
  const posContainer = document.getElementById("pos-container");
  const negContainer = document.getElementById("neg-container");

  // Remove existing sentiment classes
  resultPanel.className = "analysis-result-panel";
  
  // Set percentage variable in CSS
  resultRadial.style.setProperty("--percentage", analysis.scorePercentage);
  resultPercentage.innerText = `${analysis.scorePercentage}%`;

  if (analysis.sentiment === "positive") {
    resultPanel.classList.add("res-positive");
    resultTitle.innerHTML = `<i data-lucide="smile"></i> Positive Sentiment`;
  } else if (analysis.sentiment === "negative") {
    resultPanel.classList.add("res-negative");
    resultTitle.innerHTML = `<i data-lucide="frown"></i> Negative Sentiment`;
  } else {
    resultPanel.classList.add("res-neutral");
    resultTitle.innerHTML = `<i data-lucide="meh"></i> Neutral Sentiment`;
  }

  resultScoreSummary.innerText = `Score: ${analysis.score > 0 ? '+' : ''}${analysis.score} | Words analyzed: ${analysis.wordCount}`;

  // Positive highlights
  posContainer.innerHTML = "";
  if (analysis.positiveWords.length > 0) {
    posHighlights.style.display = "flex";
    analysis.positiveWords.forEach(w => {
      const tag = document.createElement("span");
      tag.className = "hl-word pos";
      tag.innerText = `${w.word} (${w.finalScore > 0 ? '+' : ''}${w.finalScore})`;
      posContainer.appendChild(tag);
    });
  } else {
    posHighlights.style.display = "none";
  }

  // Negative highlights
  negContainer.innerHTML = "";
  if (analysis.negativeWords.length > 0) {
    negHighlights.style.display = "flex";
    analysis.negativeWords.forEach(w => {
      const tag = document.createElement("span");
      tag.className = "hl-word neg";
      tag.innerText = `${w.word} (${w.finalScore})`;
      negContainer.appendChild(tag);
    });
  } else {
    negHighlights.style.display = "none";
  }

  // Show panel with bounce/fade in
  resultPanel.style.display = "block";

  // Redraw icons in the dynamically created title
  lucide.createIcons();

  // Reset live input text form fields
  document.getElementById("live-input").value = "";
  if (selectedRatingEl) selectedRatingEl.checked = false;

  // Refresh general dashboard stats
  updateDashboard();
}

/**
 * Handle initial CSV loading.
 * @param {File} file Uploaded file
 */
function handleCsvFile(file) {
  if (!file.name.endsWith('.csv')) {
    alert('Please upload a valid CSV file.');
    return;
  }

  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: function (results) {
      if (results.errors.length > 0) {
        console.warn('Parsing errors encountered:', results.errors);
      }
      if (results.data.length === 0) {
        alert('The CSV file appears to be empty.');
        return;
      }
      
      appState.csvData = results.data;
      showColumnMapper(results.meta.fields);
    }
  });
}

/**
 * Open mapping modal and populate columns select elements.
 * @param {Array} fields Column fields detected in CSV file
 */
function showColumnMapper(fields) {
  const mapReviewer = document.getElementById("map-reviewer");
  const mapText = document.getElementById("map-text");
  const mapRating = document.getElementById("map-rating");

  // Clear selections
  mapReviewer.innerHTML = '<option value="">-- Skip Field --</option>';
  mapText.innerHTML = '<option value="" disabled selected>-- Select Content Column --</option>';
  mapRating.innerHTML = '<option value="">-- Skip Field --</option>';

  // Attempt auto-matching
  let matchedReviewer = "";
  let matchedText = "";
  let matchedRating = "";

  fields.forEach(f => {
    const fLower = f.toLowerCase();
    
    // Add selectors options
    mapReviewer.innerHTML += `<option value="${f}">${f}</option>`;
    mapText.innerHTML += `<option value="${f}">${f}</option>`;
    mapRating.innerHTML += `<option value="${f}">${f}</option>`;

    // Matches search strings
    if (fLower.includes("reviewer") || fLower.includes("name") || fLower.includes("author") || fLower.includes("user")) {
      matchedReviewer = f;
    }
    if (fLower.includes("review") || fLower.includes("text") || fLower.includes("body") || fLower.includes("content") || fLower.includes("comment")) {
      matchedText = f;
    }
    if (fLower.includes("rating") || fLower.includes("stars") || fLower.includes("score")) {
      matchedRating = f;
    }
  });

  // Assign select element values if matching found
  if (matchedReviewer) mapReviewer.value = matchedReviewer;
  if (matchedText) mapText.value = matchedText;
  if (matchedRating) mapRating.value = matchedRating;

  // Open overlay
  document.getElementById("mapping-modal").style.display = "flex";
}

/**
 * Closes modal.
 */
function closeModal() {
  document.getElementById("mapping-modal").style.display = "none";
  appState.csvData = null;
  document.getElementById("csv-file-input").value = "";
}

/**
 * Processes loaded CSV data after mappings confirm.
 */
function confirmCsvMapping() {
  const mapReviewer = document.getElementById("map-reviewer").value;
  const mapText = document.getElementById("map-text").value;
  const mapRating = document.getElementById("map-rating").value;

  if (!mapText) {
    alert("You must select a column containing the Review Text.");
    return;
  }

  // Map rows
  const parsedReviews = appState.csvData.map((row, index) => {
    const textVal = row[mapText] || "";
    const ratingVal = mapRating ? parseInt(row[mapRating]) : null;
    const reviewerVal = mapReviewer ? row[mapReviewer] : `User #${index + 1}`;
    
    const analysis = window.analyzeSentiment(textVal);

    return {
      reviewer: reviewerVal || `User #${index + 1}`,
      date: row["Date"] || row["date"] || new Date().toISOString().split('T')[0],
      rating: isNaN(ratingVal) || ratingVal === null ? (analysis.sentiment === "positive" ? 5 : analysis.sentiment === "negative" ? 1 : 3) : ratingVal,
      text: textVal,
      sentiment: analysis.sentiment,
      score: analysis.score,
      details: analysis
    };
  });

  // Deactivate demo selection dropdown visualization
  document.getElementById("demo-dataset").value = "";

  // Set reviews state
  appState.reviews = parsedReviews;
  appState.filteredReviews = [...parsedReviews];
  appState.currentPage = 1;
  appState.sortColumn = 'score';
  appState.sortDirection = 'desc';

  closeModal();
  updateDashboard();
}

/**
 * Filters loaded dataset.
 */
function applyFilters() {
  const searchQuery = document.getElementById("search-filter").value.toLowerCase().trim();
  const sentimentVal = document.getElementById("sentiment-filter").value;
  const ratingVal = document.getElementById("rating-filter").value;

  appState.filteredReviews = appState.reviews.filter(r => {
    // 1. Text Search matching content or reviewer name
    const matchSearch = r.text.toLowerCase().includes(searchQuery) || r.reviewer.toLowerCase().includes(searchQuery);
    
    // 2. Sentiment select filter
    const matchSentiment = (sentimentVal === "all") || (r.sentiment === sentimentVal);
    
    // 3. Star rating selector filter
    const matchRating = (ratingVal === "all") || (r.rating.toString() === ratingVal);

    return matchSearch && matchSentiment && matchRating;
  });

  // Re-apply sorting to the filtered array
  sortReviewsData(appState.sortColumn, appState.sortDirection, false);

  appState.currentPage = 1;
  renderTable();
  updateMetricsOnly();
}

/**
 * Handle Sorting Columns.
 * @param {string} col Database column name
 */
function handleSort(col) {
  if (appState.sortColumn === col) {
    // Toggle sort order direction
    appState.sortDirection = appState.sortDirection === 'asc' ? 'desc' : 'asc';
  } else {
    appState.sortColumn = col;
    appState.sortDirection = 'asc';
  }

  // Update header arrow indicators in table UI
  const headers = ['reviewer', 'date', 'rating', 'text', 'sentiment', 'score'];
  headers.forEach(h => {
    const el = document.getElementById(`th-${h}`);
    if (el) {
      // Remove symbols
      el.innerHTML = el.innerText.replace(" ▲", "").replace(" ▼", "");
      if (h === appState.sortColumn) {
        el.innerHTML += appState.sortDirection === 'asc' ? " ▲" : " ▼";
      }
    }
  });

  sortReviewsData(appState.sortColumn, appState.sortDirection, true);
}

/**
 * Internal logic for sorting reviews array.
 */
function sortReviewsData(col, dir, triggerRenderTable = true) {
  const isAsc = dir === 'asc';
  appState.filteredReviews.sort((a, b) => {
    let valA = a[col];
    let valB = b[col];

    // Handle strings cases
    if (typeof valA === 'string') {
      valA = valA.toLowerCase();
      valB = valB.toLowerCase();
    }

    if (valA < valB) return isAsc ? -1 : 1;
    if (valA > valB) return isAsc ? 1 : -1;
    return 0;
  });

  if (triggerRenderTable) {
    renderTable();
  }
}

/**
 * Main dashboard views update entry point.
 */
function updateDashboard() {
  updateMetrics();
  renderCharts();
  renderKeywords();
  renderTable();
}

/**
 * Re-computes counts and displays core top-level metrics.
 */
function updateMetrics() {
  const total = appState.reviews.length;
  document.getElementById("metric-total-count").innerText = total;

  if (total === 0) {
    document.getElementById("metric-avg-score").innerText = "0.0";
    document.getElementById("metric-pos-rate").innerText = "0%";
    document.getElementById("metric-neg-rate").innerText = "0%";
    return;
  }

  let totalScore = 0;
  let posCount = 0;
  let negCount = 0;

  appState.reviews.forEach(r => {
    totalScore += r.score;
    if (r.sentiment === "positive") posCount++;
    if (r.sentiment === "negative") negCount++;
  });

  const avgScore = totalScore / total;
  const posRate = Math.round((posCount / total) * 100);
  const negRate = Math.round((negCount / total) * 100);

  // Set values
  document.getElementById("metric-avg-score").innerText = (avgScore > 0 ? '+' : '') + avgScore.toFixed(1);
  document.getElementById("metric-pos-rate").innerText = `${posRate}%`;
  document.getElementById("metric-neg-rate").innerText = `${negRate}%`;

  // Average trend label adjustment
  const avgLabel = document.getElementById("metric-avg-label");
  const avgIconBg = document.getElementById("metric-avg-icon-bg");
  const avgIcon = document.getElementById("metric-avg-icon");

  avgLabel.className = "metric-trend";
  avgIconBg.className = "metric-icon";

  if (avgScore > 0.5) {
    avgLabel.classList.add("icon-success");
    avgLabel.innerHTML = '<i data-lucide="trending-up" size="12"></i> Positive';
    avgIconBg.classList.add("icon-success");
    avgIcon.setAttribute("data-lucide", "smile");
  } else if (avgScore < -0.5) {
    avgLabel.classList.add("icon-danger");
    avgLabel.innerHTML = '<i data-lucide="trending-down" size="12"></i> Negative';
    avgIconBg.classList.add("icon-danger");
    avgIcon.setAttribute("data-lucide", "frown");
  } else {
    avgLabel.classList.add("icon-warning");
    avgLabel.innerHTML = '<i data-lucide="activity" size="12"></i> Neutral';
    avgIconBg.classList.add("icon-warning");
    avgIcon.setAttribute("data-lucide", "meh");
  }

  // Update negative rate warning level background color
  const negTrend = document.getElementById("metric-neg-trend");
  negTrend.className = "metric-trend";
  if (negRate > 25) {
    negTrend.classList.add("icon-danger");
  } else {
    negTrend.classList.add("icon-warning");
  }

  lucide.createIcons();
}

/**
 * Lightweight metrics updates using only filtered items (optional indicator).
 */
function updateMetricsOnly() {
  // Update showing total text metrics for search subset
  const totalFiltered = appState.filteredReviews.length;
  const total = appState.reviews.length;
  
  if (totalFiltered !== total) {
    document.getElementById("metric-total-count").innerText = `${totalFiltered} / ${total}`;
  } else {
    document.getElementById("metric-total-count").innerText = total;
  }
}

/**
 * Key terms frequency summaries generator.
 */
function renderKeywords() {
  const posKeywords = {};
  const negKeywords = {};

  appState.reviews.forEach(r => {
    if (r.details) {
      r.details.positiveWords.forEach(w => {
        posKeywords[w.word] = (posKeywords[w.word] || 0) + 1;
      });
      r.details.negativeWords.forEach(w => {
        negKeywords[w.word] = (negKeywords[w.word] || 0) + 1;
      });
    }
  });

  // Sort by frequency
  const sortedPos = Object.entries(posKeywords).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const sortedNeg = Object.entries(negKeywords).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const posContainer = document.getElementById("positive-keywords-list");
  const negContainer = document.getElementById("negative-keywords-list");

  posContainer.innerHTML = "";
  if (sortedPos.length > 0) {
    sortedPos.forEach(([word, count]) => {
      posContainer.innerHTML += `
        <div class="keyword-item positive-item">
          <span class="keyword-tag">${word}</span>
          <span class="keyword-count">${count}</span>
        </div>
      `;
    });
  } else {
    posContainer.innerHTML = '<div class="upload-subtitle" style="text-align: center; padding: 1rem;">No positive indicators found</div>';
  }

  negContainer.innerHTML = "";
  if (sortedNeg.length > 0) {
    sortedNeg.forEach(([word, count]) => {
      negContainer.innerHTML += `
        <div class="keyword-item negative-item">
          <span class="keyword-tag">${word}</span>
          <span class="keyword-count">${count}</span>
        </div>
      `;
    });
  } else {
    negContainer.innerHTML = '<div class="upload-subtitle" style="text-align: center; padding: 1rem;">No negative indicators found</div>';
  }
}

/**
 * ChartJS Renderer.
 */
function renderCharts() {
  const counts = { positive: 0, neutral: 0, negative: 0 };
  
  // 1-5 Star sentiment tracker arrays
  const ratingSum = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const ratingCount = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  appState.reviews.forEach(r => {
    counts[r.sentiment]++;
    
    if (r.rating >= 1 && r.rating <= 5) {
      ratingSum[r.rating] += r.score;
      ratingCount[r.rating]++;
    }
  });

  const ratingAvg = [1, 2, 3, 4, 5].map(stars => {
    return ratingCount[stars] > 0 ? Number((ratingSum[stars] / ratingCount[stars]).toFixed(2)) : 0;
  });

  // Chart 1: Sentiment Share Doughnut
  if (sentimentChartInstance) {
    sentimentChartInstance.destroy();
  }
  
  const ctx1 = document.getElementById("sentimentChart").getContext("2d");
  sentimentChartInstance = new Chart(ctx1, {
    type: 'doughnut',
    data: {
      labels: ['Positive', 'Neutral', 'Negative'],
      datasets: [{
        data: [counts.positive, counts.neutral, counts.negative],
        backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            usePointStyle: true,
            boxWidth: 10,
            font: { family: 'Plus Jakarta Sans', size: 11 }
          }
        }
      },
      cutout: '65%'
    }
  });

  // Chart 2: Sentiment vs Rating Bar Chart
  if (correlationChartInstance) {
    correlationChartInstance.destroy();
  }

  const ctx2 = document.getElementById("correlationChart").getContext("2d");
  correlationChartInstance = new Chart(ctx2, {
    type: 'bar',
    data: {
      labels: ['1 Star', '2 Star', '3 Star', '4 Star', '5 Star'],
      datasets: [{
        label: 'Avg Sentiment Score',
        data: ratingAvg,
        backgroundColor: ratingAvg.map(score => {
          if (score > 0.5) return 'rgba(16, 185, 129, 0.7)';
          if (score < -0.5) return 'rgba(239, 68, 68, 0.7)';
          return 'rgba(245, 158, 11, 0.7)';
        }),
        borderColor: ratingAvg.map(score => {
          if (score > 0.5) return '#10b981';
          if (score < -0.5) return '#ef4444';
          return '#f59e0b';
        }),
        borderWidth: 1.5,
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          min: -5,
          max: 5,
          grid: { color: 'rgba(0, 0, 0, 0.05)' },
          ticks: { font: { family: 'Plus Jakarta Sans', size: 10 } }
        },
        x: {
          grid: { display: false },
          ticks: { font: { family: 'Plus Jakarta Sans', size: 10 } }
        }
      },
      plugins: {
        legend: { display: false }
      }
    }
  });
}

/**
 * Reviews table pagination and DOM rendering.
 */
function renderTable() {
  const tbody = document.getElementById("reviews-tbody");
  tbody.innerHTML = "";

  const totalFiltered = appState.filteredReviews.length;
  
  if (totalFiltered === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-muted);">
          No matching reviews found in this filter scope.
        </td>
      </tr>
    `;
    
    // Disable buttons
    document.getElementById("btn-prev-page").disabled = true;
    document.getElementById("btn-next-page").disabled = true;
    document.getElementById("pagination-info").innerText = "Showing 0 to 0 of 0 entries";
    return;
  }

  // Calculate pages
  const totalPages = Math.ceil(totalFiltered / appState.rowsPerPage);
  if (appState.currentPage > totalPages) {
    appState.currentPage = totalPages;
  }

  const startIdx = (appState.currentPage - 1) * appState.rowsPerPage;
  const endIdx = Math.min(startIdx + appState.rowsPerPage, totalFiltered);

  const pageItems = appState.filteredReviews.slice(startIdx, endIdx);

  pageItems.forEach(r => {
    // Stars HTML generator
    const starsString = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
    
    // Sentiment Badge CSS Class
    let badgeClass = "badge-sentiment neu";
    let iconClass = "meh";
    if (r.sentiment === "positive") {
      badgeClass = "badge-sentiment pos";
      iconClass = "smile";
    } else if (r.sentiment === "negative") {
      badgeClass = "badge-sentiment neg";
      iconClass = "frown";
    }

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <div class="text-reviewer">${escapeHtml(r.reviewer)}</div>
      </td>
      <td>
        <div class="text-date">${escapeHtml(r.date)}</div>
      </td>
      <td>
        <span class="star-rating-display">${starsString}</span>
      </td>
      <td>
        <div class="text-cell">${escapeHtml(r.text)}</div>
      </td>
      <td>
        <span class="${badgeClass}"><i data-lucide="${iconClass}" size="12"></i> ${r.sentiment}</span>
      </td>
      <td style="font-weight: 700; color: ${r.score > 0 ? 'var(--positive-text)' : r.score < 0 ? 'var(--negative-text)' : 'var(--neutral-text)'}">
        ${r.score > 0 ? '+' : ''}${r.score.toFixed(1)}
      </td>
    `;
    tbody.appendChild(tr);
  });

  // Enable/disable page buttons
  document.getElementById("btn-prev-page").disabled = appState.currentPage === 1;
  document.getElementById("btn-next-page").disabled = appState.currentPage === totalPages;

  // Set info tag
  document.getElementById("pagination-info").innerText = `Showing ${startIdx + 1} to ${endIdx} of ${totalFiltered} entries`;

  // Load icons inside table dynamically
  lucide.createIcons();
}

/**
 * Downloads active dataset results as a CSV file.
 */
function exportAnalysisCsv() {
  if (appState.filteredReviews.length === 0) {
    alert("No data available to export.");
    return;
  }

  // Header row
  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += "Reviewer,Date,Rating,Review Text,Calculated Sentiment,Sentiment Score\r\n";

  // Data rows
  appState.filteredReviews.forEach(r => {
    // Escape double quotes inside string fields
    const escapedReviewer = `"${r.reviewer.replace(/"/g, '""')}"`;
    const escapedText = `"${r.text.replace(/"/g, '""')}"`;
    csvContent += `${escapedReviewer},${r.date},${r.rating},${escapedText},${r.sentiment},${r.score}\r\n`;
  });

  // Trigger download link browser actions
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `SentimentFlow_Export_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link); // Required for FF
  
  link.click();
  document.body.removeChild(link);
}

/**
 * Helper to escape HTML tags to protect against XSS injection on custom user texts.
 */
function escapeHtml(text) {
  if (!text) return "";
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.toString().replace(/[&<>"']/g, function(m) { return map[m]; });
}
