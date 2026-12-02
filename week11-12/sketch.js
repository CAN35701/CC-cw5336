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
  createCanvas(windowWidth, windowHeight);
  await loadJSON(api+"lat="+lat+"&lon="+lon+apiKey+units, gotData, noData);
  backgroundImg = await loadImage("media/background.png");
  mapImg = await loadImage("media/worldmap.png");
  // I draw this map by myself, based on a reference map resource ⬇️
  // https://commons.wikimedia.org/wiki/File:BlankMap-Equirectangular.svg
}

async function mousePressed() {
  if (mouseX >= windowWidth/2-175 && mouseX <= windowWidth/2+425
    && mouseY >= windowHeight/2-175 && mouseY <= windowHeight/2+125) {
    lon = map(mouseX, windowWidth/2-175, windowWidth/2+425, -180, 180);
    lat = map(mouseY, windowHeight/2-175, windowHeight/2+125, 90, -90);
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
  push();
  translate(windowWidth/2-475, windowHeight/2-200);
  scale(0.5); // sorry I draw it too big, this is the easiest way to fix it
  imageMode(CORNER);
  image(backgroundImg, 0, 0, 1900, 700);
  fill(0);
  textAlign(CENTER);
  textSize(50);
  textStyle(BOLD);
  text("Click anywhere on the map to check the weather",950,-50);
  textSize(30);
  text("This map is a stylized, hand-drawn reinterpretation of BlankMap-Equirectangular from Wikimedia Commons,\nnot intended for geographic accuracy or political endorsement.",950,800);
  image(mapImg, 600, 50, 1200, 600);
  if (currentWeather) {
    textSize(30);
    text(currentWeather.name, 300, 120);//city name
    text(weatherCondition, 300, 800-250); //weather condition
    textSize(50);
    text(round(currentWeather.main.temp) + "°F", 300, 800-180);
    imageMode(CENTER);
    angleMode(DEGREES);
    x += 5;
    movedistance1 = sin(x)*5;
    movedistance2 = cos(x)*5;
    image(currentImg, 330 + movedistance1, 800/2 -80 + movedistance2, 500, 500);
  }
  pop();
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