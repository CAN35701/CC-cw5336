let canvasWidth = 1000;
let canvasHeight = 750;
let cursors = [];
let userCursors = [];
let numCursors = 24;
let cursorColors = ["#FFFFFF","#FF0000","#00CCFF","#00FF00","#FF9900","#FF00FF"];
let bgImage;

//For multiplayer ⬇️
//https://github.com/jbakse/p5.party
let me;
let guests;
let shared;

//For color button ⬇️
let buttonX;
let buttonY;
let buttonW = 160;
let buttonH = 40;

//For face tracking ⬇️
let faceMesh;
let video;
let faces = [];
let options = { maxFaces: 1, refineLandmarks: false, flipHorizontal: true };

//For folders ⬇️
let folderW = 60;
let folderH = 45;

//For animal sounds ⬇️
let animalSounds = [];

async function setup() {
  createCanvas(canvasWidth,canvasHeight);
  angleMode(DEGREES);
  noCursor(); //https://p5js.org/reference/p5/noCursor/

  imageMode(CENTER);
  bgImage = await loadImage("media/windows.jpg");
  animalSounds.push(await loadSound("media/cow.MP3"));
  animalSounds.push(await loadSound("media/dog.MP3"));
  animalSounds.push(await loadSound("media/dog3.MP3"));
  animalSounds.push(await loadSound("media/duck.MP3"));
  animalSounds.push(await loadSound("media/duck2.MP3"));
  animalSounds.push(await loadSound("media/elephant.MP3"));
  animalSounds.push(await loadSound("media/frog.MP3"));
  animalSounds.push(await loadSound("media/horse.MP3"));
  animalSounds.push(await loadSound("media/sheep.MP3"));

  //face tracking, copy from week 10 assignment
  //https://docs.ml5js.org/#/reference/facemesh
  faceMesh = await ml5.faceMesh(options);
  video = createCapture(VIDEO,{ flipped: true });
  video.size(1000, 750);
  video.hide();
  faceMesh.detectStart(video, gotFaces);

  //https://github.com/jbakse/p5.party#p5js-2
  //https://p5party.org/examples/cursors/
  //This section returns errors when combining different examples. 
  //I asked the LLM to fix it.
  //Connect to the server
  await partyConnect("wss://demoserver.p5party.org","cursor_project");
  //Load shared user data
  me = await partyLoadMyShared({
    x:mouseX,y:mouseY,pressed:false,
    noseX:0,noseY:0,faceDetected:false
  }); //My mouse position + pressed + face position
  guests = partyLoadGuestShareds(); //All the users' mouse position
  //Create shared data
  //https://p5party.org/examples/is_host/
  shared = await partyLoadShared("globals",{
    positions:[],
    folders:[],
    buttonX:random(100,width-buttonW),
    buttonY:random(0,height-buttonH)
  });

  //Create auto cursors
  //Use class Cursor in week13
  for (let i = 0; i < numCursors; i++) {
    cursors.push(new Cursor(random(width),random(height),false));
  }
}

