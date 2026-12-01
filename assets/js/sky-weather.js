/**
 * sky-weather.js
 * Paints the hero sky based on local clock immediately, then optionally refines
 * the scene using Open-Meteo (free, keyless) via browser geolocation.
 * Falls back cleanly to local clock if geolocation is denied or unavailable.
 * Never stores, logs, or transmits location beyond the single Open-Meteo request.
 */
(function () {
  "use strict";

  var SCENES = {
    sunny:  "CLEAR SKY",
    dusk:   "GOLDEN HOUR",
    night:  "MOONLIT NIGHT",
    cloudy: "OVERCAST",
    rain:   "RAIN"
  };

  var ORDER = ["auto", "sunny", "dusk", "night", "cloudy", "rain"];

  var skyEl = document.getElementById("ma-hero-sky");
  var labelEl = document.getElementById("ma-scene-label");
  var toggleBtn = document.getElementById("ma-scene-toggle");

  if (!skyEl) return;

  var liveScene = getClockScene();
  var overrideIndex = 0; // 0 = "auto" (live weather / clock)
  var weatherResolved = false;

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function getClockString() {
    var now = new Date();
    return pad2(now.getHours()) + ":" + pad2(now.getMinutes());
  }

  function getClockScene() {
    var h = new Date().getHours();
    if ((h >= 5 && h < 7) || (h >= 17 && h < 19)) return "dusk";
    if (h >= 7 && h < 17) return "sunny";
    return "night";
  }

  function mapOpenMeteoToScene(current) {
    if (!current) return getClockScene();

    var code = Number(current.weather_code);
    var precip = Number(current.precipitation || 0);
    var clouds = Number(current.cloud_cover || 0);
    var isDay = Number(current.is_day);

    // Drizzle (51-57), Rain (61-67), Showers (80-82), Thunderstorm (95-99)
    var isRainCode =
      (code >= 51 && code <= 67) ||
      (code >= 80 && code <= 82) ||
      (code >= 95 && code <= 99);

    if (isRainCode || precip > 0.1) {
      return "rain";
    }

    // Fog (45, 48), Snow (71-77, 85-86), Overcast (3), or heavy cloud cover
    var isCloudyCode =
      code === 3 ||
      code === 45 ||
      code === 48 ||
      (code >= 71 && code <= 77) ||
      code === 85 ||
      code === 86;

    if (isCloudyCode || clouds >= 78) {
      return isDay === 0 ? "night" : "cloudy";
    }

    if (isDay === 0) {
      return "night";
    }

    var h = new Date().getHours();
    if ((h >= 5 && h < 7) || (h >= 17 && h < 19)) {
      return "dusk";
    }

    return "sunny";
  }

  function render() {
    var activeMode = ORDER[overrideIndex];
    var scene = activeMode === "auto" ? liveScene : activeMode;
    var name = SCENES[scene] || SCENES.sunny;
    var suffix = activeMode === "auto"
      ? (weatherResolved ? "LIVE WEATHER" : getClockString())
      : "PREVIEW";

    skyEl.setAttribute("data-scene", scene);

    if (labelEl) {
      labelEl.textContent = "SCENE 01 · " + name + " · " + suffix;
    }
  }

  // 1. Immediate clock-based paint (no waiting for geolocation)
  render();

  // Keep clock updated every minute when in clock mode
  setInterval(function () {
    if (!weatherResolved) {
      liveScene = getClockScene();
    }
    if (ORDER[overrideIndex] === "auto") {
      render();
    }
  }, 60000);

  // Allow visitor to click the scene readout to preview all 5 sky moods
  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      overrideIndex = (overrideIndex + 1) % ORDER.length;
      render();
    });
  }

  // 2. Request browser geolocation on load -> Open-Meteo keyless forecast
  if ("geolocation" in navigator && typeof window.fetch === "function") {
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        var lat = pos.coords.latitude.toFixed(3);
        var lon = pos.coords.longitude.toFixed(3);
        var url =
          "https://api.open-meteo.com/v1/forecast?latitude=" +
          encodeURIComponent(lat) +
          "&longitude=" +
          encodeURIComponent(lon) +
          "&current=weather_code,is_day,cloud_cover,precipitation&timezone=auto";

        fetch(url, { mode: "cors", credentials: "omit" })
          .then(function (res) {
            if (!res.ok) throw new Error("Weather request failed");
            return res.json();
          })
          .then(function (data) {
            if (data && data.current) {
              liveScene = mapOpenMeteoToScene(data.current);
              weatherResolved = true;
              render();
            }
          })
          .catch(function () {
            // Silent fallback to local time-of-day
          });
      },
      function () {
        // Permission denied or timed out -> keep local time-of-day sky
      },
      {
        enableHighAccuracy: false,
        timeout: 6500,
        maximumAge: 600000
      }
    );
  }
})();
