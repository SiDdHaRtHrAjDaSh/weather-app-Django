from flask import Flask, render_template, url_for, request
from flask_cors import CORS
import requests
import json

GoogleApiKey = "AIzaSyBnMrVRvk8KfRdGEbb-cmekg3I4xBxpi8U"
TmrwApiKey = "2PR8zhsWjtFqHrO6O92ImN9Qo0DsiUHn"
#TmrwApiKey = "smn88a7JYHBKCuUs261gSfML1bjXabvu"

weatherCodes = {
    "0": {
        "forecast": "Unknown",
        "icon": "unknown.svg"
    },
    "1000": {
        "forecast": "Clear, Sunny",
        "icon": "clear_day.svg"
    },
    "1100": {
        "forecast": "Mostly Clear",
        "icon": "mostly_clear_day.svg"
    },
    "1101": {
        "forecast": "Partly Cloudy",
        "icon": "partly_cloudy_day.svg"
    },
    "1102": {
        "forecast": "Mostly Cloudy",
        "icon": "mostly_cloudy.svg"
    },
    "1001": {
        "forecast": "Cloudy",
        "icon": "cloudy.svg"
    },
    "2000": {
        "forecast": "Fog",
        "icon": "fog.svg"
    },
    "2100": {
        "forecast": "Light Fog",
        "icon": "fog_light.svg"
    },
    "4000": {
        "forecast": "Drizzle",
        "icon": "drizzle.svg"
    },
    "4001": {
        "forecast": "Rain",
        "icon": "rain.svg"
    },
    "4200": {
        "forecast": "Light Rain",
        "icon": "rain_light.svg"
    },
    "4201": {
        "forecast": "Heavy Rain",
        "icon": "rain_heavy.svg"
    },
    "5000": {
        "forecast": "Snow",
        "icon": "snow.svg"
    },
    "5001": {
        "forecast": "Flurries",
        "icon": "flurries.svg"
    },
    "5100": {
        "forecast": "Light Snow",
        "icon": "snow_light.svg"
    },
    "5101": {
        "forecast": "Heavy Snow",
        "icon": "snow_heavy.svg"
    },
    "6000": {
        "forecast": "Freezing Drizzle",
        "icon": "freezing_drizzle.svg"
    },
    "6001": {
        "forecast": "Freezing Rain",
        "icon": "freezing_rain.svg"
    },
    "6200": {
        "forecast": "Light Freezing Rain",
        "icon": "freezing_rain_light.svg"
    },
    "6201": {
        "forecast": "Heavy Freezing Rain",
        "icon": "freezing_rain_heavy.svg"
    },
    "7000": {
        "forecast": "Ice Pellets",
        "icon": "ice_pellets.svg"
    },
    "7101": {
        "forecast": "Heavy Ice Pellets",
        "icon": "ice_pellets_heavy.svg"
    },
    "7102": {
        "forecast": "Light Ice Pellets",
        "icon": "ice_pellets_light.svg"
    },
    "8000": {
        "forecast": "Thunderstorm",
        "icon": "thunderstorm.svg"
    }
}

app= Flask(__name__)
CORS(app)

def getGeoLocation():
     token = "1b3c40a62a2191"
     url = f"https://ipinfo.io?token={token}"
     response = requests.get(url)
     geoLocationData = response.json()
     location = geoLocationData['loc']
     address = geoLocationData['city'] + ", " + geoLocationData['region'] + ", " + geoLocationData['country']
     lat,lng = location.split(',')
     return {
            'latitude': float(lat),
            'longitude': float(lng),
            'address': address
        }

def getGeoCodingData(street, city, state):

    address = f"{street}, {city}, {state}"
    apiKey = "AIzaSyBnMrVRvk8KfRdGEbb-cmekg3I4xBxpi8U"

    encodedAddress = f"{street.replace(' ', '+')},+{city.replace(' ', '+')},+{state.replace(' ', '+')}"
    geocodeUrl = f"https://maps.googleapis.com/maps/api/geocode/json?address={encodedAddress}&key={GoogleApiKey}"
    geocodeResponse = requests.get(geocodeUrl)
    if geocodeResponse.status_code == 200:
        geocodeJson = geocodeResponse.json()
        location = geocodeJson['results'][0]['geometry']['location']
        address = geocodeJson['results'][0]['formatted_address']
        return {
        'latitude': location['lat'],
        'longitude': location['lng'],
        'address': address
        }
    else:
         return {"error": f"Request failed with status code {geocodeResponse.status_code}"}
     
