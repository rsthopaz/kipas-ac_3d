"use strict";

var canvas;
var gl;
var numPositions  = 36;
var drawCalls = [];
var dragging = false;
var lastX, lastY;
var translate = [0, 0, 0];
var scale = [1, 1, 1];
var translateLoc, scaleLoc;
var positions = [];
var colors = [];
var vertices = [
    vec4(-1.2, -0.5,  0.2, 1.0),   // sekarang bisa lebih besar
    vec4(-1.2,  0.5,  0.2, 1.0),
    vec4(0.5,  0.5,  0.2, 1.0),
    vec4(0.5, -0.5,  0.2, 1.0),
    vec4(-1.2, -0.5, -0.3, 1.0),
    vec4(-1.2,  0.5, -0.3, 1.0),
    vec4(0.5,  0.5, -0.3, 1.0),
    vec4(0.5, -0.5, -0.3, 1.0)
];

var vertexColors = [
vec4(0.4392, 0.4392, 0.4392, 1.0),
vec4(0.7098, 0.7137, 0.6941, 1.0), // depan
vec4(0.9059, 0.8941, 0.8745, 1.0), // kiri
vec4(0.3529, 0.3412, 0.3176, 1.0), //bawah
vec4(0.7647, 0.7569, 0.7059, 1.0), // belakang
vec4(0.4549, 0.4549, 0.4235, 1.0), //kanan
vec4(0.9608, 0.9569, 0.9412, 1.0), //atas
vec4(0.7098, 0.7137, 0.6941, 1.0)

];

var theta = [0, 180, 0];
var thetaLoc;
var rotateSpeed = [0, 0, 0]; // kecepatan rotasi X,Y,Z

function rotateRight() {
    rotateSpeed = [0, -2, 0]; // rotasi sumbu Y ke kanan
}
function rotateLeft() {
    rotateSpeed = [0,  2, 0]; // rotasi sumbu Y ke kiri
}
function rotateUp() {
    rotateSpeed = [2, 0, 0]; // rotasi sumbu X ke atas
}
function rotateDown() {
    rotateSpeed = [-2, 0, 0]; // rotasi sumbu X ke bawah
}
function stopRotate() {
    rotateSpeed = [0, 0, 0]; // stop
}

function moveUp()       { translate[1] += 0.1; }
function moveDown()     { translate[1] -= 0.1; }
function moveLeft()     { translate[0] -= 0.1; }
function moveRight()    { translate[0] += 0.1; }
function moveForward()  { translate[2] += 0.1; }
function moveBackward() { translate[2] -= 0.1; }

function zoomIn()  { scale[0] *= 1.1; scale[1] *= 1.1; scale[2] *= 1.1; }
function zoomOut() { scale[0] *= 0.9; scale[1] *= 0.9; scale[2] *= 0.9; }

function viewFront() {
    theta = [0, 180, 0]; // lurus dari depan
}
function viewRight() {
    theta = [0, -90, 0]; // putar 90° ke kanan
}
function viewLeft() {
    theta = [0, 90, 0]; // putar 90° ke kiri
}
function viewBack() {
    theta = [0, 0, 0]; // belakang
}
function viewTop() {
    theta = [90, 0, 0]; // atas
}
function viewBottom() {
    theta = [-90, 0, 0]; // bawah
}

function scaleX() {
    scale[0] *= 1.2; // perbesar sumbu X
}
function scaleY() {
    scale[1] *= 1.2; // perbesar sumbu Y
}
function scaleZ() {
    scale[2] *= 1.2; // perbesar sumbu Z
}
function resetScale() {
    scale = [1.0, 1.0, 1.0]; // kembali normal
}



init();

