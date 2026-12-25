// Original vector landscapes. No remote assets or fonts.
function scene(n = 0) {
  let seed = 117 + n,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const [sky, sun, far, mid, near, ink, paper] = [
    [
      "#f2ecd7",
      "#ef8650",
      "#bbd2bd",
      "#77aa96",
      "#397c6a",
      "#154d43",
      "#ffedba",
    ],
    [
      "#f8e6bd",
      "#ef9659",
      "#ebbc80",
      "#cb8053",
      "#99604a",
      "#5b4333",
      "#fff1ca",
    ],
    [
      "#d9e7eb",
      "#fff2c5",
      "#a5c7d1",
      "#72a2ac",
      "#416d83",
      "#244865",
      "#f5e9c9",
    ],
    [
      "#eadfd7",
      "#f28a63",
      "#d2b7ab",
      "#b77e72",
      "#875964",
      "#503d51",
      "#fae1be",
    ],
  ][n % 4];
  let s =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 440" width="900" height="440" preserveAspectRatio="xMidYMid slice">';
  const path = (d, f) => (s += '<path d="' + d + '" fill="' + f + '"/>');
  const rect = (x, y, w, h, f) =>
    (s +=
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" fill="' +
      f +
      '"/>');
  const circle = (x, y, r, f) =>
    (s +=
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"/>');
  function pine(x, y, h, f) {
    rect(x - h * 0.022, y - h * 0.6, h * 0.044, h * 0.6, f);
    for (let i = 0; i < 4; i++) {
      let w = h * (0.095 + i * 0.036);
      path(
        "M" +
          x +
          " " +
          (y - h + i * h * 0.16) +
          "l" +
          w +
          " " +
          h * 0.39 +
          "h-" +
          2 * w +
          "Z",
        f,
      );
    }
  }
  function house(x, y, k) {
    s += '<g transform="translate(' + x + " " + y + ") scale(" + k + ')">';
    rect(-80, -85, 166, 90, paper);
    rect(10, -85, 76, 90, mid);
    path("M-80 -84L-35 -146L10 -84Z", paper);
    path("M-35 -152H46L103 -78H17Z", ink);
    path("M-96 -76L-35 -156L25 -76H13L-35 -138L-82 -76Z", ink);
    rect(42, -154, 14, 31, ink);
    rect(-49, -56, 28, 61, ink);
    circle(-35, -96, 11, ink);
    for (let i = 0; i < 4; i++) rect(19 + i * 16, -60, 11, 34, paper);
    rect(-85, 0, 176, 7, ink);
    s += "</g>";
  }
  rect(0, 0, 900, 440, sky);
  circle(n === 2 ? 295 : 595, 112, 66, sun);
  for (let j = 0; j < 3; j++) {
    let d = "M0 450";
    for (let x = 0; x <= 920; x += 10) {
      let y =
        145 +
        j * 59 +
        36 * Math.sin(x / 86 + j + n) +
        22 * Math.cos(x / 49 + j * 3) +
        rand() * 7;
      d += "L" + x + " " + y;
    }
    path(d + "V450Z", [far, mid, near][j]);
  }
  for (let i = 0; i < 65; i++) {
    let x = rand() * 900;
    pine(x, 315 + rand() * 20, 35 + rand() * 90, near);
  }
  path("M0 370Q370 268 900 310V440H0Z", mid);
  path("M460 301Q730 322 363 440H565Q803 312 460 301", paper);
  for (let i = 0; i < 6; i++) {
    let x = 310 + rand() * 190,
      y = 45 + rand() * 79;
    path("M" + x + " " + y + "q10 -1 14 6q6 -12 19 -9q-12 2 -18 14Z", ink);
  }
  if (n === 2) {
    for (let x = 240; x < 710; x += 128) house(x, 307, 0.58);
    for (let i = 0; i < 5; i++)
      rect(160 + rand() * 420, 345 + i * 17, 130, 3, paper);
  } else if (n === 1) {
    house(515, 302, 1.04);
    rect(235, 360, 410, 21, ink);
    for (let i = 0; i < 7; i++) {
      let h = 62 + rand() * 100;
      rect(271 + i * 24, 360 - h, 22, h, [sun, near, paper][i % 3]);
      rect(274 + i * 24, 368 - h, 16, 4, ink);
    }
  } else {
    house(n ? 455 : 535, 303, n ? 0.82 : 1.04);
    if (n === 3)
      for (let i = 0; i < 36; i++) circle(rand() * 900, rand() * 180, 2, paper);
  }
  for (let x of [64, 126, 179, 229, 715, 790, 860])
    pine(x, 395 + rand() * 65, 138 + rand() * 216, ink);
  path("M0 335Q256 363 337 440H0ZM624 440Q738 362 900 331V440Z", ink);
  for (let i = 0; i < 2500; i++)
    rect(
      Math.floor(rand() * 900),
      Math.floor(rand() * 440),
      rand() * 3,
      1,
      "#ffffff30",
    );
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s + "</svg>");
}
const art = [0, 1, 2, 3].map(scene);
