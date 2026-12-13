
// Based on the p5.party examples
//https://p5party.org/examples/

let me;
let guests;
let world;
let numBalls = 10;

async function setup() {
  createCanvas(400,400);
  angleMode(DEGREES);

  // Connect to the server
  await partyConnect("wss://demoserver.p5party.org","cursor_project_test_01");

  // Create the shared data for each user
  me = await partyLoadMyShared({x:200,y:200});

  // Load the shared data of all connected users
  guests = await partyLoadGuestShareds();

  // Create or load the shared world
  world = await partyLoadShared("world",{balls:[]});
}

function draw() {
  background(220);
  // Only the host creates the balls
  if (partyIsHost() && world.balls.length === 0) {
    for (let i = 0; i < numBalls; i++) {
      world.balls.push({
        x:random(width),
        y:random(height),
        angle:random(360),
        speed:random(0.3,0.8)
      });
    }
  }

  // Update my own mouse position
  me.x = mouseX;
  me.y = mouseY;

  // Only the host updates the movement
  if (partyIsHost()) {
    for (let i = 0; i < world.balls.length; i++) {
      let ball = world.balls[i];

      // Random movement
      ball.angle += random(-3,3);
      ball.x += cos(ball.angle)*ball.speed;
      ball.y += sin(ball.angle)*ball.speed;

      // Bounce when reaching the edge of the canvas
      if (ball.x < 0 || ball.x > width) {
        ball.angle = 180-ball.angle;
      }
      if (ball.y < 0 || ball.y > height) {
        ball.angle = -ball.angle;
      }

      // Keep the balls inside the canvas
      if (ball.x < 0) {
        ball.x = 0;
      }
      if (ball.x > width) {
        ball.x = width;
      }
      if (ball.y < 0) {
        ball.y = 0;
      }
      if (ball.y > height) {
        ball.y = height;
      }
    }
  }

  // Display the shared balls
  for (let i = 0; i < world.balls.length; i++) {
    fill(150);
    stroke(0);
    ellipse(world.balls[i].x,world.balls[i].y,20,20);
  }

  // Display all users
  for (let i = 0; i < guests.length; i++) {
    fill(255);
    stroke(0);
    ellipse(guests[i].x,guests[i].y,30,30);
  }

  // Show which user is the host
  fill(0);
  noStroke();
  textSize(16);
  if (partyIsHost()) {
    text("Host",10,20);
  } else {
    text("Guest",10,20);
  }
}