function init() {
    canvas = document.getElementById("gl-canvas");
    gl = canvas.getContext('webgl2');
    if (!gl) alert("WebGL 2.0 isn't available");

    colorCube();
    // warna abu2 gelap
var boxColor = vec4(0.2, 0.2, 0.2, 1.0);

// garis horizontal biru di depan AC

// bikin kotak di posisi - samping kanan AC
// garis vertikal di sisi kiri AC

addBox(-1.2, -0.5, -0.17, -1.25, -0.1, 0.05, boxColor);
addBox(-1.2, 0.22, -0.17, -1.25, 0.45, 0.05, boxColor);
addBox(-1.2, 0.18, -0.12, -1.25, 0.15, -0.01, boxColor);
// ,panjang ke kanan, moncong, atas/bawah ,panjang ke kiri2

// dudukan kiri
addBox(-0.9, -0.6, -0.35, -0.7, -0.5, 0.26, vec4(0.2745, 0.2353, 0.2, 1.0));

// dudukan kanan
addBox(0.1, -0.6, -0.35, 0.3, -0.5, 0.26, vec4(0.2745, 0.2353, 0.2, 1.0));

// addHalfCylinder(-1.5, -0.4, -0.15, 0.3, -0.17, 0.05, 20, vec4(0.2, 0.2, 0.2, 1.0));
// function addHalfCylinder(x1, x2, yBase, radius, z1, z2, segments, color) {

// tambah topi di atas AC
addTopCover(-1.2, -0.2, -0.3, 0.5, 0.5, 0.2, 0.05, 0.02, vec4(0.7098, 0.7137, 0.6941, 1.0));
// function addTopCover(x1, y1, z1, x2, y2, z2, thickness, gap, color) {

    // makeVentilation(8, 2, 0.51, 0.8, 0.8, 0.05, 0.05, 0.01, 0.04);
    // makeVentilation(rows, cols, xSide, scaleY, scaleZ, marginY, marginZ, gapCenter)
    makeVentilation3D(8, 2, 0.51, -0.02, 0.8, 0.8, 0.05, 0.05, 0.01, 0.04);
    //function makeVentilation3D(rows, cols, xFront, depth, scaleY, scaleZ, marginY, marginZ, gapCenter, shiftZ) {

    addBackPanel(-0.78, -0.45, 0.48, 0.4, -0.31); // panel belakang kecil
    // function addBackPanel(x1, y1, x2, y2, zBack)
// lingkaran depan
makeCircle3D(0.45, 60,  0.22, 0.03);
// lingkaran belakang
    // function makeCircle(radius, segments, zPos) {
    // buat grill horizontal depan fan
makeGrill3D(-0.7, 0.45, -0.49, 0.52, 0.23, 0.09, 20);
//makeGrill3D(xLeft, xRight, yBottom, yTop, zPos, depth, rows) {
// function makeGrill(xLeft, xRight, yBottom, yTop, zPos, rows) {

makeWindowGrill3D(-0.7, -0.4, 0.25, 0.35, -0.35, 0.02, 2, 2);
// makewindowGrill3D(x1, y1, x2, y2, zBack, depth, rows, cols) {

makeFanBlades3D(0.4, 5, 0.24, -0.1, -0.0, 0.05);  // kipas 5 bilah
//function makeFanBlades(radius, blades, zPos, offsetX, offsetY) {

// Selang keluar dari samping kanan bawah AC, memanjang ke belakang
// makeHose(-1.22, -0.3, 0.2, 0.6, 0.03, "z");
// function makeHose(x, y, z, length, radius, direction) {

let hosePath = [
    [-1.1, -0.2, 0.0],
    [-1.6, -0.2, 0.0],
    [-1.6, -0.2, -0.5]
];

let movedPath = offsetPoints(hosePath, 0, 0, -0.05);
makeCurvedHoseSmooth(movedPath, 0.04, 20);
let hosePath2 = offsetPoints(hosePath, 0, -0.15, -0.05);
makeCurvedHoseSmooth(hosePath2, 0.04, 20);

let hosePath3 = [
    [-1.1, -0.2, 0.0],
    [-1.3, 0.1, 0.0],
    [-1.4, -0.5, 0.0],
    [-1.8, -0.5, -0.7]
];
let movedPath3 = offsetPoints(hosePath3, -0.05, 0.42, -0.05);  
makeCurvedHose(movedPath3, 0.02, 20);

// makeCurvedHoseSmooth([
//     [-1.1, -0.2, 0],  // titik awal di sisi kiri box AC, x panjang, y tinggi, z samping
//     [-1.6, -0.2, 0.0],  // keluar sedikit ke samping
//     [-1.6, -0.2, -0.5]   // lalu turun ke bawah
// ], 0.05, 30);
// makeCurvedHose([
//     [0.5, -0.2, 0.0],   // titik keluar
//     [0.8, -0.2, 0.0],   // lurus ke samping dulu
//     [0.8, -0.2, -0.5]   // lalu belok ke belakang
// ], 0.05, 20);
// buat selang keluar dari lubang bawah
// function makeCurvedHose(pathPoints, radius, segments=16) {


    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(1.0, 1.0, 1.0, 1.0);
    gl.enable(gl.DEPTH_TEST);

    var program = initShaders(gl, "vertex-shader", "fragment-shader");
    gl.useProgram(program);
// Mouse down
canvas.addEventListener("mousedown", function(e) {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
});

// Mouse up
canvas.addEventListener("mouseup", function(e) {
    dragging = false;
});

// Mouse move
canvas.addEventListener("mousemove", function(e) {
    if (dragging) {
        var dx = e.clientX - lastX;
        var dy = e.clientY - lastY;

        // kontrol rotasi
        theta[1] -= dx * 0.5; // rotasi horizontal (Y-axis)
        theta[0] += dy * 0.5; // rotasi vertikal (X-axis)

        lastX = e.clientX;
        lastY = e.clientY;
    }
});

translateLoc = gl.getUniformLocation(program, "uTranslate");
scaleLoc = gl.getUniformLocation(program, "uScale");


    // buffer warna
    var cBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, cBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(colors), gl.STATIC_DRAW);
    var colorLoc = gl.getAttribLocation(program, "aColor");
    gl.vertexAttribPointer(colorLoc, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(colorLoc);

    // buffer posisi
    var vBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(positions), gl.STATIC_DRAW);
    var positionLoc = gl.getAttribLocation(program, "aPosition");
    gl.vertexAttribPointer(positionLoc, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(positionLoc);

    // uniform rotasi
    thetaLoc = gl.getUniformLocation(program, "uTheta");

    // uniform proyeksi ortho
    var projLoc = gl.getUniformLocation(program, "uProjection");
    var projection = ortho(-2, 2, -2, 2, -2, 2);
    gl.uniformMatrix4fv(projLoc, false, flatten(projection));

    render();
}

