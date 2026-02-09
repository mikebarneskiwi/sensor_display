function callApiOnInterval(key) {
    const interval = 240000
    let time = interval / 1000;
    setInterval(() => {
        document.getElementById("nextReadingInSeconds").innerText = time;
        time--;
        if (time === 0) {
            time = interval / 1000
        }
    }, 1000);
    callApi(key);
    setInterval(() => {
        callApi(key);
    }, interval);
}

function setup() {
    const apiKey = localStorage.getItem("apiKey");
    if (apiKey) {
        document.getElementById("key").remove();
        document.getElementById("message").remove()
        callApiOnInterval(apiKey);

    } else {
        document.getElementById("nextReadingContainer").hidden = true
        document.getElementById("data").hidden = true
        document.getElementById("key").addEventListener("input", function () {
            const key = this.value.trim();
            localStorage.setItem("apiKey", key);
            if (key.length > 0) {
                document.getElementById("nextReadingContainer").hidden = false
                document.getElementById("data").hidden = false
                callApiOnInterval(key)
            }
            document.getElementById("key").remove();
            document.getElementById("message").remove()
        });
    }

    document.querySelectorAll('input[name="since"]').forEach(radio => {
        radio.addEventListener('change', () => {
            const since = document.querySelector('input[name="since"]:checked').value;
            callApi(null, since);
        });
    });
}

function callApi(key, hours) {
    let since;
    if (hours) {
        since = new Date(Date.now() - Number(hours) * 60 * 60 * 1000).toISOString();
    }
    const url = "https://my-api/sensor" + (since ? '?since=' + since : '')
    const headers = {
        "Content-Type": "application/json",
        "x-api-key": key || localStorage.getItem("apiKey")
    }

    fetch(url, {
        method: "GET",
        headers: headers
    }).catch(err => {
        console.log(err)
    })
        .then(res => res.json())
        .then(json => {
            const latestItem = json.body[0];
            latestReading = latestItem.timestamp;
            Object.entries(latestItem).forEach(([label, value]) => {
                const el = document.getElementById(label);
                if (el) {
                    if (renderMap[label]) {
                        el.innerText = renderMap[label](value)
                    } else {
                        el.innerText = value
                    }
                }
            });

            const items = json.body.slice().reverse();
            const cleanItems = items.filter(i =>
                i.temperature <= 100 &&
                i.humidity <= 100 &&
                i.tvoc <= 10000 &&
                i.eco2 <= 5000 &&
                i.aqi > 1
            );
            const timeLabels = cleanItems.map(i =>
                new Date(i.timestamp)
            );

            const temps = cleanItems.map(i => i.temperature);
            const hums = cleanItems.map(i => i.humidity);
            const tvocs = cleanItems.map(i => i.tvoc);
            const eco2s = cleanItems.map(i => i.eco2);
            const aqis = cleanItems.map(i => i.aqi);

            renderChart("temp", "chart-temp", "Temperature (\u00B0C)", temps, "#f67019", timeLabels);
            renderChart("humidity", "chart-humidity", "Humidity (%)", hums, "#4dc9f6", timeLabels);
            renderChart("tvoc", "chart-tvoc", "TVOC (ppb)", tvocs, "#f53794", timeLabels);
            renderChart("eco2", "chart-eco2", "eCO\u2082 (ppm)", eco2s, "#537bc4", timeLabels);
            renderChart("aqi", "chart-aqi", "AQI", aqis, "#acc236", timeLabels);

        });
}   