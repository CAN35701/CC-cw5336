//Most of the code for image recognition is based on 
//https://docs.ml5js.org/#/reference/image-classifier-tm?id=examples
//https://github.com/shfitz/code-for-dm-gy-6063/blob/main/Week12/01_imageClassify/sketch.js

let cursors = [];
let numCursors = 60;
let imageModelURL = "https://teachablemachine.withgoogle.com/models/LbyFgZDxj/";
let classifier;
let video;
let label = "Model loading...";
let confidence = 0.0;

async function setup() {
  classifier = await ml5.imageClassifier(imageModelURL);
  createCanvas(800, 600).parent("main");

  video = createCapture(VIDEO, { flipped: true });
  video.size(320, 240);
  video.hide();
  classifier.classifyStart(video, gotResult);

  // Use class to create cursors array
  for (let i = 0; i < numCursors; i++) {
    cursors.push(new Cursor(random(width), random(height)));
  }
  angleMode(DEGREES);
}

class Cursor {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.angle = random(360);
    this.normalSpeed = random(0.3, 0.8);
    // speed is how maney pixels the cursor moves per frame
    // normal is the basic unit
    // random is to make the cursors more vivid and natural
    this.speed = this.normalSpeed;
    // this.speed is the actual speed, which will change based on the label

    // set a hide point for “Hand”
    // use random to spilt the canvass into 4 parts
    if (random(1) < 0.5) {
      this.hideX = random(0,80);
    } else {
      this.hideX = random(width-100,width-20);
    }
    if (random(1) < 0.5) {
      this.hideY = random(60,140);
    } else {
      this.hideY = random(height-140,height-25);
    }
  }
  update() {
    if (label === "Nobody") {
      this.speed = lerp(this.speed, this.normalSpeed, 0.05);
      //https://p5js.org/reference/p5/lerp/
      //more smoothly transition between speeds
      this.angle += random(-3,3);
    } else if (label === "Human") {
      this.speed = lerp(this.speed, 10*this.normalSpeed, 0.1);
      this.angle += random(-15,15);
    } else if (label === "Hand") {
      // Move to the hiding spot
      this.x = lerp(this.x,this.hideX,0.1);
      this.y = lerp(this.y,this.hideY,0.1);
      // Stop when reaching the hiding spot
      if (dist(this.x,this.y,this.hideX,this.hideY) < 1) {
        this.x = this.hideX;
        this.y = this.hideY;
      }
    }

    // Move the cursor
    this.x += cos(this.angle)*this.speed;
    this.y += sin(this.angle)*this.speed;
    // use cos and sin to move things in a specific angle, 
    // but still in the same distance(speed) 


    // Bounce
    if (this.x < 0 || this.x > width-20) {
      this.angle = 180-this.angle; 
    }
    if (this.y<60 || this.y>height-25) {
      this.angle = -this.angle;
    }
    if (this.x<0) {
      this.x=0;
    }
    if (this.x>width-20) { // cursor is 20*25
      this.x=width-20;
    }
    if (this.y<60) {
      this.y=60;
    }
    if (this.y > height-25) {
      this.y = height-25;
    }
  }
  display() {
    push();
    translate(this.x,this.y);
    fill(0);
    stroke(255);
    strokeWeight(1);

    beginShape();// https://p5js.org/reference/p5/beginShape/
    vertex(0,0);
    vertex(0,20);
    vertex(5,15);
    vertex(10,24);
    vertex(14,22);
    vertex(9,13);
    vertex(17,13);
    endShape(CLOSE);
    pop();
  }
}

function draw() {
  image(video, 0, 0, width, height);

  for (let i=0; i<cursors.length; i++) {
    cursors[i].update();
    cursors[i].display();
  }

  noStroke();
  fill(0,150);
  rect(0,0,width,60);
  fill(255);
  textSize(16);
  text("No face or hand: Relax | Face only: Panic | Hand: Hide(Works better on a white background)",10,25);
  text("Label: "+label+" | Confidence: "+nf(confidence,0,2),10,50);
}

// Callback function for when classification has finished
function gotResult(results) {
  //console.log(results[0].label);
  label = results[0].label;
  confidence = results[0].confidence;
}