function addTopCover(x1, y1, z1, x2, y2, z2, thickness, gap, color) {
    // y2 = bagian atas kubus AC
    // gap = jarak pemisah antara AC dan topi
    // thickness = tebal topinya
    
    let yBottom = y2 + gap;        // batas bawah topi
    let yTop    = yBottom + thickness; // batas atas topi

    // balok topi
    addBox(x1, yBottom, z1, x2, yTop, z2, color);
}



function makeVentilation(rows, cols, xSide, scaleY, scaleZ, marginY, marginZ, gapCenter, shiftZ) {
    var ventColor = vec4(0.1, 0.1, 0.1, 1.0);

    var totalY = 1.0 - 2*marginY;
    var stepY = totalY / rows;

    var totalZ = 0.4; // lebar area kisi
    var startZ = -totalZ/2;
    var stepZ = totalZ / cols;

    for (var i = 0; i < rows; i++) {
        for (var j = 0; j < cols; j++) {
            var y1 = -0.5 + marginY + i * stepY;
            var z1 = startZ + j * stepZ;

            if (j == 1) {
                z1 += gapCenter;
            }

            // 🔹 geser semua kisi dengan offset shiftZ
            z1 -= shiftZ;
            var sY = scaleY;
            var sZ = scaleZ;

            
            if (i == rows-1 && j == cols-1) {
                // ventColor = vec4(0.5, 0.5, 0.5, 2.0);
                sY = 0.5; // setengah tinggi
                sZ = 0.8; // setengah lebar
            }
            // if (i == rows-1 && j == cols-2) {
            //     sY = 0.5; // setengah tinggi
            //     sZ = 0.8; // setengah lebar
            // }
            if (i == rows-5 && j == cols-2) {
                sY = 0.8; // setengah tinggi
                sZ = 0.6; // setengah lebar
            }
            var y2 = y1 + stepY * sY;
            var z2 = z1 + stepZ * sZ;

            if (i == rows-1 && j == cols-2) {

                y2 = y1 + stepY * 0.6;
                z2 = z1 + stepZ * 0.75;
                // buat outline kisi
            makeOutline3D(xSide, y1, y2, z1, z2, -0.02, vec4(1,1,0,1));
            }else {
            
            var b = 0.04 * Math.min(stepY, stepZ);

            // titik "dalam" (sudah dipotong)
            var p1 = vec4(xSide, y1, z1+b, 1.0);
            var p2 = vec4(xSide, y1+b, z1, 1.0);

            var p3 = vec4(xSide, y2-b, z1, 1.0);
            var p4 = vec4(xSide, y2, z1+b, 1.0);

            var p5 = vec4(xSide, y2, z2-b, 1.0);
            var p6 = vec4(xSide, y2-b, z2, 1.0);

            var p7 = vec4(xSide, y1+b, z2, 1.0);
            var p8 = vec4(xSide, y1, z2-b, 1.0);

            // 🔹 bikin fan segitiga (segmen jadi 6 sisi)
            var verts = [p1,p2,p3,p4,p5,p6,p7,p8];

            for (var k=1; k<verts.length-1; k++) {
                positions.push(verts[0]); colors.push(ventColor);
                positions.push(verts[k]); colors.push(ventColor);
                positions.push(verts[k+1]); colors.push(ventColor);
            }
            }
        }
    }
}

