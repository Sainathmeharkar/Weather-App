import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState(null)
  const [savedWeatherList, setSavedWeatherList] = useState([])
  const [defaultCities, setDefaultCities] = useState([])
  const [recentSearches, setRecentSearches] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [darkMode, setDarkMode] = useState(false)

  const API_KEY = 'adc04270ed4bec8e26d399dfc0267e6a'
  const API_URL = 'https://api.openweathermap.org/data/2.5/weather'
  const DEFAULT_CITY_LIST = [
    'New York', 'London', 'Tokyo', 'Paris', 'Dubai',
    'Sydney', 'Toronto', 'Singapore', 'Hong Kong', 'Moscow',
    'Bangkok', 'Barcelona', 'Amsterdam', 'Berlin', 'Istanbul'
  ]

  useEffect(() => {
    const savedCities = localStorage.getItem('weatherCities')
    if (savedCities) setSavedWeatherList(JSON.parse(savedCities))
    
    const savedTheme = localStorage.getItem('darkMode')
    if (savedTheme) setDarkMode(JSON.parse(savedTheme))
    
    const recentCities = localStorage.getItem('recentSearches')
    if (recentCities) setRecentSearches(JSON.parse(recentCities))
    
    loadDefaultCitiesWeather()
  }, [])

  useEffect(() => {
    localStorage.setItem('weatherCities', JSON.stringify(savedWeatherList))
  }, [savedWeatherList])

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode))
  }, [darkMode])

  useEffect(() => {
    localStorage.setItem('recentSearches', JSON.stringify(recentSearches))
  }, [recentSearches])

  const loadDefaultCitiesWeather = async () => {
    try {
      const citiesData = await Promise.all(
        DEFAULT_CITY_LIST.map(cityName =>
          fetch(`${API_URL}?q=${cityName}&appid=${API_KEY}&units=metric`).then(res => res.json())
        )
      )
      setDefaultCities(citiesData.filter(data => data.main))
    } catch (err) {
      console.error('Error loading default cities:', err)
    }
  }

  const fetchWeather = async (cityName, isMainSearch = false) => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_URL}?q=${cityName}&appid=${API_KEY}&units=metric`)
      if (!response.ok) throw new Error(response.status === 404 ? 'City not found' : 'Failed to fetch')
      
      const data = await response.json()
      
      if (isMainSearch) {
        setWeather(data)
        setCity('')
        setRecentSearches(prev => {
          const filtered = prev.filter(c => c.id !== data.id)
          return [data, ...filtered].slice(0, 10)
        })
      } else {
        const cityExists = savedWeatherList.some(w => w.id === data.id)
        if (!cityExists) setSavedWeatherList([...savedWeatherList, data])
      }
    } catch (err) {
      setError(err.message)
      if (isMainSearch) setWeather(null)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!city.trim()) return setError('Please enter a city name')
    await fetchWeather(city, true)
  }

  const handleAddCity = async (e) => {
    e.preventDefault()
    if (!city.trim()) return setError('Please enter a city name')
    await fetchWeather(city, false)
  }

  const removeCity = (id) => {
    setSavedWeatherList(prev => prev.filter(item => item.id !== id))
  }

  const getBackgroundGradient = () => {
    // 1. Default (No weather data yet)
    if (!weather) {
      return darkMode 
        ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' 
        : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }

    // 2. Get the specific weather condition (e.g., "Clear", "Rain")
    const condition = weather.weather[0].main;

    // 3. Dark Mode Palettes (Subdued, Darker)
    if (darkMode) {
      switch (condition) {
        case 'Clear': // Starry Night
          return 'linear-gradient(to bottom, #0f2027, #203a43, #2c5364)'
        case 'Clouds': // Dark Grey/Blue
          return 'linear-gradient(315deg, #2b4162 0%, #12100e 74%)'
        case 'Rain': // Deep Stormy Blue
        case 'Drizzle':
          return 'linear-gradient(315deg, #485563 0%, #29323c 74%)'
        case 'Thunderstorm': // Deep Purple/Black
          return 'linear-gradient(to right, #232526, #414345)'
        case 'Snow': // Cold Dark Blue
          return 'linear-gradient(to bottom, #243949 0%, #517fa4 100%)'
        case 'Mist': // Foggy
        case 'Haze':
        case 'Fog':
          return 'linear-gradient(to bottom, #3a6186, #89253e)'
        default:
          return 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)'
      }
    }

    // 4. Light Mode Palettes (Vibrant, Colorful)
    switch (condition) {
      case 'Clear': // Sunny/Orange
        return 'linear-gradient(120deg, #f6d365 0%, #fda085 100%)'
      case 'Clouds': // Soft Blue/Grey
        return 'linear-gradient(to top, #cfd9df 0%, #e2ebf0 100%)'
      case 'Rain': // Rainy Blue
      case 'Drizzle':
        return 'linear-gradient(120deg, #a1c4fd 0%, #c2e9fb 100%)'
      case 'Thunderstorm': // Intense Dark Blue/Purple
        return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      case 'Snow': // Icy White/Blue
        return 'linear-gradient(to top, #e6e9f0 0%, #eef1f5 100%)'
      case 'Mist': // Foggy Grey/Pink
      case 'Haze':
      case 'Fog':
        return 'linear-gradient(to top, #9795f0 0%, #fbc8d4 100%)'
      default: // Default fallback
        return 'linear-gradient(120deg, #84fab0 0%, #8fd3f4 100%)'
    }
  }

  // --- Vector Icons (SVGs) ---
  const SearchIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
  )
  const PlusIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
  )
  const HeartIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
  )
  const TrashIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
  )
  const SunIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
  )
  const MoonIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
  )
  // --- New Weather Icons ---
  const HumidityIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>
  )
  
  const WindIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/></svg>
  )
  
  const PressureIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M16.2 7.8l-2.4 6.6-6.6 2.4 2.4-6.6z"></path></svg>
  )
  
  const VisibilityIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
  )
  
  const ThermometerIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"></path></svg>
  )

  const WeatherCardComponent = ({ weatherData, isBig = false }) => (
    <div 
      className={`weather-card ${isBig ? 'big' : 'small'} glass-panel`} 
      onClick={() => !isBig && setWeather(weatherData)}
    >
      {isBig ? (
        <div className="big-card-content">
          <div className="big-left">
            <img 
              src={`https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@4x.png`} 
              alt="weather" 
              className="weather-icon-lg" 
            />
            <div>
              <h1 className="temp-hero">{Math.round(weatherData.main.temp)}°</h1>
              <p className="weather-desc">{weatherData.weather[0].main}</p>
            </div>
          </div>
          
          <div className="big-divider"></div>

          <div className="big-right">
            <div className="location-badge">
              <h2>{weatherData.name}, {weatherData.sys.country}</h2>
              <p>{weatherData.weather[0].description}</p>
            </div>
            
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-label"><HumidityIcon /> Humidity</span>
                <span className="stat-value">{weatherData.main.humidity}%</span>
              </div>
              <div className="stat-item">
                <span className="stat-label"><WindIcon /> Wind</span>
                <span className="stat-value">{weatherData.wind.speed} m/s</span>
              </div>
              <div className="stat-item">
                <span className="stat-label"><PressureIcon /> Pressure</span>
                <span className="stat-value">{weatherData.main.pressure} hPa</span>
              </div>
              <div className="stat-item">
                <span className="stat-label"><VisibilityIcon /> Visibility</span>
                <span className="stat-value">{(weatherData.visibility / 1000).toFixed(1)} km</span>
              </div>
              <div className="stat-item">
                <span className="stat-label"><ThermometerIcon /> Feels Like</span>
                <span className="stat-value">{Math.round(weatherData.main.feels_like)}°</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="small-card-content">
          <div className="small-header">
            <h3>{weatherData.name}</h3>
            <span className="small-temp">{Math.round(weatherData.main.temp)}°</span>
          </div>
          <div className="small-body">
            <img 
              src={`https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`} 
              alt="weather" 
            />
            <div className="small-stats">
              <div className="small-stat-row">
                <HumidityIcon />
                <span>{weatherData.main.humidity}%</span>
              </div>
              <div className="small-stat-row">
                <WindIcon />
                <span>{weatherData.wind.speed}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div className="app-container" style={{ background: getBackgroundGradient() }}>
      <div className={`content-wrapper ${darkMode ? 'dark' : 'light'}`}>
        
        {/* Abstract Background Vectors */}
        <div className="bg-shape shape-1"></div>
        <div className="bg-shape shape-2"></div>

        <header className="app-header">
          <div className="logo">
            <span className="logo-icon">☁️</span>
            <h1>Atmos</h1>
          </div>
          <button className="theme-btn icon-btn" onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? <SunIcon /> : <MoonIcon />}
          </button>
        </header>

        <div className="search-container glass-panel">
          <form onSubmit={handleSearch} className="search-form">
            <SearchIcon />
            <input
              type="text"
              placeholder="Search city..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </form>
          <div className="search-actions">
            <button className="icon-btn primary" onClick={handleSearch} disabled={loading}><SearchIcon /></button>
            <button className="icon-btn secondary" onClick={handleAddCity} disabled={loading}><PlusIcon /></button>
          </div>
        </div>

        {error && <div className="error-toast glass-panel">{error}</div>}

        <main className="main-content">
          {weather && (
            <section className="hero-section fade-in">
              <WeatherCardComponent weatherData={weather} isBig={true} />
            </section>
          )}

          {/* Saved Cities */}
          {savedWeatherList.length > 0 && (
            <section className="section-block fade-in-up">
              <div className="section-header">
                <h3>Saved Locations</h3>
                <span className="count-badge">{savedWeatherList.length}</span>
              </div>
              <div className="grid-container">
                {savedWeatherList.map((w) => (
                  <div key={w.id} className="card-wrapper">
                    <WeatherCardComponent weatherData={w} />
                    <button className="delete-btn" onClick={(e) => { e.stopPropagation(); removeCity(w.id); }}>
                      <TrashIcon />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Popular Cities */}
          <section className="section-block fade-in-up delay-1">
             <div className="section-header">
                <h3>Popular Cities</h3>
              </div>
            <div className="scroll-container">
              {defaultCities.map((w) => (
                <div key={w.id} className="scroll-item">
                  <WeatherCardComponent weatherData={w} />
                  <button 
                    className="fav-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!savedWeatherList.some(city => city.id === w.id)) setSavedWeatherList([...savedWeatherList, w])
                    }}
                  >
                    <HeartIcon />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <section className="section-block fade-in-up delay-2">
               <div className="section-header">
                <h3>Recent Searches</h3>
              </div>
              <div className="grid-container compact">
                {recentSearches.map((w) => (
                  <div key={w.id} className="card-wrapper">
                    <WeatherCardComponent weatherData={w} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {!weather && savedWeatherList.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">🌍</div>
              <p>Explore the world's weather</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default App