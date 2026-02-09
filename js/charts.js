const renderMap = {
      timestamp: (dateTimeString) => new Date(dateTimeString).toLocaleTimeString()
    }
    let charts = {
      temp: null,
      humidity: null,
      tvoc: null,
      eco2: null,
      aqi: null
    };

    function downsample(arr, step) {
      return arr.filter((_, i) => i % step === 0);
    }

    function renderChart(chartRef, canvasId, label, data, color, timeLabels, dayBoundaries) {
      const ctx = document.getElementById(canvasId).getContext("2d");

      let step = 3;

      if (data.length > 500 && data.length <= 900) {
        step = 8;
      }

      if (data.length > 900) {
        step = 15;
      }

      const dsLabels = downsample(timeLabels, step);
      const dsData = downsample(data, step);

      if (charts[chartRef]) charts[chartRef].destroy();

      charts[chartRef] = new Chart(ctx, {
        type: "line",
        data: {
          labels: dsLabels,
          datasets: [{
            label,
            data: dsData,
            borderColor: color,
            tension: 0.2
          }]
        },
        options: {
          responsive: true,
          scales: {
            y: { beginAtZero: false },
            x: {
              type: "time",
              time: {
                unit: "hour",
                displayFormats: {
                  hour: "HH:mm"
                }
              },

              ticks: {
                major: {
                  enabled: true
                },
                autoSkip: true,
                maxTicksLimit: 24
              }
            }
          }
        }
      });
    }