function makeWindowGrill3D(x1, y1, x2, y2, zBack, depth, rows, cols) {
    var frameColor = vec4(0.7647, 0.7569, 0.7059, 1.0); // warna bingkai
    var barColor   = vec4(0.7647, 0.7569, 0.7059, 1.0);   // warna garis dalam
    var thickness = 0.03; // ketebalan batang kisi

    let zFront = zBack + depth; // sisi depan grill

    // 🔹 bingkai luar
    // atas
    addBox(x1, y2-thickness, zBack, x2, y2, zFront, frameColor);
    // bawah
    addBox(x1, y1, zBack, x2, y1+thickness, zFront, frameColor);
    // kiri
    addBox(x1, y1, zBack, x1+thickness, y2, zFront, frameColor);
    // kanan
    addBox(x2-thickness, y1, zBack, x2, y2, zFront, frameColor);

    // 🔹 garis horizontal
    var stepY = (y2 - y1) / rows;
    for (var i = 1; i < rows; i++) {
        var y = y1 + i * stepY;
        addBox(x1, y-thickness/2, zBack, x2, y+thickness/2, zFront, barColor);
    }

    // 🔹 garis vertikal
    var stepX = (x2 - x1) / cols;
    for (var j = 1; j < cols; j++) {
        var x = x1 + j * stepX;
        addBox(x-thickness/2, y1, zBack, x+thickness/2, y2, zFront, barColor);
    }
}




function makeVentilation3D(rows, cols, xFront, depth, scaleY, scaleZ, marginY, marginZ, gapCenter, shiftZ) {
    var ventColor = vec4(0.26, 0.26, 0.25, 1);

    var totalY = 1.0 - 2*marginY;
    var stepY = totalY / rows;

    var totalZ = 0.4; 
    var startZ = -totalZ/2;
    var stepZ = totalZ / cols;

    for (var i = 0; i < rows; i++) {
        for (var j = 0; j < cols; j++) {
            var y1 = -0.5 + marginY + i * stepY;
            var z1 = startZ + j * stepZ;

            if (j == 1) z1 += gapCenter;
            z1 -= shiftZ;

            var sY = scaleY;
            var sZ = scaleZ;
            var y2,z2;

            if (i == rows-1 && j == cols-1) {
                sY = 0.5; // setengah tinggi
                sZ = 0.8; // lebih lebar
            }
            y2 = y1 + stepY * sY;
            z2 = z1 + stepZ * sZ;
            if (i == rows-5 && j == cols-2) {
                sY = 0.8; // agak tinggi
                sZ = 0.8; // agak sempit
                  y2 = y1 + stepY * sY;

            let z2_full = z1 + stepZ;      // batas penuh kanan
            z1 = z2_full - (stepZ * sZ);   // geser sisi kiri
            z2 = z2_full-0.04;                  // kanan tetap

            }

            

            if (i == rows-1 && j == cols-2) {

                y2 = y1 + stepY * 0.6;
                z2 = z1 + stepZ * 0.75;
                // buat outline kisi
            makeOutline3D(xFront, y1, y2, z1, z2, -0.02, vec4(0.76, 0.72, 0.67, 1)
);
            }else{

            //makeVentilation(8, 2, 0.51, 0.8, 0.8, 0.05, 0.05, 0.01, 0.04);
            
            // posisi depan & belakang
            var xBack = xFront - depth;

            // depan
            var p1 = vec4(xFront, y1, z1, 1.0);
            var p2 = vec4(xFront, y2, z1, 1.0);
            var p3 = vec4(xFront, y2, z2, 1.0);
            var p4 = vec4(xFront, y1, z2, 1.0);

            // belakang
            var p5 = vec4(xBack, y1, z1, 1.0);
            var p6 = vec4(xBack, y2, z1, 1.0);
            var p7 = vec4(xBack, y2, z2, 1.0);
            var p8 = vec4(xBack, y1, z2, 1.0);

            // 🔹 push semua sisi balok
            makeQuad(p1,p2,p3,p4, ventColor); // depan
            makeQuad(p5,p6,p7,p8, ventColor); // belakang
            makeQuad(p1,p5,p8,p4, ventColor); // kiri
            makeQuad(p2,p6,p7,p3, ventColor); // kanan
            makeQuad(p2,p6,p5,p1, ventColor); // bawah
            makeQuad(p4,p3,p7,p8, ventColor); // atas
}
        }
    }
}






function makeQuad(a,b,c,d,color) {
    positions.push(a); colors.push(color);
    positions.push(b); colors.push(color);
    positions.push(c); colors.push(color);

    positions.push(a); colors.push(color);
    positions.push(c); colors.push(color);
    positions.push(d); colors.push(color);
}


function makeOutline3D(xSide, y1, y2, z1, z2, depth, color) {
    // depth = ketebalan ke arah x
    let xBack = xSide - depth;

    // atas
    addBox(xBack, y2-0.025, z1, xSide, y2, z2, color);
    // bawah
    addBox(xBack, y1, z1, xSide, y1+0.015, z2, color);
    // kiri
    addBox(xBack, y1, z1, xSide, y2, z1+0.015, color);
    // kanan
    addBox(xBack, y1, z2-0.015, xSide, y2, z2, color);
}


