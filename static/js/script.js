var percipitationMap = {
    0: "N/A",
    1: "Rain",
    2: "Snow",
    3: "Freezing Rain",
    4: "Ice Pellets",
};

var coordinates = '';
var currentWeatherDataResponse = '';

document.getElementById("autoDetect").addEventListener("change", () => {

    if (document.getElementById('autoDetect').checked) {
        document.getElementById('street').value = '';
        document.getElementById('street').removeAttribute('required');
        document.getElementById('city').value = ''
        document.getElementById('city').removeAttribute('required');
        document.getElementById('state').value = ''
        document.getElementById('state').removeAttribute('required');
    } else {
        document.getElementById('street').setAttribute('required', true);
        document.getElementById('city').setAttribute('required', true);
        document.getElementById('state').setAttribute('required', true);
    }

});

document.getElementById("weatherForm").addEventListener('reset', function (event) {
    document.getElementById('street').value = ''
    document.getElementById('city').value = ''
    document.getElementById('state').value = ''
    document.getElementById('autoDetect').checked = false;
    document.getElementById('street').setAttribute('required', true);
    document.getElementById('city').setAttribute('required', true);
    document.getElementById('state').setAttribute('required', true);
    document.getElementById("weatherCardSection").style.display = "none";
    document.getElementById("weatherTableSection").style.display = 'none';
    document.getElementById("selectedDayWeather").style.display = 'none';
    document.getElementById("weatherChartsSection").style.display = 'none';
    document.getElementById("errorSection").style.display = "none";
    location.reload();
});

document.getElementById("weatherForm").addEventListener('submit', function (event) {
    event.preventDefault();
    document.getElementById("errorSection").style.display = "none";
    var street = document.getElementById("street").value;
    var city = document.getElementById("city").value;
    var state = document.getElementById("state").value;
    var autoDetect = document.getElementById("autoDetect").checked;
    run(street, city, state, autoDetect);
});

/*
    Reference from ChatGPT, No of Lines 8 (59-66)
    Prompt: write a code to convert date to the given format
*/
function convertDate(dateString) {
    const date = new Date(dateString);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dayOfWeek = days[date.getUTCDay()];
    const day = date.getUTCDate();
    const month = months[date.getUTCMonth()];
    const year = date.getUTCFullYear();
    const formattedDate = `${dayOfWeek}, ${day} ${month} ${year}`;

    return formattedDate;

}

/*
    Reference from ChatGPT, No of Lines 8 (78-86)
    Prompt: write a code to convert Time to the given format
*/
function extractTime(dateString) {
    const date = new Date(dateString);
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;
    const formattedTime = `${hours}:${formattedMinutes} ${ampm}`;
    return formattedTime;

}

async function run(street, city, state, autoDetect) {
    document.getElementById("errorSection").style.display = "none";
    var location;
    var address;
    if (autoDetect == true) {

        var url = "https://ipinfo.io?token=1b3c40a62a2191";

        await fetch(url)
            .then(response => response.json())
            .then(geoLocationData => {
                location = geoLocationData.loc;
                address = geoLocationData.city + " " + geoLocationData.country;
            })
            .catch(error => {
                console.error('Error:', error);
                document.getElementById("errorSection").style.display = `block`;
            });

    }


    var url = "https://vital-axiom-438307-g0.uc.r.appspot.com/getweather";
    const urlParams = new URLSearchParams({
        "street": street,
        "city": city,
        "state": state,
        "autoDetect": autoDetect,
        "location": location,
        "address": address
    });
    console.log(`${url}?${urlParams.toString()}`);

    fetch(`${url}?${urlParams.toString()}`, {
        method: 'GET',
    })
        .then(response => response.text())
        .then(data => {
            populateTables(data);
        })
        .catch(error => {
            console.error('There was a problem with the fetch operation:', error);
            document.getElementById("errorSection").style.display = `block`;
        });
}

