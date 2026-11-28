import requests

def get_city_coordinates(city_name):
    """Convert a city name into latitude and longitude coordinates."""
    geo_url = f"https://geocoding-api.open-meteo.com/v1/search?name={city_name}&count=1"
    try:
        response = requests.get(geo_url)
        data = response.json()
        if "results" in data and len(data["results"]) > 0:
            result = data["results"][0]
            return {
                "name": result["name"],
                "country": result.get("country", "N/A"),
                "lat": result["latitude"],
                "lon": result["longitude"]
            }
    except requests.RequestException:
        print("Error connecting to location service.")
    return None

def get_weather(lat, lon, temperature_unit="celsius"):
    """
    Fetch current weather and a 3-day forecast for given coordinates.
    Unit can be 'celsius' or 'fahrenheit'.
    """
    unit_param = f"&temperature_unit={temperature_unit}"
    weather_url = (
        f"https://api.open-meteo.com/v1/forecast?"
        f"latitude={lat}&longitude={lon}"
        f"&current=temperature_2m,relative_humidity_2m,wind_speed_10m"
        f"&daily=temperature_2m_max,temperature_2m_min"
        f"&forecast_days=3{unit_param}"
    )
    try:
        response = requests.get(weather_url)
        return response.json()
    except requests.RequestException:
        print("Error connecting to weather service.")
        return None

def main():
    print("=== Enhanced Python Weather App ===")
    city = input("Enter a city name: ").strip()
    
    if not city:
        print("Please enter a valid city name.")
        return

    # Prompt user for temperature unit choice
    print("\nChoose Temperature Unit:")
    print("1. Celsius (°C)")
    print("2. Fahrenheit (°F)")
    unit_choice = input("Select option (1 or 2, default is 1): ").strip()
    
    unit_param = "fahrenheit" if unit_choice == "2" else "celsius"
    unit_symbol = "°F" if unit_param == "fahrenheit" else "°C"

    print(f"\nSearching for '{city}'...")
    location = get_city_coordinates(city)

    if not location:
        print(f"Error: Could not find coordinates for '{city}'.")
        return

    weather_data = get_weather(location["lat"], location["lon"], unit_param)
    
    if not weather_data:
        print("Could not retrieve weather data.")
        return

    current = weather_data.get("current", {})
    daily = weather_data.get("daily", {})

    # Display Current Weather
    print("\n" + "=" * 40)
    print(f"Current Weather for {location['name']}, {location['country']}:")
    print(f"• Temperature: {current.get('temperature_2m')} {unit_symbol}")
    print(f"• Humidity:    {current.get('relative_humidity_2m')} %")
    print(f"• Wind Speed:  {current.get('wind_speed_10m')} km/h")
    print("=" * 40)

    # Display 3-Day Forecast
    print("\n--- 3-Day Forecast ---")
    dates = daily.get("time", [])
    max_temps = daily.get("temperature_2m_max", [])
    min_temps = daily.get("temperature_2m_min", [])

    for i in range(len(dates)):
        print(f"📅 {dates[i]} | High: {max_temps[i]} {unit_symbol} | Low: {min_temps[i]} {unit_symbol}")
    print("-" * 40 + "\n")

if __name__ == "__main__":
    main()