function addBackPanel(x1, y1, x2, y2, zBack) {
    var color = vec4(0.25, 0.23, 0.20, 1);
    var p1 = vec4(x1, y1, zBack, 1.0);
    var p2 = vec4(x2, y1, zBack, 1.0);
    var p3 = vec4(x2, y2, zBack, 1.0);
    var p4 = vec4(x1, y2, zBack, 1.0);

    positions.push(p1); colors.push(color);
    positions.push(p2); colors.push(color);
    positions.push(p3); colors.push(color);

    positions.push(p1); colors.push(color);
    positions.push(p3); colors.push(color);
    positions.push(p4); colors.push(color);
}

function makeCircle3D(radius, segments, zPos, depth) {
    var circleColor = vec4(0.3, 0.3, 0.3, 1.0);

    var front = [], back = [];

    // Buat titik lingkaran depan & belakang
    for (var i = 0; i < segments; i++) {
        var angle = (i * 2 * Math.PI) / segments;
        var x = radius * Math.cos(angle) - 0.1; // offset ke kiri
        var y = radius * Math.sin(angle);

        front.push(vec4(x, y, zPos + depth/2, 1.0));
        back.push(vec4(x, y, zPos - depth/2, 1.0));
    }

    // 🔹 Tutup lingkaran depan
    for (var i = 0; i < segments; i++) {
        var p1 = front[i];
        var p2 = front[(i + 1) % segments];
        var center = vec4(-0.1, 0.0, zPos + depth/2, 1.0);

        positions.push(center); colors.push(circleColor);
        positions.push(p1);     colors.push(circleColor);
        positions.push(p2);     colors.push(circleColor);
    }

    // 🔹 Tutup lingkaran belakang
    for (var i = 0; i < segments; i++) {
        var p1 = back[i];
        var p2 = back[(i + 1) % segments];
        var center = vec4(-0.1, 0.0, zPos - depth/2, 1.0);

        positions.push(center); colors.push(circleColor);
        positions.push(p2);     colors.push(circleColor); // dibalik biar normalnya keluar
        positions.push(p1);     colors.push(circleColor);
    }

    // 🔹 Hubungkan sisi keliling
    for (var i = 0; i < segments; i++) {
        var f1 = front[i];
        var f2 = front[(i + 1) % segments];
        var b1 = back[i];
        var b2 = back[(i + 1) % segments];

        positions.push(f1); colors.push(circleColor);
        positions.push(f2); colors.push(circleColor);
        positions.push(b1); colors.push(circleColor);

        positions.push(f2); colors.push(circleColor);
        positions.push(b2); colors.push(circleColor);
        positions.push(b1); colors.push(circleColor);
    }
}

function makeGrill3D(xLeft, xRight, yBottom, yTop, zPos, depth, rows) {
    var grillColor = vec4(0.5, 0.5, 0.5, 1.0);
    var stepY = (yTop - yBottom) / rows;

    var zFront = zPos + depth/2;
    var zBack  = zPos - depth/2;

    for (var i = 0; i < rows; i++) {
        var y1 = yBottom + i * stepY;
        var y2 = y1 + stepY * 0.2; // tebal strip

        // sisi depan
        var p1f = vec4(xLeft,  y1, zFront, 1.0);
        var p2f = vec4(xRight, y1, zFront, 1.0);
        var p3f = vec4(xRight, y2, zFront, 1.0);
        var p4f = vec4(xLeft,  y2, zFront, 1.0);

        // sisi belakang
        var p1b = vec4(xLeft,  y1, zBack, 1.0);
        var p2b = vec4(xRight, y1, zBack, 1.0);
        var p3b = vec4(xRight, y2, zBack, 1.0);
        var p4b = vec4(xLeft,  y2, zBack, 1.0);

        // push 6 sisi balok (depan, belakang, atas, bawah, kiri, kanan)
        makeQuad(p1f, p2f, p3f, p4f, grillColor); // depan
        makeQuad(p1b, p2b, p3b, p4b, grillColor); // belakang
        makeQuad(p1f, p2f, p2b, p1b, grillColor); // bawah
        makeQuad(p4f, p3f, p3b, p4b, grillColor); // atas
        makeQuad(p1f, p4f, p4b, p1b, grillColor); // kiri
        makeQuad(p2f, p3f, p3b, p2b, grillColor); // kanan
    }
}