def getWeatherData(coordinates):

    baseUrl = "https://api.tomorrow.io/v4/timelines"
    location = f"{coordinates['latitude']}%2C%20{coordinates['longitude']}"
    currentWeatherUrl = f"{baseUrl}?location={location}&fields=temperature&fields=temperatureApparent&fields=temperatureMin&fields=temperatureMax&fields=windSpeed&fields=windDirection&fields=humidity&fields=pressureSeaLevel&fields=uvIndex&fields=weatherCode&fields=precipitationProbability&fields=precipitationType&fields=visibility&fields=cloudCover&units=imperial&timesteps=current&timezone=America%2FLos_Angeles&apikey={TmrwApiKey}"
    url = f"{baseUrl}?location={location}&fields=temperature&fields=temperatureApparent&fields=temperatureMin&fields=temperatureMax&fields=windSpeed&fields=windDirection&fields=humidity&fields=pressureSeaLevel&fields=uvIndex&fields=weatherCode&fields=precipitationProbability&fields=precipitationType&fields=sunriseTime&fields=sunsetTime&fields=visibility&fields=moonPhase&fields=cloudCover&units=imperial&timesteps=1d&startTime=now&endTime=nowPlus5d&timezone=America%2FLos_Angeles&apikey={TmrwApiKey}"
    headers = {
            "accept": "application/json",
            "Accept-Encoding": "gzip"
        }
    
    WeatherResponseCurrent = requests.get(currentWeatherUrl, headers=headers)
    WeatherResponse7Days = requests.get(url, headers=headers)

    dataCurrent = WeatherResponseCurrent.json()
    data7Days = WeatherResponse7Days.json()

    weather_intervals = data7Days['data']['timelines'][0]['intervals']

    currentInterval = dataCurrent['data']['timelines'][0]['intervals'][0]

    weatherCode = str(currentInterval['values']['weatherCode'])
    if weatherCode in weatherCodes:
        currentInterval['forecast'] = weatherCodes[weatherCode]['forecast']
        currentInterval['icon'] = weatherCodes[weatherCode]['icon']
        currentInterval['address'] = coordinates['address']
    else:
        currentInterval['forecast'] = "Unknown"
        currentInterval['icon'] = "unknown.svg"
        currentInterval['address'] = coordinates['address']

# Reference From ChatGPT: no of lines: 9, (Line 179-188)
# prompt: write a code to extract data from the source
    for interval in data7Days['data']['timelines'][0]['intervals']:
            weatherCode = str(interval['values']['weatherCode'])
            if weatherCode in weatherCodes:
                interval['forecast'] = weatherCodes[weatherCode]['forecast']
                interval['icon'] = weatherCodes[weatherCode]['icon']
                interval['address'] = coordinates['address']
            else:
                interval['forecast'] = "Unknown"
                interval['icon'] = "unknown.svg"
                interval['address'] = coordinates['address']

    weatherJson = {
        "current": currentInterval,
        "next": weather_intervals,
        "coordinates": coordinates
    }

    
    return (json.dumps(weatherJson, indent=1))
     
def getWeatherDataHourly(lat,long):

    baseUrl = "https://api.tomorrow.io/v4/timelines"
    location = f"{lat}%2C%20{long}"
    url = f"{baseUrl}?location={location}&fields=temperature&fields=temperatureApparent&fields=temperatureMin&fields=temperatureMax&fields=windSpeed&fields=windDirection&fields=humidity&fields=pressureSeaLevel&fields=uvIndex&fields=weatherCode&fields=precipitationProbability&fields=precipitationType&fields=visibility&fields=cloudCover&units=imperial&timesteps=1h&startTime=now&endTime=nowPlus5d&timezone=America%2FLos_Angeles&apikey={TmrwApiKey}"
    headers = {
            "accept": "application/json",
            "Accept-Encoding": "gzip"
        }
    
    hourlyResponse = requests.get(url, headers=headers)
    data = hourlyResponse.json()
    weather_intervals = data['data']['timelines'][0]['intervals']
    
    return (json.dumps(weather_intervals, indent=1))
     
@app.route('/')
def index():
    with open('templates/index.html', 'r', encoding='utf-8') as file:
        html_content = file.read()
    return html_content


@app.route('/getweather')
def getweather():
    
    street = request.args.get('street')
    city = request.args.get('city')
    state = request.args.get('state')
    autoDetect = request.args.get('autoDetect')
    location = request.args.get('location')
    address = request.args.get('address')
    print(street, city, state, autoDetect, location, address)

    if autoDetect == "true":
         latLong = location.split(',')
         coordinates= {
            'latitude': float(latLong[0]),
            'longitude': float(latLong[1]),
            'address': address
        }
         
    else:
        coordinates = getGeoCodingData(street, city, state)    
    weatherData = getWeatherData(coordinates)
    
    return weatherData


@app.route('/getweatherHourly')
def getweatherHourly():
    lat = request.args.get('lat')
    long = request.args.get('long')
    weatherData = getWeatherDataHourly(lat,long)
    
    return weatherData


if __name__=="__main__":
    app.run(debug=True)