import { useState, useEffect } from 'react'
import './App.css'

const defaultCities = ['Tbilisi', 'Batumi', 'Kutaisi', 'Rustavi']

function App() {
  const [city, setCity] = useState(defaultCities[0])
  const [activeCity, setActiveCity] = useState(defaultCities[0])
  const [weather, setWeather] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [rotationPaused, setRotationPaused] = useState(false)

  const iconCode = weather?.weather?.[0]?.icon
  const iconUrl = iconCode ? `https://openweathermap.org/img/wn/${iconCode}@2x.png` : null
  const localTime = weather ? new Date(Date.now() + weather.timezone * 1000) : null
  const localTimeString = localTime
    ? localTime.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'UTC',
      })
    : ''
  const isDay = iconCode?.endsWith('d')

  const fetchWeather = async (targetCity = activeCity) => {
    setLoading(true)
    setError(null)

    const API_KEY = 'dcfb4e99f1e78862e639d6ad662012a4'
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(targetCity)}&appid=${API_KEY}&units=metric`

    try {
      const response = await fetch(url)
      const data = await response.json()

      if (!response.ok) {
        setWeather(null)
        setError(data.message || 'Failed to fetch weather')
        return
      }

      setWeather(data)
    } catch (err) {
      setWeather(null)
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWeather(activeCity)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCity])

  useEffect(() => {
    const interval = setInterval(() => {
      if (rotationPaused) return
      setActiveCity((prevCity) => {
        const currentIndex = defaultCities.indexOf(prevCity)
        const nextIndex = (currentIndex + 1) % defaultCities.length
        const nextCity = defaultCities[nextIndex]
        setCity(nextCity)
        return nextCity
      })
    }, 10000)

    return () => clearInterval(interval)
  }, [rotationPaused])

  const handleSearch = () => {
    const trimmed = city.trim()
    if (!trimmed) return
    setRotationPaused(true)
    setActiveCity(trimmed)
  }

  return (
    <div className="App">
      <h1>ამინდის პროგნოზი</h1>
      <p className="subtitle">მოიპოვე ამინდის პროგნოზი სწრაფად, ლამაზად და მარტივად.</p>

      <div className="search-box">
        <input
          type="text"
          placeholder="შეიყვანეთ ქალაქის სახელი"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button onClick={handleSearch}>ძებნა</button>
      </div>

      <div className="city-buttons">
        {defaultCities.map((item) => (
          <button
            key={item}
            type="button"
            className={`city-button ${item === activeCity ? 'active' : ''}`}
            onClick={() => {
              setCity(item)
              setActiveCity(item)
              setRotationPaused(false)
            }}
          >
            {item}
          </button>
        ))}
      </div>

      <p className="city-rotator">
        ავტომატურად იცვლება თითო ქალაქზე 10 წამში.
      </p>
      {rotationPaused && (
        <p className="info-text">ავტომატური ციკლი შეჩერებულია ხელით ძებნისას</p>
      )}

      {loading && <p className="loading">ჩაიტვირთება...</p>}
      {error && <p className="error">{error}</p>}

      {weather && !loading && (
        <div className="weather-info">
          <div className="weather-header">
            <div>
              <h2>{weather.name}</h2>
              <p className="weather-status">{weather.weather[0].description}</p>
            </div>
            <span className="weather-badge">{isDay ? '🌞 დილა' : '🌙 ღამე'}</span>
          </div>

          {iconUrl ? (
            <img
              className="weather-icon"
              src={iconUrl}
              alt={weather.weather[0].description}
            />
          ) : (
            <div className="weather-icon fallback">🌤️</div>
          )}

          <div className="weather-meta">
            <span className="local-time">ადგილობრივი დრო: {localTimeString}</span>
            <span className="temperature">{Math.round(weather.main.temp)}°C</span>
          </div>

          <div className="weather-extra">
            <span>ტენიანობა: {weather.main.humidity}%</span>
            <span>ქარი: {Math.round(weather.wind.speed)} m/s</span>
          </div>
        </div>
      )}

      <p className="current-city">
        <strong>აქტიური ქალაქი:</strong> {activeCity}
      </p>
    </div>
  )
}

export default App