function makeGrill(xLeft, xRight, yBottom, yTop, zPos, rows) {
    var grillColor = vec4(0.8, 0.8, 0.8, 1.0); // warna terang
    var stepY = (yTop - yBottom) / rows;

    for (var i = 0; i < rows; i++) {
        var y1 = yBottom + i * stepY;
        var y2 = y1 + stepY * 0.2; // ketebalan garis tipis

        var p1 = vec4(xLeft,  y1, zPos, 1.0);
        var p2 = vec4(xRight, y1, zPos, 1.0);
        var p3 = vec4(xRight, y2, zPos, 1.0);
        var p4 = vec4(xLeft,  y2, zPos, 1.0);

        // push 2 segitiga untuk 1 strip horizontal
        positions.push(p1); colors.push(grillColor);
        positions.push(p2); colors.push(grillColor);
        positions.push(p3); colors.push(grillColor);

        positions.push(p1); colors.push(grillColor);
        positions.push(p3); colors.push(grillColor);
        positions.push(p4); colors.push(grillColor);
    }
}

function makeFanBlades3D(radius, blades, zPos, offsetX, offsetY, depth) {
    var bladeColor = vec4(0.2, 0.2, 0.2, 1.0);

    for (var i = 0; i < blades; i++) {
        var angle = (i * 2 * Math.PI) / blades;
        var angle2 = angle + 0.75; // lebar bilah kipas

        // titik depan (zPos + depth/2)
        var p1 = vec4(offsetX + radius * Math.cos(angle),
                      offsetY + radius * Math.sin(angle),
                      zPos + depth/2, 1.0);

        var p2 = vec4(offsetX + radius * Math.cos(angle2),
                      offsetY + radius * Math.sin(angle2),
                      zPos + depth/2, 1.0);

        var centerFront = vec4(offsetX, offsetY, zPos + depth/2, 1.0);

        // titik belakang (zPos - depth/2)
        var p1b = vec4(p1[0], p1[1], zPos - depth/2, 1.0);
        var p2b = vec4(p2[0], p2[1], zPos - depth/2, 1.0);
        var centerBack = vec4(centerFront[0], centerFront[1], zPos - depth/2, 1.0);

        // 🔹 depan
        positions.push(centerFront); colors.push(bladeColor);
        positions.push(p1);          colors.push(bladeColor);
        positions.push(p2);          colors.push(bladeColor);

        // 🔹 belakang
        positions.push(centerBack); colors.push(bladeColor);
        positions.push(p2b);        colors.push(bladeColor);
        positions.push(p1b);        colors.push(bladeColor);

        // 🔹 sisi 1
        positions.push(centerFront); colors.push(bladeColor);
        positions.push(centerBack);  colors.push(bladeColor);
        positions.push(p1);          colors.push(bladeColor);

        positions.push(centerBack);  colors.push(bladeColor);
        positions.push(p1b);         colors.push(bladeColor);
        positions.push(p1);          colors.push(bladeColor);

        // 🔹 sisi 2
        positions.push(centerFront); colors.push(bladeColor);
        positions.push(p2);          colors.push(bladeColor);
        positions.push(centerBack);  colors.push(bladeColor);

        positions.push(centerBack);  colors.push(bladeColor);
        positions.push(p2);          colors.push(bladeColor);
        positions.push(p2b);         colors.push(bladeColor);

        // 🔹 sisi luar (p1–p2)
        positions.push(p1); colors.push(bladeColor);
        positions.push(p1b); colors.push(bladeColor);
        positions.push(p2); colors.push(bladeColor);

        positions.push(p1b); colors.push(bladeColor);
        positions.push(p2b); colors.push(bladeColor);
        positions.push(p2); colors.push(bladeColor);
    }
}


// Fungsi bantu: normalisasi vektor
function normalizeVec3(v) {
    var len = Math.sqrt(v[0]*v[0] + v[1]*v[1] + v[2]*v[2]);
    return [v[0]/len, v[1]/len, v[2]/len];
}

// Fungsi bantu: perkalian skalar * vektor
function scaleVec3(s, v) {
    return [s*v[0], s*v[1], s*v[2]];
}

