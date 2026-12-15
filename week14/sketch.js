let canvasWidth = 1000;
let canvasHeight = 750;
let cursors = [];
let userCursors = [];
let numCursors = 24;

// For multiplayer ⬇️
// https://github.com/jbakse/p5.party
let me;
let guests;
let shared;

// For color button ⬇️
let buttonX = 432;
let buttonY = 364;
let buttonW = 160;
let buttonH = 40;


async function setup() {
  createCanvas(canvasWidth,canvasHeight);
  angleMode(DEGREES);
  noCursor(); //https://p5js.org/reference/p5/noCursor/

  //https://p5party.org/examples/hello_party_v2/
  //https://github.com/jbakse/p5.party#p5js-2
  // Connect to the server
  await partyConnect("wss://demoserver.p5party.org","cursor_project_v1");
  // Load shared user data
  me = await partyLoadMyShared({x:mouseX,y:mouseY,cursorColor:0}); // My mouse position + color
  guests = partyLoadGuestShareds(); // All the users' mouse position

  // Create shared data
  //https://p5party.org/examples/is_host/
  shared = await partyLoadShared("world",{positions:[]});
  
  // Create the cursor controlled by the user
  //userCursors.push(new Cursor(mouseX,mouseY,true));
  // Sorry, I haven't figured out how to assign a fixed ID to each user,
  // so when a user refreshes or leaves, the whole array will change
  // But the cursor will automatically return to its allowed range if it moves too far away
  // And we can add cursors based on user number


  // Create auto cursors
  for (let i = 0; i < numCursors; i++) {
    cursors.push(new Cursor(random(width),random(height),false));
  }
}

class Cursor {
  constructor(x,y,controlled) {
    this.x = x;
    this.y = y;
    this.prevMouseX = x;// Save the position before change it
    this.prevMouseY = y;
    this.controlled = controlled; //whether the cursor is controlled by a user
    //this.color = random(255);
    this.angle = random(360);
    this.normalSpeed = random(0.3,0.8); //basic speed
    this.speed = this.normalSpeed; //current speed
    this.offsetX = 0;//distance from the real cursor
    this.offsetY = 0;
    this.range = 80;//maximum distance from the real cursor
  }
  update(mx,my) { // the host is not the only user that can control the cursor
    // so we use mx,my to name the mouseX,mouseY
    // Check if there are other cursors nearby
    let nearby = false;
    for (let i = 0; i < cursors.length; i++) {
      if (cursors[i] !== this) {
        let d = dist(this.x,this.y,cursors[i].x,cursors[i].y);
        if (d < 60) {
          nearby = true;
        }
      }
    }
    for (let i = 0; i < userCursors.length; i++) {
      if (userCursors[i] !== this) {
        let d = dist(this.x,this.y,userCursors[i].x,userCursors[i].y);
        if (d < 60) {
          nearby = true;
        }
      }
    }

    if (this.controlled) {
      // Mouse movement speed
      //https://p5js.org/reference/p5/pmouseX/
      //https://p5js.org/reference/p5/pmouseY/
      // (old version use pmouse to test)
      let mouseSpeed = dist(mx,my,this.prevMouseX,this.prevMouseY);
      this.prevMouseX = mx;
      this.prevMouseY = my;

      // Random movement
      //https://p5js.org/reference/p5/lerp/
      if (nearby) { //other cursors are nearby
        this.speed = lerp(this.speed,20*this.normalSpeed,0.1);
        this.angle += random(-60,60);
        this.range = lerp(this.range,120,0.1);
      } else if (mouseSpeed > 0) { // User is moving the mouse
        this.speed = lerp(this.speed,10*this.normalSpeed,0.1);
        this.angle += random(-30,30);
        this.range = lerp(this.range,80,0.05);
      } else { //auto movement
        this.speed = lerp(this.speed,this.normalSpeed,0.05);
        this.angle += random(-3,3);
        this.range = lerp(this.range,80,0.05);
      }

      // move based on the angle and speed
      this.offsetX += cos(this.angle)*this.speed;
      this.offsetY += sin(this.angle)*this.speed;

      // Limit the movement range
      let offdistance = dist(0,0,this.offsetX,this.offsetY);
      // 0,0 is because the offset is relative to the mouse position,
      // so the distance from the mouse is the distance from 0,0
      if (offdistance > this.range) {
        this.offsetX = this.offsetX/offdistance*this.range;
        this.offsetY = this.offsetY/offdistance*this.range;
        // ditance*distance = offsetX*offsetX + offsetY*offsetY
        // When the distance is greater than the range
        // What we need is range*range = offsetX*offsetX + offsetY*offsetY
        // So we have to minimize them to 1 (use distance to divide them)
        // Then multiply by the range to get the new offsetX and offsetY
        this.angle += 180;
      }
      // Update the cursor position
      this.x = mx+this.offsetX;
      this.y = my+this.offsetY;
    } else { 
      // Move freely without a user
      if (nearby) { //other cursors are nearby
        this.speed = lerp(this.speed,10*this.normalSpeed,0.1);
        this.angle += random(-30,30);
      } else {
        this.speed = lerp(this.speed,this.normalSpeed,0.05);
        this.angle += random(-3,3);
      }
      this.x += cos(this.angle)*this.speed;
      this.y += sin(this.angle)*this.speed;

      // Bounce when reaching the edge of the canvas
      if (this.x < 0 || this.x > width-20) {
        this.angle = 180-this.angle;
      }
      if (this.y < 0 || this.y > height-25) {
        this.angle = -this.angle;
      }
    }

    // Keep the cursor inside the canvas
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
}

function drawCursor(x,y) {
  push();
  translate(x,y);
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

function drawButton() {
  push();
  fill(240);
  stroke(0);
  strokeWeight(1);
  rect(buttonX,buttonY,buttonW,buttonH);

  fill(0);
  noStroke();
  textSize(16);
  textAlign(CENTER,CENTER);
  text("Change Color",buttonX+buttonW/2,buttonY+buttonH/2);
  pop();
}

function draw() {
  background(220);
  drawButton();

  // Only the host updates the cursors
  //https://p5party.org/examples/is_host/
  if (partyIsHost()) {
    // Add user cursors
    if (userCursors.length < guests.length) {
      userCursors.push(new Cursor(guests[userCursors.length].x,guests[userCursors.length].y,true));
    }
    // Remove user cursors
    if (userCursors.length > guests.length) {
      userCursors.pop();
    }

    //https://p5party.org/examples/cursors/
    for (let i = 0; i < userCursors.length; i++) {
      userCursors[i].update(guests[i].x,guests[i].y);
    }
    for (let i = 0; i < cursors.length; i++) {
      cursors[i].update();
    }

    // Collect the positions of all cursors
    let cursorPositions = [];
    for (let i = 0; i < userCursors.length; i++) {
      cursorPositions.push({x:userCursors[i].x,y:userCursors[i].y});
    }
    for (let i = 0; i < cursors.length; i++) {
      cursorPositions.push({x:cursors[i].x,y:cursors[i].y});
    }

    // Share all cursor positions
    partySetShared(shared,{positions:cursorPositions});
  }

  // draw cursors
  for (let i = 0; i < shared.positions.length; i++) {
    drawCursor(shared.positions[i].x,shared.positions[i].y);
  }

  // Check if the user is the host
  //https://p5party.org/examples/is_host/
  fill(0);
  noStroke();
  textSize(16);
  if (partyIsHost()) {
    text("Host",10,20);
  } else {
    text("Guest",10,20);
  }
  text("Users: "+guests.length,10,40);
}

function mouseMoved(e) {
  me.x = mouseX;
  me.y = mouseY;
}