function getSelectedDayReport(index) {
    var data = currentWeatherDataResponse[index];
    var html = `

    <div class="section4Container">
                <p class="heading1">Daily Weather Details</p>
                <div class="selContainer">
                    <div class="selContainer1">
                        <p class="selDate">${convertDate(data.startTime)}</p>
                        <p class="selForecast">${data.forecast}</p>
                        <p class="selTemp">${data.values.temperatureMax}&degF /${data.values.temperatureMax}&degF</p>
                    </div>
                    <div class="selContainer2">
                        <img class="selIcon" src="../static/Images/icons/${data.icon}">
                    </div>

                    <div>
                        <table class = "selTable">
                            <tr class="selRow">
                                <td class="selAttribute">Precipitation:</td>
                                <td class="selValue">${percipitationMap[data.values.precipitationType]}</td>
                            </tr>
                            <tr class="selRow">
                                <td class="selAttribute">Chance of Rain:</td>
                                <td class="selValue">${data.values.precipitationProbability}%</td>
                            </tr>
                            <tr class="selRow">
                                <td class="selAttribute">Wind Speed:</td>
                                <td class="selValue">${data.values.windSpeed} mph</td>
                            </tr>
                            <tr class="selRow">
                                <td class="selAttribute">Humidity:</td>
                                <td class="selValue">${data.values.humidity}%</td>
                            </tr>
                            <tr class="selRow">
                                <td class="selAttribute">Visibility:</td>
                                <td class="selValue">${data.values.visibility} mi</td>
                            </tr>
                            <tr class="selRow">
                                <td class="selAttribute">Sunrise/Sunset:</td>
                                <td class="selValue">${extractTime(data.values.sunriseTime)}/${extractTime(data.values.sunsetTime)}</td>
                            </tr class="selRow">
                        </table>
                    </div>
                </div>
            </div>
    `;
    document.getElementById("selectedDayWeather").innerHTML = html;
    document.getElementById("selectedDayWeather").style.display = "block";
    document.getElementById("weatherChartsSection").style.display = "block";
    document.getElementById("weatherCardSection").style.display = "none";
    document.getElementById("weatherTableSection").style.display = "none";
}

function populateTables(report) {

    reportJson = JSON.parse(report);
    coordinates = reportJson.coordinates;
    currentWeatherDataResponse = reportJson.next;
    sevenDayWeatherJson = reportJson.next;

    let html = ''
    for (let i = 0; i < sevenDayWeatherJson.length; i++) {
        let interval = sevenDayWeatherJson[i];
        html += `
        <tr onClick = "getSelectedDayReport(${i})">
            <td class="date">${convertDate(interval.startTime)}</td>
            <td class="forecastEntry">
                <div class="forecastEntryContainer">
                    <img class="dailyforecasticon" src = "static/Images/icons/${interval.icon}">
                    <div class="dailyforecast">${interval.forecast}</div>
                </div>
            </td>
            <td class="temphigh">${interval.values.temperatureMax}</td>
            <td class="templow">${interval.values.temperatureMin}</td>
            <td c;ass="windspeed">${interval.values.windSpeed}</td>
        </tr>
        `
    };
    var table = `
                <div class = "section3container" id="weatherTable">
                    <table>
                    <tr>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Temp High</th>
                        <th>Temp Low</th>
                        <th>Wind Speed</th>
                    </tr>
                    ${html}
                    </table>
                </div>`

    var current = reportJson.current;
    let card = `
                <div class="section2Container" id="weatherCard">
            
                    <p class="location">
                        ${current.address}
                    </p>
                    <div class="forecastcontainer">
                        <div id="forecastgrid">
                            <img class="forecasticon" src="/static/Images/icons/${current.icon}">
                            <div id="forecast">${current.forecast}</div>
                        </div>
                        <div id="temperaturegrid">
                            <div class="temperature">${current.values.temperature} &deg</div>
                        </div>
                    </div>
                    <div class="attributeGrid">
                        <div class="section2grid" id="humiditygrid">
                            <div class="fieldheading">Humidity</div><br>
                            <img class="humidityicon" src="/static/Images/humidity.png"><br>
                            <div id="humidity">${current.values.humidity}%</div>
                        </div>
                        <div class="section2grid" id="pressuregrid">
                            <div class="fieldheading">Pressure</div><br>
                            <img class="pressureicon" src="/static/Images/Pressure.png"><br>
                            <div id="pressure">${current.values.pressureSeaLevel} inHg</div>
                        </div>
                        <div class="section2grid" id="windspeedgrid">
                            <div class="fieldheading">Wind Speed</div><br>
                            <img class="windspeedicon" src="/static/Images/Wind_Speed.png"><br>
                            <div id="windspeed">${current.values.windSpeed} mph</div>
                        </div>
                        <div class="section2grid" id="visibilitygrid">
                            <div class="fieldheading">Visibility</div><br>
                            <img class="visibilityicon" src="/static/Images/Visibility.png"><br>
                            <div id="visibility">${current.values.visibility} mi</div>
                        </div>
                        <div class="section2grid" id="cloudcovergrid">
                            <div class="fieldheading">Cloud Cover</div><br>
                            <img class="cloudcovericon" src="/static/Images/Cloud_Cover.png"><br>
                            <div id="cloudcover">${current.values.cloudCover}%</div>
                        </div>
                        <div class="section2grid" id="uvlevelgrid">
                            <div class="fieldheading">UV Level</div><br>
                            <img class="uvlevelicon" src="/static/Images/UV_Level.png"><br>
                            <div id="uvlevel">${current.values.uvIndex}</div>
                        </div>
                    </div>
                </div>
                `;

    document.getElementById("weatherTableSection").innerHTML = table;
    document.getElementById("weatherCardSection").innerHTML = card;
    document.getElementById("weatherCardSection").style.display = "block";
    document.getElementById("weatherTableSection").style.display = "block";
    document.getElementById("selectedDayWeather").style.display = "none";
    document.getElementById("weatherChartsSection").style.display = "none";

}


