/**
 * sky-weather.js
 * Paints the hero sky based on local clock immediately, then refines the scene
 * using Open-Meteo (free, keyless) via browser geolocation.
 * Falls back cleanly to local clock if geolocation is denied or unavailable.
 * Never stores, logs, or transmits location beyond the single Open-Meteo request.
 */
(function () {
  "use strict";

  var skyEl = document.getElementById("ma-hero-sky");
  if (!skyEl) return;

  var weatherResolved = false;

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

    var isRainCode =
      (code >= 51 && code <= 67) ||
      (code >= 80 && code <= 82) ||
      (code >= 95 && code <= 99);

    if (isRainCode || precip > 0.1) {
      return "rain";
    }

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

  // 1. Immediate clock-based paint
  skyEl.setAttribute("data-scene", getClockScene());

  setInterval(function () {
    if (!weatherResolved) {
      skyEl.setAttribute("data-scene", getClockScene());
    }
  }, 60000);

  // 2. Geolocation -> keyless Open-Meteo live weather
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
              weatherResolved = true;
              skyEl.setAttribute("data-scene", mapOpenMeteoToScene(data.current));
            }
          })
          .catch(function () {});
      },
      function () {},
      {
        enableHighAccuracy: false,
        timeout: 6500,
        maximumAge: 600000
      }
    );
  }
})();
