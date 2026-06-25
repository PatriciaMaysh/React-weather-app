import { useEffect, useState } from 'react'
import './App.css'

const API_KEY = '823e0f24b43f6a7dbat32b0c74o240bf'

const formatDay = (timestamp) => {
  const date = new Date(timestamp * 1000)
  return date.toLocaleDateString([], { weekday: 'short' })
}

function App() {
  const [city, setCity] = useState('')
  const [query, setQuery] = useState('')
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!city) return

    const fetchWeather = async () => {
      try {
        setLoading(true)
        setError('')

        const currentUrl = `https://api.shecodes.io/weather/v1/current?query=${encodeURIComponent(city)}&key=${API_KEY}&units=metric`
        const forecastUrl = `https://api.shecodes.io/weather/v1/forecast?query=${encodeURIComponent(city)}&key=${API_KEY}&units=metric`

        const [currentRes, forecastRes] = await Promise.all([
          fetch(currentUrl),
          fetch(forecastUrl),
        ])

        if (!currentRes.ok || !forecastRes.ok) {
          if (currentRes.status === 404 || forecastRes.status === 404){
            throw new Error('not-found')
          }
          throw new Error('server-error')
        }

        const currentData = await currentRes.json()
        const forecastData = await forecastRes.json()

        if (!currentData.city  || !currentData.condition) {
          throw new Error('not-found')
        }

        setWeather(currentData)
        setForecast((forecastData.daily || []).slice(1, 6))
      } catch (err) {
        if (err.message === 'not-found') {
          setError(`City "${city}" was not found. Please try another spelling`)

        }else {
      
          setError('Could not find weather for that city. Please try another search.')
      }
          setWeather(null)
        setForecast([])
      } finally {
        setLoading(false)
      }
    }

    fetchWeather()
  }, [city])

  const handleSubmit = (event) => {
    event.preventDefault()
    if (query.trim()) {
      setCity(query.trim())
    }
  }

  return (
    <main className="weather-app">
      <h1>React Weather App</h1>

      <form className="search-form" onSubmit={handleSubmit}>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search city (e.g. Paris)"
          aria-label="Search city"
        />
        <button type="submit" className="search-button">Search</button>
      </form>

      {loading && <p className="status">Loading weather data...</p>}
      {error && <p className="status-error">{error}</p>}

      {weather && !loading && (
        <section className="current-weather">
          <div>
            <h2>
              {weather.city}, {weather.country}
            </h2>
            <p className="description">{weather.condition.description}</p>
          </div>
          <div className="temp-wrap">
            <img src={weather.condition.icon_url} alt={weather.condition.description} />
            <div className="temp">{Math.round(weather.temperature.current)}°C</div>
          </div>
          <p className="humidity-wind-speed">
            Humidity: <strong>{weather.temperature.humidity}%</strong> | Wind:{' '}
            <strong>{Math.round(weather.wind.speed)} km/h</strong>
          </p>
        </section>
      )}
        
      {forecast.length > 0 && !loading && (
        <section className="forecast">
          {forecast.map((day) => (
            <article key={day.time} className="forecast-card">
              <p>{formatDay(day.time)}</p>
              <img src={day.condition.icon_url} alt={day.condition.description} />
              <p className= "temp-min-max">
                {Math.round(day.temperature.maximum)}°C /{' '}
                {Math.round(day.temperature.minimum)}°C
              </p>
            </article>
          
          ))}

        
        </section>
      )}

      <footer>
        <p> The project was coded by Patricia Maysh and is 
          <a href="https://github.com/PatriciaMaysh/React-weather-app.git" target="_blank"> open-sounded on GitHub</a> and <a href="react-forecast-weather.netlify.app" target="_blank"> hosted on Netlify</a>

        </p>
      </footer>

    </main>



    
  )
}

export default App