/*
  Reference from ChatGPT, No of lines :7 (296-302),
  Prompt: Convert the given data to the given format
*/
function getChartData() {

    return currentWeatherDataResponse.map(entry => {
        const startTime = entry.startTime;
        const tempMin = entry.values.temperatureMin;
        const tempMax = entry.values.temperatureMax;

        const timestamp = new Date(startTime).getTime();
        return [timestamp, tempMin, tempMax];
    })
}

function getCharts() {
    if (document.getElementById("chartsButton").value == "1") {
        document.getElementById("chartsButton").style.background = `url('static/Images/point-up-512.png') no-repeat center center/cover`;
        document.getElementById("chartsButton").value = "0";
        document.getElementById("charts").style.display = "block";
    }
    else {
        document.getElementById("chartsButton").style.background = `url('static/Images/point-down-512.png') no-repeat center center/cover`;
        document.getElementById("chartsButton").value = "1";
        document.getElementById("charts").style.display = "none";

    }

    getweatherDataNew();
    data = getChartData();
    /*
        Reference from HighchartsAPI
    */
    Highcharts.chart('container', {
        chart: {
            type: 'arearange',
            zooming: {
                type: 'x'
            },
            scrollablePlotArea: {
                minWidth: 600,
                scrollPositionX: 1
            }
        },
        title: {
            text: 'Temperature Ranges (Min, Max)'
        },
        xAxis: {
            type: 'datetime',
            accessibility: {
                rangeDescription: 'Range: Jan 1st 2017 to Dec 31 2017.'
            }
        },
        yAxis: {
            title: {
                text: null
            }
        },
        tooltip: {
            crosshairs: true,
            shared: true,
            valueSuffix: '°F',
            xDateFormat: '%A, %b %e'
        },
        legend: {
            enabled: false
        },
        series: [{
            name: 'Temperatures',
            data: data,
            color: {
                linearGradient: {
                    x1: 0,
                    x2: 0,
                    y1: 0,
                    y2: 1
                },
                stops: [
                    [0, '#f5b951'],
                    [1, '#5db1f5']
                ]
            }
        }]
    });
}


/*
    Reference from HighchartsAPI
*/

function Meteogram(json, container) {

    this.humidity = [];
    this.precipitationsError = [];
    this.winds = [];
    this.temperatures = [];
    this.pressures = [];

    this.json = json;
    this.container = container;

    this.parseYrData();
}


