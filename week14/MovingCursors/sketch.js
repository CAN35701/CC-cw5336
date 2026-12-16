
let canvasWidth = 1000;
let canvasHeight = 750;
let cursors = [];
let numCursors = 24;

function setup() {
  createCanvas(canvasWidth,canvasHeight);
  angleMode(DEGREES);
  noCursor(); //https://p5js.org/reference/p5/noCursor/
  
  //Create the cursor controlled by the user
  cursors.push(new Cursor(width/2,height/2,true));

  //Create autonomous cursors
  for (let i = 0; i < numCursors; i++) {
    cursors.push(new Cursor(random(width),random(height),false));
  }
}

class Cursor {
  constructor(x,y,controlled) {
    this.x = x;
    this.y = y;
    this.controlled = controlled; //whether the cursor is controlled by a user
    this.angle = random(360);
    this.normalSpeed = random(0.3,0.8); //basic speed
    this.speed = this.normalSpeed; //current speed
    this.offsetX = 0;//distance from the real cursor
    this.offsetY = 0;
    this.range = 80;//maximum distance from the real cursor
  }



  update() {
    //Check if there are other cursors nearby
    let nearby = false;
    for (let i = 0; i < cursors.length; i++) {
      if (cursors[i] !== this) {
        let d = dist(this.x,this.y,cursors[i].x,cursors[i].y);
        if (d < 60) {
          nearby = true;
        }
      }
    }

    if (this.controlled) {
      //Mouse movement speed
      //https://p5js.org/reference/p5/pmouseX/
      //https://p5js.org/reference/p5/pmouseY/
      let mouseSpeed = dist(mouseX,mouseY,pmouseX,pmouseY);

      //Random movement
      //https://p5js.org/reference/p5/lerp/
      if (nearby) { //other cursors are nearby
        this.speed = lerp(this.speed,20*this.normalSpeed,0.1);
        this.angle += random(-60,60);
        this.range = lerp(this.range,120,0.1);
      } else if (mouseSpeed > 0) { //User is moving the mouse
        this.speed = lerp(this.speed,10*this.normalSpeed,0.1);
        this.angle += random(-30,30);
        this.range = lerp(this.range,80,0.05);
      } else { //auto movement
        this.speed = lerp(this.speed,this.normalSpeed,0.05);
        this.angle += random(-3,3);
        this.range = lerp(this.range,80,0.05);
      }

      //move based on the angle and speed
      this.offsetX += cos(this.angle)*this.speed;
      this.offsetY += sin(this.angle)*this.speed;

      //Limit the movement range
      let offdistance = dist(0,0,this.offsetX,this.offsetY);
      //0,0 is because the offset is relative to the mouse position,
      //so the distance from the mouse is the distance from 0,0
      if (offdistance > this.range) {
        this.offsetX = this.offsetX/offdistance*this.range;
        this.offsetY = this.offsetY/offdistance*this.range;
        //ditance*distance = offsetX*offsetX + offsetY*offsetY
        //When the distance is greater than the range
        //What we need is range*range = offsetX*offsetX + offsetY*offsetY
        //So we have to minimize them to 1 (use distance to divide them)
        //Then multiply by the range to get the new offsetX and offsetY
        this.angle += 180;
      }
      //Update the cursor position
      this.x = mouseX+this.offsetX;
      this.y = mouseY+this.offsetY;
    } else {
      //Move freely without a user
      if (nearby) { //other cursors are nearby
        this.speed = lerp(this.speed,10*this.normalSpeed,0.1);
        this.angle += random(-30,30);
      } else {
        this.speed = lerp(this.speed,this.normalSpeed,0.05);
        this.angle += random(-3,3);
      }
      this.x += cos(this.angle)*this.speed;
      this.y += sin(this.angle)*this.speed;

      //Bounce when reaching the edge of the canvas
      if (this.x < 0 || this.x > width-20) {
        this.angle = 180-this.angle;
      }
      if (this.y < 0 || this.y > height-25) {
        this.angle = -this.angle;
      }
    }

    //Keep the cursor inside the canvas
    if (this.x < 0) {
      this.x = 0;
    }
    if (this.x > width-20) {
      this.x = width-20;
    }
    if (this.y < 0) {
      this.y = 0;
    }
    if (this.y > height-25) {
      this.y = height-25;
    }
  }


  display() {
    push();
    translate(this.x,this.y);
    fill(255);
    stroke(0);
    strokeWeight(1);
    beginShape();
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
  background(220);
  for (let i = 0; i < cursors.length; i++) {
    cursors[i].update();
    cursors[i].display();
  }
}