class Cursor {
  constructor(x,y,controlled) {
    this.x = x;
    this.y = y;
    this.preMouseX = x;//Save the position before change it
    this.preMouseY = y;
    this.prePressed = false;
    this.clicks = 0;
    this.dragging = false; //For drag button
    this.dragX = 0;
    this.dragY = 0;
    this.controlled = controlled; //whether the cursor is controlled by a user
    this.angle = random(360);
    this.normalSpeed = random(0.3,0.8); //basic speed
    this.speed = this.normalSpeed; //current speed
    this.moveX = 0;//distance from the real cursor
    this.moveY = 0;
    this.range = 80;//maximum distance from the real cursor

    //This is about folder⬇️ I put it here too svae it with the same user‘s cursor
    this.folderClicks = 0; //Times my folder has been clicked
  }
  update(mx,my) { //the host is not the only user that can control the cursor
    //so we use mx,my to name the mouseX,mouseY
    //Check if there are other cursors nearby
    let nearby = false;
    for (let i = 0; i < cursors.length; i++) {
      if (cursors[i] !== this) {
        let d = dist(this.x,this.y,cursors[i].x,cursors[i].y);
        if (d < 60) {
          nearby = true;
          if (d < 10) {
            let sound = random(animalSounds);
            sound.play();
          }
        }
      }
    }
    for (let i = 0; i < userCursors.length; i++) {
      if (userCursors[i] !== this) {
        let d = dist(this.x,this.y,userCursors[i].x,userCursors[i].y);
        if (d < 60) {
          nearby = true;
          if(d<10){
            let sound = random(animalSounds);
            sound.play();
          }
        }
      }
    }


    if (this.controlled) {
      //Mouse movement speed
      //https://p5js.org/reference/p5/pmouseX/
      //https://p5js.org/reference/p5/pmouseY/
      //(old version use pmouse to test)
      let mouseSpeed = dist(mx,my,this.preMouseX,this.preMouseY);
      this.preMouseX = mx;
      this.preMouseY = my;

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
      this.moveX += cos(this.angle)*this.speed;
      this.moveY += sin(this.angle)*this.speed;

      //Limit the movement range
      let movedistance = dist(0,0,this.moveX,this.moveY);
      //0,0 is because the move is relative to the mouse position,
      //so the distance from the mouse is the distance from 0,0
      if (movedistance > this.range) {
        this.moveX = this.moveX/movedistance*this.range;
        this.moveY = this.moveY/movedistance*this.range;
        //ditance*distance = moveX*moveX + moveY*moveY
        //When the distance is greater than the range
        //What we need is range*range = moveX*moveX + moveY*moveY
        //So we have to minimize them to 1 (use distance to divide them)
        //Then multiply by the range to get the new moveX and moveY
        this.angle += 180;
      }
      //Update the cursor position
      this.x = mx+this.moveX;
      this.y = my+this.moveY;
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
}

function drawCursor(x,y,clicks) {
  push();
  translate(x,y);

  //Change color based on successful clicks
  let colorN = clicks%cursorColors.length; //(clicks%6)
  fill(cursorColors[colorN]);
  if (colorN === 0) {
    stroke(0);
  } else {
    stroke(255);
  }
  strokeWeight(1);
  //https://p5js.org/reference/p5/beginShape/
  //use llm to help me find those point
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
  fill(230, 230, 210);
  stroke(0, 60, 110);
  strokeWeight(1.5);
  rect(buttonX,buttonY,buttonW,buttonH,4);
  //five parameters creates a rounded rectangle
  //https://p5js.org/reference/p5/rect/
  fill(250, 250, 250);
  stroke(255);
  rect(buttonX+2,buttonY+2,buttonW-4,buttonH-4,3);
  stroke(210, 210, 200);
  line(buttonX+4,buttonY+buttonH-3,buttonX+buttonW-4,buttonY+buttonH-3);
  fill(0);
  textSize(16);
  textAlign(CENTER,CENTER);
  text("Change Color",buttonX+buttonW/2,buttonY+buttonH/2);
  pop();
}

function drawFolder(x,y) {
  push();
  translate(x-folderW/2,y-folderH/2);
  strokeWeight(1);
  fill(230, 190, 80);
  stroke(180, 140, 50);
  beginShape();
  //https://p5js.org/reference/p5/beginShape/
  vertex(0,0);
  vertex(22,0);
  vertex(28,7);
  vertex(folderW,7);
  vertex(folderW,folderH-2);
  vertex(0,folderH-2);
  endShape(CLOSE);
  fill(255, 230, 150);
  rect(0,12,folderW,folderH-12,2);
  stroke(255, 240, 200);
  line(2,14,folderW-2,14);
  pop();
}

function draw() {
  background(220);
  image(bgImage,width/2,height/2,width,height);

  //face tracking, copy from week 10 assignment
  //Share my face position
  if (faces.length > 0) {
    let nose = faces[0].keypoints[1];
    me.noseX = nose.x;
    me.noseY = nose.y;
    me.faceDetected = true;
  } else {
    me.faceDetected = false;
  }


  buttonX = shared.buttonX;
  buttonY = shared.buttonY;

  //Only the host updates the cursors
  //https://p5party.org/examples/is_host/
  if (partyIsHost()) {
    //Add user cursors
    if (userCursors.length < guests.length) {
      userCursors.push(new Cursor(guests[userCursors.length].x,guests[userCursors.length].y,true));
    }
    //Remove user cursors
    if (userCursors.length > guests.length) {
      userCursors.pop();
      //haven't figured out how to assign a fixed ID to each user,
      //so when a user refreshes or leaves, the whole array will change
      //But the cursor will automatically return to its allowed range if it moves too far away
      //And we can add cursors based on user number
      //So it didn't cause very bad impacts
    }
    //update autocursors
    for (let i = 0; i < cursors.length; i++) {
      cursors[i].update();
    }
    //update usercursors
    for (let i = 0; i < userCursors.length; i++) {
      userCursors[i].update(guests[i].x,guests[i].y);
      //update is a function I defined in class Cursor
      //week13 has it too
      //Check if the user just pressed the mouse
      if (guests[i].pressed === true && userCursors[i].prePressed === false) {
        //Check if the cursor is inside the button
        if (userCursors[i].x > buttonX && userCursors[i].x < buttonX+buttonW
            && userCursors[i].y > buttonY && userCursors[i].y < buttonY+buttonH) {
          userCursors[i].clicks += 1;
          //Save the distance from the cursor to the button
          userCursors[i].dragging = true;
          userCursors[i].dragX = userCursors[i].x-buttonX;
          userCursors[i].dragY = userCursors[i].y-buttonY;
        }
      }
      //cause I can't just let the button follow someone‘s mouse position
      //We don't have User ID for each user
      //So I can just let the button directly follow the one that dragging it
      //with out check who this cursor belongs to.
      //This way, all we need are the sequence numbers in the array.
      //Drag the button
      if (guests[i].pressed === true && userCursors[i].dragging === true) {
        buttonX = userCursors[i].x-userCursors[i].dragX;
        buttonY = userCursors[i].y-userCursors[i].dragY;
      }
      //Release the button
      if (guests[i].pressed === false) {
        userCursors[i].dragging = false;
      }
      userCursors[i].prePressed = guests[i].pressed;
    }

    //Collect the positions of all cursors
    let cursorPositions = []; //build a new one every frame
    for (let i = 0; i < userCursors.length; i++) {
      cursorPositions.push({x:userCursors[i].x,y:userCursors[i].y,clicks:userCursors[i].clicks});
    }
    for (let i = 0; i < cursors.length; i++) {
      cursorPositions.push({x:cursors[i].x,y:cursors[i].y,clicks:0});
    }
    //Collect the positions of all folders(faces)
    let folderPositions = [];
    for (let i = 0; i < guests.length; i++) {
      if (guests[i].faceDetected === true) {
        let x = guests[i].noseX;
        let y = guests[i].noseY;
        let selected = false;
        //Check if there are cursors inside the folder
        for (let j = 0; j < cursorPositions.length; j++) {
          if (cursorPositions[j].x > x-folderW/2 && cursorPositions[j].x < x+folderW/2
              && cursorPositions[j].y > y-folderH/2 && cursorPositions[j].y < y+folderH/2) {
            selected = true;
            userCursors[i].folderClicks += 1;
          }
        }
        folderPositions.push({x:x,y:y,selected:selected,clicks:userCursors[i].folderClicks});
      }
    }
    //Share all cursor&folder positions
    //https://p5party.org/examples/is_host/
    partySetShared(shared,{
      positions:cursorPositions,
      folders:folderPositions,
      buttonX:buttonX,
      buttonY:buttonY
    });
  }

  //Draw folders
  for (let i = 0; i < shared.folders.length; i++) {
    let x = shared.folders[i].x;
    let y = shared.folders[i].y;
    push();
    if (shared.folders[i].selected === true) {
      folderW = 72;
      folderH = 54;
      drawFolder(x,y);
      noStroke();
      fill(0,100,255,80);
      rect(x-folderW/2-5,y-folderH/2-5,folderW+10,folderH+10);
    } else {
      drawFolder(x,y);
    }
    //Show folder score
    fill(255);
    noStroke();
    textSize(14);
    textAlign(CENTER,TOP);
    text(shared.folders[i].clicks,x,y+folderH/2+8);
    folderW = 60;
    folderH = 45;
    pop();
  }
  drawButton();
  //draw cursors(function ⬆️)
  for (let i = 0; i < shared.positions.length; i++) {
    drawCursor(shared.positions[i].x,shared.positions[i].y,shared.positions[i].clicks);
  }

  //Check if the user is the host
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
  text("Click ⬇️",10,60);
  for (let i = 0; i < guests.length; i++) {
    if (shared.positions[i]) {
      text(i+" - "+shared.positions[i].clicks,40,80+i*20);
    }
  }
}

function mouseMoved(e) {
  if (!me) return; //https://github.com/jbakse/p5.party#p5js-2
  me.x = mouseX;
  me.y = mouseY;
}
function mousePressed() {
  if (!me) return;
  me.pressed = true;
  me.x = mouseX;
  me.y = mouseY;
}
//https://p5js.org/reference/p5/mouseDragged/
function mouseDragged(e) {
  if (!me) return;
  me.x = mouseX;
  me.y = mouseY;
}
function mouseReleased() {
  if (!me) return;
  me.pressed = false;
}

function gotFaces(results) {
  faces = results;
}