Meteogram.prototype.drawBlocksForWindArrows = function (chart) {
    const xAxis = chart.xAxis[0];

    for (
        let pos = xAxis.min, max = xAxis.max, i = 0;
        pos <= max + 36e5; pos += 36e5,
        i += 1
    ) {

        const isLast = pos === max + 36e5,
            x = Math.round(xAxis.toPixels(pos)) + (isLast ? 0.5 : -0.5);

        const isLong = this.resolution > 36e5 ?
            pos % this.resolution === 0 :
            i % 2 === 0;

        chart.renderer
            .path([
                'M', x, chart.plotTop + chart.plotHeight + (isLong ? 0 : 28),
                'L', x, chart.plotTop + chart.plotHeight + 32,
                'Z'
            ])
            .attr({
                stroke: chart.options.chart.plotBorderColor,
                'stroke-width': 1
            })
            .add();
    }

    chart.get('windbarbs').markerGroup.attr({
        translateX: chart.get('windbarbs').markerGroup.translateX + 8
    });

};

Meteogram.prototype.getChartOptions = function () {
    return {
        chart: {
            renderTo: this.container,
            marginBottom: 70,
            marginRight: 40,
            marginTop: 50,
            plotBorderWidth: 1,
            height: 400,
            alignTicks: false,
            scrollablePlotArea: {
                minWidth: 720
            }
        },

        defs: {
            patterns: [{
                id: 'precipitation-error',
                path: {
                    d: [
                        'M', 3.3, 0, 'L', -6.7, 10,
                        'M', 6.7, 0, 'L', -3.3, 10,
                        'M', 10, 0, 'L', 0, 10,
                        'M', 13.3, 0, 'L', 3.3, 10,
                        'M', 16.7, 0, 'L', 6.7, 10
                    ].join(' '),
                    stroke: '#68CFE8',
                    strokeWidth: 1
                }
            }]
        },

        title: {
            text: 'Hourly Weather (For Next 5 Days)',
            align: 'center',
            style: {
                whiteSpace: 'nowrap',
                textOverflow: 'ellipsis'
            }
        },

        credits: {
            text: 'Forecast from <a href="https://yr.no">yr.no</a>',
            href: 'https://yr.no',
            position: {
                x: -40
            }
        },

        tooltip: {
            shared: true,
            useHTML: true,
            headerFormat:
                '<small>{point.x:%A, %b %e, %H:%M} - ' +
                '{point.point.to:%H:%M}</small><br>' +
                '<b>{point.point.symbolName}</b><br>'

        },

        xAxis: [{
            type: 'datetime',
            tickInterval: 2 * 36e5,
            minorTickInterval: 36e5,
            tickLength: 0,
            gridLineWidth: 1,
            gridLineColor: 'rgba(128, 128, 128, 0.1)',
            startOnTick: false,
            endOnTick: false,
            minPadding: 0,
            maxPadding: 0,
            offset: 30,
            showLastLabel: true,
            labels: {
                format: '{value:%H}'
            },
            crosshair: true
        }, {
            linkedTo: 0,
            type: 'datetime',
            tickInterval: 24 * 3600 * 1000,
            labels: {
                format: '{value:<span style="font-size: 12px; font-weight: ' +
                    'bold">%a</span> %b %e}',
                align: 'left',
                x: 3,
                y: 8
            },
            opposite: true,
            tickLength: 20,
            gridLineWidth: 1
        }],

        yAxis: [{
            title: {
                text: null
            },
            labels: {
                format: '{value}°',
                style: {
                    fontSize: '10px'
                },
                x: -3
            },
            plotLines: [{
                value: 0,
                color: '#BBBBBB',
                width: 1,
                zIndex: 2
            }],
            maxPadding: 0.3,
            minRange: 8,
            tickInterval: 1,
            gridLineColor: 'rgba(128, 128, 128, 0.1)'

        }, {
            title: {
                text: null
            },
            labels: {
                enabled: false
            },
            gridLineWidth: 0,
            tickLength: 0,
            minRange: 10,
            min: 0

        }, {
            allowDecimals: false,
            title: {
                text: 'hPa',
                offset: 0,
                align: 'high',
                rotation: 0,
                style: {
                    fontSize: '10px',
                    color: Highcharts.getOptions().colors[2]
                },
                textAlign: 'left',
                x: 3
            },
            labels: {
                style: {
                    fontSize: '8px',
                    color: Highcharts.getOptions().colors[2]
                },
                y: 2,
                x: 3
            },
            gridLineWidth: 0,
            opposite: true,
            showLastLabel: false
        }],

        legend: {
            enabled: false
        },

        plotOptions: {
            series: {
                pointPlacement: 'between'
            }
        },


        series: [{
            name: 'Temperature',
            data: this.temperatures,
            type: 'spline',
            marker: {
                enabled: false,
                states: {
                    hover: {
                        enabled: true
                    }
                }
            },
            tooltip: {
                pointFormat: '<span style="color:{point.color}">\u25CF</span>' +
                    ' ' +
                    '{series.name}: <b>{point.y}°F</b><br/>'
            },
            zIndex: 1,
            color: '#FF3333',
            negativeColor: '#48AFE8'
        }, {
            name: 'Precipitation',
            data: this.precipitationsError,
            type: 'column',
            color: 'url(#precipitation-error)',
            yAxis: 1,
            groupPadding: 0,
            pointPadding: 0,
            tooltip: {
                valueSuffix: ' mm',
                pointFormat: '<span style="color:{point.color}">\u25CF</span>' +
                    ' ' +
                    '{series.name}: <b>{point.minvalue} mm - ' +
                    '{point.maxvalue} mm</b><br/>'
            },
            grouping: false,
            dataLabels: {
                enabled: this.hasPrecipitationError,
                filter: {
                    operator: '>',
                    property: 'maxValue',
                    value: 0
                },
                style: {
                    fontSize: '8px',
                    color: 'gray'
                }
            }
        }, {
            name: 'Humidity',
            data: this.humidity,
            type: 'column',
            color: '#68CFE8',
            yAxis: 1,
            groupPadding: 0,
            pointPadding: 0,
            grouping: false,
            dataLabels: {
                enabled: !this.hasPrecipitationError,
                filter: {
                    operator: '>',
                    property: 'y',
                    value: 0
                },
                style: {
                    fontSize: '8px',
                    color: '#666'
                }
            },
            tooltip: {
                valueSuffix: ' mm'
            }
        }, {
            name: 'Air pressure',
            color: Highcharts.getOptions().colors[2],
            data: this.pressures,
            marker: {
                enabled: false
            },
            shadow: false,
            tooltip: {
                valueSuffix: ' hPa'
            },
            dashStyle: 'shortdot',
            yAxis: 2
        }, {
            name: 'Wind',
            type: 'windbarb',
            id: 'windbarbs',
            color: Highcharts.getOptions().colors[1],
            lineWidth: 1.5,
            data: this.winds,
            vectorLength: 18,
            yOffset: -15,
            tooltip: {
                valueSuffix: ' m/s'
            }
        }]
    };
};


