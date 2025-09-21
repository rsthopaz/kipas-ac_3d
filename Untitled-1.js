// warna ventilasi
var ventColor = vec4(0.1, 0.1, 0.1, 1.0);

// koordinat kotak pertama
var p1 = vec4(-1.2, -0.3, -0.1, 1.0);
var p2 = vec4(-1.2, -0.1, -0.1, 1.0);
var p3 = vec4(-1.2, -0.1, 0.1, 1.0);
var p4 = vec4(-1.2, -0.3, 0.1, 1.0);

// bikin 2 segitiga (quad)
positions.push(p1);
colors.push(ventColor);
positions.push(p2);
colors.push(ventColor);
positions.push(p3);
colors.push(ventColor);

positions.push(p1);
colors.push(ventColor);
positions.push(p3);
colors.push(ventColor);
positions.push(p4);
colors.push(ventColor);