// Fungsi bantu: penjumlahan vektor
function addVec3(a, b) {
    return [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
}

// Fungsi bantu: pengurangan vektor
function subVec3(a, b) {
    return [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
}

function offsetPoints(points, dx, dy, dz) {
    return points.map(p => [p[0] + dx, p[1] + dy, p[2] + dz]);
}


// Fungsi bantu: cross product
function crossVec3(a, b) {
    return [
        a[1]*b[2] - a[2]*b[1],
        a[2]*b[0] - a[0]*b[2],
        a[0]*b[1] - a[1]*b[0]
    ];
}

function quadraticBezier(p0, p1, p2, t) {
    let a = lerpVec3(p0, p1, t);
    let b = lerpVec3(p1, p2, t);
    return lerpVec3(a, b, t);
}

function lerp(a, b, t) {
    return a + (b - a) * t;
}
function lerpVec3(a, b, t) {
    return [
        lerp(a[0], b[0], t),
        lerp(a[1], b[1], t),
        lerp(a[2], b[2], t)
    ];
}
// Buat tabung di antara dua titik
function makeTubeSegment(start, end, radius, segments) {
    var hoseColor = vec4(0.8569, 0.8412, 0.8333, 1.0);

    var dir = normalizeVec3(subVec3(end, start));

    // ambil vektor acuan yang tidak sejajar dengan dir
    var ref = Math.abs(dir[1]) < 0.9 ? [0,1,0] : [1,0,0];

    // buat basis ortonormal (u,v) tegak lurus dir
    var u = normalizeVec3(crossVec3(dir, ref));
    var v = normalizeVec3(crossVec3(dir, u));

    for (var i = 0; i < segments; i++) {
        var angle1 = (i * 2 * Math.PI) / segments;
        var angle2 = ((i + 1) * 2 * Math.PI) / segments;

        var offset1 = addVec3(scaleVec3(radius*Math.cos(angle1), u),
                              scaleVec3(radius*Math.sin(angle1), v));
        var offset2 = addVec3(scaleVec3(radius*Math.cos(angle2), u),
                              scaleVec3(radius*Math.sin(angle2), v));

        // lingkaran start
        var p1 = addVec3(start, offset1);
        var p2 = addVec3(start, offset2);

        // lingkaran end
        var p3 = addVec3(end, offset1);
        var p4 = addVec3(end, offset2);

        // segitiga 1
        positions.push(vec4(p1[0], p1[1], p1[2], 1.0)); colors.push(hoseColor);
        positions.push(vec4(p2[0], p2[1], p2[2], 1.0)); colors.push(hoseColor);
        positions.push(vec4(p3[0], p3[1], p3[2], 1.0)); colors.push(hoseColor);

        // segitiga 2
        positions.push(vec4(p2[0], p2[1], p2[2], 1.0)); colors.push(hoseColor);
        positions.push(vec4(p4[0], p4[1], p4[2], 1.0)); colors.push(hoseColor);
        positions.push(vec4(p3[0], p3[1], p3[2], 1.0)); colors.push(hoseColor);
    }
}

function cubicBezier(p0, p1, p2, p3, t) {
    let u = 1 - t;
    let tt = t * t;
    let uu = u * u;
    let uuu = uu * u;
    let ttt = tt * t;

    return [
        uuu * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + ttt * p3[0],
        uuu * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + ttt * p3[1],
        uuu * p0[2] + 3 * uu * t * p1[2] + 3 * u * tt * p2[2] + ttt * p3[2]
    ];
}
function makeCurvedHose(points, radius, segments=16) {
 let smoothPoints = [];

    // ambil 4 titik per segmen
    for (let i = 0; i < points.length - 3; i += 3) {
        let p0 = points[i];
        let p1 = points[i+1];
        let p2 = points[i+2];
        let p3 = points[i+3];

        // sampling kurva dari t=0..1
        for (let t = 0; t <= 1; t += 0.05) {
            smoothPoints.push(cubicBezier(p0, p1, p2, p3, t));
        }
    }

    // buat tabung sepanjang kurva
    for (let i = 0; i < smoothPoints.length - 1; i++) {
        makeTubeSegment(smoothPoints[i], smoothPoints[i + 1], radius, segments);
    }
}

// Selang melengkung: path berupa array titik [x,y,z]
function makeCurvedHoseSmooth(points, radius, segments) {
    let smoothPoints = [];

    for (let i = 0; i < points.length - 2; i++) {
        let p0 = points[i];
        let p1 = points[i + 1];
        let p2 = points[i + 2];

        // tambahkan titik dari quadratic bezier
        for (let t = 0; t <= 1; t += 0.02) {
            smoothPoints.push(quadraticBezier(p0, p1, p2, t));
        }
    }

    // terakhir tambahkan titik ujung
    smoothPoints.push(points[points.length - 1]);

    // gambar tabung antar titik
    for (let i = 0; i < smoothPoints.length - 1; i++) {
        makeTubeSegment(smoothPoints[i], smoothPoints[i + 1], radius, segments);
    }
}


function addBox(x1, y1, z1, x2, y2, z2, color) {
    // depan
    quad2(vec4(x1,y1,z2,1), vec4(x2,y1,z2,1), vec4(x2,y2,z2,1), vec4(x1,y2,z2,1), color);
    // belakang
    quad2(vec4(x1,y1,z1,1), vec4(x2,y1,z1,1), vec4(x2,y2,z1,1), vec4(x1,y2,z1,1), color);
    // kiri
    quad2(vec4(x1,y1,z1,1), vec4(x1,y1,z2,1), vec4(x1,y2,z2,1), vec4(x1,y2,z1,1), color);
    // kanan
    quad2(vec4(x2,y1,z1,1), vec4(x2,y1,z2,1), vec4(x2,y2,z2,1), vec4(x2,y2,z1,1), color);
    // atas
    quad2(vec4(x1,y2,z1,1), vec4(x2,y2,z1,1), vec4(x2,y2,z2,1), vec4(x1,y2,z2,1), color);
    // bawah
    quad2(vec4(x1,y1,z1,1), vec4(x2,y1,z1,1), vec4(x2,y1,z2,1), vec4(x1,y1,z2,1), color);
}



function addHalfCylinder(x1, x2, yBase, radius, z1, z2, segments, color) {
    // x1..x2 = batas kiri/kanan box (untuk lebar tabung)
    // yBase  = posisi dasar tabung (di atas kotak)
    // radius = jari2 setengah lingkaran
    // z1..z2 = tebal (depan-belakang)
    // segments = jumlah segmen untuk setengah lingkaran

    var cx = (x1 + x2) / 2;   // pusat di X
    var cy = yBase;           // dasar lingkaran

    for (var i = 0; i < segments; i++) {
        let theta1 = Math.PI * i / segments;
        let theta2 = Math.PI * (i+1) / segments;

        // titik lingkaran depan
        let p1 = vec4(cx + radius * Math.cos(theta1), cy + radius * Math.sin(theta1), z1, 1.0);
        let p2 = vec4(cx + radius * Math.cos(theta2), cy + radius * Math.sin(theta2), z1, 1.0);

        // titik lingkaran belakang
        let p3 = vec4(cx + radius * Math.cos(theta1), cy + radius * Math.sin(theta1), z2, 1.0);
        let p4 = vec4(cx + radius * Math.cos(theta2), cy + radius * Math.sin(theta2), z2, 1.0);

        // sisi melengkung (quad → 2 segitiga)
        positions.push(p1); colors.push(color);
        positions.push(p2); colors.push(color);
        positions.push(p3); colors.push(color);

        positions.push(p2); colors.push(color);
        positions.push(p4); colors.push(color);
        positions.push(p3); colors.push(color);
    }

    // tutup depan setengah lingkaran
    for (var i = 0; i < segments; i++) {
        let theta1 = Math.PI * i / segments;
        let theta2 = Math.PI * (i+1) / segments;

        let p1 = vec4(cx + radius * Math.cos(theta1), cy + radius * Math.sin(theta1), z1, 1.0);
        let p2 = vec4(cx + radius * Math.cos(theta2), cy + radius * Math.sin(theta2), z1, 1.0);
        let pc = vec4(cx, cy, z1, 1.0);

        positions.push(pc); colors.push(color);
        positions.push(p1); colors.push(color);
        positions.push(p2); colors.push(color);
    }

    // tutup belakang setengah lingkaran
    for (var i = 0; i < segments; i++) {
        let theta1 = Math.PI * i / segments;
        let theta2 = Math.PI * (i+1) / segments;

        let p1 = vec4(cx + radius * Math.cos(theta1), cy + radius * Math.sin(theta1), z2, 1.0);
        let p2 = vec4(cx + radius * Math.cos(theta2), cy + radius * Math.sin(theta2), z2, 1.0);
        let pc = vec4(cx, cy, z2, 1.0);

        positions.push(pc); colors.push(color);
        positions.push(p2); colors.push(color);
        positions.push(p1); colors.push(color);
    }
}





    
function colorCube() {
    quad(1, 0, 3, 2);
    quad(2, 3, 7, 6);
    quad(3, 0, 4, 7);
    quad(6, 5, 1, 2);
    quad(4, 5, 6, 7);
    quad(5, 4, 0, 1);
}

function quad2(p1, p2, p3, p4, color) {
    positions.push(p1); colors.push(color);
    positions.push(p2); colors.push(color);
    positions.push(p3); colors.push(color);

    positions.push(p1); colors.push(color);
    positions.push(p3); colors.push(color);
    positions.push(p4); colors.push(color);
}


function quad(a, b, c, d) {
    var indices = [a, b, c, a, c, d];
    for (var i = 0; i < indices.length; ++i) {
        positions.push(vertices[indices[i]]);
        colors.push(vertexColors[a]);
    }
}

function render() {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    theta[0] += rotateSpeed[0];
    theta[1] += rotateSpeed[1];
    theta[2] += rotateSpeed[2];

    // theta[1] += 2.0;
    gl.uniform3fv(thetaLoc, theta);
    // gl.uniform3fv(thetaLoc, theta);
gl.uniform3fv(translateLoc, translate);
gl.uniform3fv(scaleLoc, scale);


    gl.drawArrays(gl.TRIANGLES, 0,  positions.length);

    requestAnimationFrame(render);
}
