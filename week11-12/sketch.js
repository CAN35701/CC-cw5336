let currentWeather, textInput, button, 
    weatherCondition, currentImg, mapImg, backgroundImg;
    // currentImg is like what I did last week
let api = "https://api.openweathermap.org/data/2.5/weather?";
let lat = 40;
let lon = -74; 
// Use latitude and longitude to get weather data
// and use New York as default
// https://openweathermap.org/api/current?collection=current_forecast#one
let apiKey = "&APPID=bfff689dda00b6def9d8fa938358573f";// Already changed to my own API key
let units = "&units=imperial";
let movedistance1, movedistance2;
let x = 0;

async function setup() {
  translate(windowWidth/2-950, windowHeight/2-400);
  createCanvas(1900, 800);
  textAlign(CENTER);
  textSize(50);
  await loadJSON(api+"lat="+lat+"&lon="+lon+apiKey+units, gotData, noData);

  backgroundImg = await loadImage("media/background.png");
  mapImg = await loadImage("media/worldmap.png");
  // world map resource ⬇️
  // https://commons.wikimedia.org/wiki/File:BlankMap-Equirectangular.svg
}

async function mousePressed() {
  if (mouseX >= 600 && mouseX <= 1800 && mouseY >= 50 && mouseY <= 650) {
    lon = map(mouseX, 600, 1800, -180, 180);
    lat = map(mouseY, 50, 650, 90, -90);
    await loadJSON(api+"lat="+lat+"&lon="+lon+apiKey+units, gotData, noData);
  }
}

async function gotData(data) { 
  // cause I want to use await loadImage
  currentWeather = data;
  weatherCondition = currentWeather.weather[0].main;
  if (weatherCondition == "Drizzle"){
    weatherCondition = "Rain";
  }else if (weatherCondition != "Clear" && weatherCondition != "Clouds"
    && weatherCondition != "Rain" && weatherCondition != "Snow"
    && weatherCondition != "Thunderstorm" && weatherCondition != "Fog") {
    weatherCondition = "Fog";
  } // https://openweathermap.org/api/weather-conditions
  // there are many weather conditions, but I only draw 6 images
  // so I will use fog image for unknown weather conditions
  // and treat dizzle as rain
  currentImg = await loadImage("media/" + weatherCondition + ".png");
}

function draw() {
  background(255);
  fill(0);
  imageMode(CORNER);
  image(backgroundImg, 0, 0, 1900, 700);
  image(mapImg, 600, 50, 1200, 600);
  if (currentWeather) {
    textSize(30);
    textStyle(BOLD);
    text(currentWeather.name, 300, 120);//city name
    text(weatherCondition, 300, height-250); //weather condition
    textSize(50);
    text(round(currentWeather.main.temp) + "°F", 300, height-180);
    imageMode(CENTER);
    angleMode(DEGREES);
    x += 5;
    movedistance1 = sin(x)*5;
    movedistance2 = cos(x)*5;
    image(currentImg, 330 + movedistance1, height/2 -80 + movedistance2, 500, 500);
  }
  fill(255, 0, 100);
  noStroke();
  ellipse(mouseX, mouseY, 12);
  fill(255, 0, 100,40);
  ellipse(mouseX, mouseY, 24);
  fill(255, 0, 100,20);
  ellipse(mouseX, mouseY, 36);
}

function noData(data) {
  console.log("Error - try again!");
}