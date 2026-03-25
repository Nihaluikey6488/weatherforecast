import axios from "axios";
import React, { useEffect, useState } from "react";
import {
  WiDaySunny,
  WiCloudy,
  WiRain,
  WiSnow,
  WiThunderstorm,
  WiWindy,
  WiThermometer
} from "react-icons/wi";

const App = () => {
  const [cityName, setCityName] = useState("");
  const [cordinate, setCordinate] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [foreCast, setForeCast] = useState([]);
  const [error, setError] = useState(null);

  const getCode = (code) => {
    if (code === 0) return <WiDaySunny />;
    if (code <= 3) return <WiDaySunny />;
    if (code <= 48) return <WiCloudy />;
    if (code <= 67) return <WiRain />;
    if (code <= 77) return <WiSnow />;
    if (code <= 99) return <WiThunderstorm />;
    return <WiWindy />;
  };

  const getCoordinates = async (city) => {
    if (!city?.trim()) {
      setError("Please enter a city name.");
      setIsLoading(false);
      return;
    }

    try {
      setError(null);
      const res = await axios.get(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}`
      );
      if (!res.data.results || res.data.results.length === 0) {
        throw new Error("City not found");
      }
      setCordinate(res.data.results[0]);
    } catch (err) {
      setError("City not found. Try another location.");
      setIsLoading(false);
      setForeCast([]);
      setWeatherData(null);
    }
  };

  const fetchWeather = async () => {
    if (!cordinate) return;

    try {
      const res = await axios.get(
        `https://api.open-meteo.com/v1/forecast?latitude=${cordinate.latitude}&longitude=${cordinate.longitude}&current_weather=true&daily=weathercode,temperature_2m_max,temperature_2m_min&forecast_days=7&timezone=auto`
      );

      const dayCast = res.data.daily.time.map((date, index) => ({
        date,
        max: res.data.daily.temperature_2m_max[index],
        min: res.data.daily.temperature_2m_min[index],
        code: res.data.daily.weathercode[index],
      }));

      setForeCast(dayCast);
      setWeatherData({
        temp: res.data.current_weather.temperature,
        wind: res.data.current_weather.windspeed,
        code: res.data.current_weather.weathercode,
        time: res.data.current_weather.time,
      });
      setIsLoading(false);
    } catch (err) {
      setError("Unable to fetch weather. Please try again.");
      setIsLoading(false);
      setWeatherData(null);
      setForeCast([]);
    }
  };

  useEffect(() => {
    if (cordinate) {
      fetchWeather();
    }
  }, [cordinate]);

  const handleSubmit = () => {
    setIsLoading(true);
    setError(null);
    setWeatherData(null);
    setForeCast([]);
    getCoordinates(cityName);
  };

  return (
    <div
      className="min-h-screen w-full bg-fixed bg-cover bg-center text-slate-100 p-4 flex items-center justify-center font-sans"
      style={{
        backgroundImage:
          "url('https://i.pinimg.com/originals/2e/27/85/2e2785ecceb403e25eb6c10007f2d991.gif')",
          objectFit:"cover",
      }}
    >
      <div className="w-full max-w-6xl rounded-3xl border border-white/10 backdrop-blur-sm bg-white/1 shadow-2xl p-6 md:p-10">
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-medium tracking-tight">Weather Forecast</h1>
          <p className="mt-2 text-sm md:text-base text-slate-200">7-Day Forecast with Real-Time Weather Insights</p>
        </div>

        <div className="mt-6 flex flex-col md:flex-row items-center justify-center gap-3">
          <input
            value={cityName}
            onChange={(e) => setCityName(e.target.value)}
            type="text"
            placeholder="Enter city"
            className="w-full md:w-72 rounded-full border border-white/30 bg-white/15 px-4 py-2 text-slate-100 placeholder:text-slate-300 focus:border-gray-300 focus:ring-4 focus:ring-gray-300/25 outline-none transition"
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />
          <button
            onClick={handleSubmit}
            className="rounded-full bg-gradient-to-r from-gray-400 to-gray-700 px-6 py-2 text-sm font-medium tracking-wider text-white shadow-lg shadow-gray-500/30 hover:scale-[1.02] cursor-pointer active:scale-95 transition"
          >
            Search
          </button>
        </div>

        {error && <div className="mt-4 rounded-xl bg-gray-200/20 px-4 py-2 text-center text-sm text-red-100">{error}</div>}
        {isLoading && <div className="mt-4 rounded-xl bg-gray-400/20 px-4 py-2 text-center text-sm text-cyan-100">Fetching weather...</div>}

        {weatherData && (
          <div className="mt-5 rounded-2xl border border-white/20 bg-white/10 p-5 md:p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="text-5xl text-yellow-300">{getCode(weatherData.code)}</div>
                <div>
                  <h2 className="text-lg md:text-xl font-semibold">{cordinate?.name}, {cordinate?.country}</h2>
                  <p className="text-xs text-slate-300">{new Date(weatherData.time).toLocaleString()}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-5xl font-bold text-white">{weatherData.temp}°C</p>
                <p className="mt-1 inline-flex items-center gap-1 text-sm text-slate-200"><WiThermometer className="text-cyan-300" /> {weatherData.wind} km/h</p>
              </div>
            </div>
          </div>
        )}

        {foreCast.length > 0 && (
          <section className="mt-6 rounded-3xl border border-white/20 bg-white/10 p-4">
            <h3 className="text-lg font-semibold text-slate-100 mb-3">7-Day Forecast</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
              {foreCast.map((day) => (
                <article key={day.date} className="space-y-2 rounded-2xl border border-white/20 bg-slate-900/30 p-3 text-center shadow-inner">
                  <p className="text-xs text-slate-300">
                    {new Date(day.date).toLocaleDateString("en-US", { weekday: "short" })}
                  </p>
                  <div className="mx-auto text-3xl text-cyan-300">{getCode(day.code)}</div>
                  <p className="text-sm text-white font-semibold">{new Date(day.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</p>
                  <div className="flex justify-center gap-2 text-sm">
                    <span className="text-amber-200">{day.max}°</span>
                    <span className="text-slate-300">{day.min}°</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default App;

