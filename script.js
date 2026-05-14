const apiURL = "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=3.14&longitude=101.69&hourly=us_aqi";

function formatDate(dateString){
  const date = new Date(dateString);
  return date.toLocaleTimeString('ms-MY', {
    hour:'2-digit',
    minute:'2-digit'
  });
}

async function loadAQIData(){
  const statusText = document.getElementById("apiStatus");

  try {
    statusText.textContent = "Sedang Memuatkan...";
    statusText.style.color = "yellow";
    
    const response = await fetch(apiURL);
    if(!response.ok) throw new Error("Gagal mendapatkan data API");

    const data = await response.json();
    const times = data.hourly.time.slice(0,24);
    const aqiData = data.hourly.us_aqi.slice(0,24);
    
    const labels = times.map(formatDate);
    const total = aqiData.length;
    const average = aqiData.reduce((a,b)=>a+b,0) / total;

    document.getElementById("totalData").textContent = total;
    document.getElementById("avgAQI").textContent = average.toFixed(1);

    statusText.textContent = "Data Sedia Dipaparkan";
    statusText.style.color = "#22c55e";
    
    createChart(labels, aqiData);
  } catch(error) {
    console.error(error);
    statusText.textContent = "Sambungan Gagal";
    statusText.style.color = "red";
  }
}

let aqiChartInstance;

function createChart(labels, data){
  const ctx = document.getElementById("aqiChart").getContext('2d');
  
  if (aqiChartInstance) {
    aqiChartInstance.destroy();
  }

  aqiChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Indeks AQI (US AQI)',
        data: data,
        borderColor: '#0ea5e9',
        backgroundColor: 'rgba(14,165,233,0.2)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointBackgroundColor: '#0ea5e9'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false, // Penting untuk ikut height di CSS
      plugins: {
        legend: { display: true, position: 'top' }
      },
      scales: {
        x: {
          ticks: {
            autoSkip: false, // Papar semua label jam
            maxRotation: 45,
            minRotation: 45,
            font: { size: 11 }
          },
          grid: { display: false }
        },
        y: {
          beginAtZero: true,
          title: { display: true, text: 'Nilai AQI' }
        }
      }
    }
  });
}

loadAQIData();