Meteogram.prototype.onChartLoad = function (chart) {

    this.drawBlocksForWindArrows(chart);

};


Meteogram.prototype.createChart = function () {
    this.chart = new Highcharts.Chart(this.getChartOptions(), chart => {
        this.onChartLoad(chart);
    });
};

Meteogram.prototype.error = function () {
    document.getElementById('loading').innerHTML =
        '<i class="fa fa-frown-o"></i> Failed loading data, please try again ' +
        'later';
};


Meteogram.prototype.parseYrData = function () {



    if (!this.json) {
        return this.error();
    }

    this.json.forEach((node, i) => {

        const x = Date.parse(node.startTime);


        this.temperatures.push({
            x,
            y: node.values.temperature
        });

        this.humidity.push({
            x,
            y: node.values.humidity
        });


        this.winds.push({
            x,
            value: node.values.windSpeed,
            direction: node.values.windDirection
        });


        this.pressures.push({
            x,
            y: node.values.pressureSeaLevel
        });

    });

    this.createChart();
};

function getweatherDataNew() {

    const url = 'https://vital-axiom-438307-g0.uc.r.appspot.com/getweatherHourly';

    const urlParams = new URLSearchParams({
        'lat': coordinates.latitude,
        'long': coordinates.longitude
    });
    console.log(`${url}?${urlParams.toString()}`);

    fetch(`${url}?${urlParams.toString()}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'text/plain',
            'lat': coordinates.latitude,
            'long': coordinates.longitude
        }
    })
        .then(response => {
            if (response.ok) {
                return response.json();
            } else {
                throw new Error('Network response was not ok');
            }
        })
        .then(json => {

            window.meteogram = new Meteogram(json, 'container2');
        })
        .catch(error => {
            console.error('There was a problem with the fetch operation:', error);
            Meteogram.prototype.error();
            document.getElementById("errorSection").style.display = `block`;
        });
}
