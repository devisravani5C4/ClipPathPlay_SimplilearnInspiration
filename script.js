// === Elements ===
const imageInput = document.getElementById("imageInput");
const shapeWrapper = document.getElementById("shapeWrapper");
const previewImage = document.getElementById("previewImage");
const cssCode = document.getElementById("cssCode");
const previewBox = document.getElementById("previewBox");
const applyBtn = document.getElementById("applyBtn");
const shapePanel = document.getElementById("shapePanel");

let aspectRatio = 1;
let selectedShape = "circle";

// === Shapes list ===
const shapes = [
  { name: "Triangle", clip: "polygon(50% 0%, 0% 100%, 100% 100%)", color: "orange" },
  { name: "Trapezoid", clip: "polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%)", color: "gold" },
  { name: "Parallelogram", clip: "polygon(25% 0%, 100% 0%, 75% 100%, 0% 100%)", color: "coral" },
  { name: "Rhombus", clip: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)", color: "dodgerblue" },
  { name: "Pentagon", clip: "polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)", color: "orchid" },
  { name: "Hexagon", clip: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)", color: "mediumseagreen" },
  { name: "Heptagon", clip: "polygon(50% 0%, 90% 20%, 100% 60%, 75% 100%, 25% 100%, 0% 60%, 10% 20%)", color: "teal" },
  { name: "Octagon", clip: "polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)", color: "tomato" },
  { name: "Nonagon", clip: "polygon(50% 0%, 80% 10%, 100% 40%, 90% 80%, 60% 100%, 40% 100%, 10% 80%, 0% 40%, 20% 10%)", color: "khaki" },
  { name: "Decagon", clip: "polygon(50% 0%, 80% 5%, 100% 30%, 100% 70%, 80% 95%, 50% 100%, 20% 95%, 0% 70%, 0% 30%, 20% 5%)", color: "lightgreen" },
  { name: "Bevel", clip: "polygon(20% 0%, 80% 0%, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0% 80%, 0% 20%)", color: "salmon" },
  { name: "Rabbet", clip: "polygon(20% 0%, 80% 0%, 80% 20%, 100% 20%, 100% 80%, 80% 80%, 80% 100%, 20% 100%, 20% 80%, 0% 80%, 0% 20%, 20% 20%)", color: "plum" },
  { name: "Left arrow", clip: "polygon(40% 0%, 40% 30%, 100% 30%, 100% 70%, 40% 70%, 40% 100%, 0% 50%)", color: "crimson" },
  { name: "Right arrow", clip: "polygon(0% 30%, 60% 30%, 60% 0%, 100% 50%, 60% 100%, 60% 70%, 0% 70%)", color: "gray" },
  { name: "Star", clip: "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)", color: "gold" },
  { name: "Cross", clip: "polygon(30% 0%, 70% 0%, 70% 30%, 100% 30%, 100% 70%, 70% 70%, 70% 100%, 30% 100%, 30% 70%, 0% 70%, 0% 30%, 30% 30%)", color: "chocolate" },
  { name: "Message", clip: "polygon(0% 0%, 100% 0%, 100% 75%, 60% 75%, 50% 100%, 40% 75%, 0% 75%)", color: "cornflowerblue" },
  { name: "Close", clip: "polygon(20% 0%, 50% 30%, 80% 0%, 100% 20%, 70% 50%, 100% 80%, 80% 100%, 50% 70%, 20% 100%, 0% 80%, 30% 50%, 0% 20%)", color: "orangered" },
  { name: "Frame", clip: "polygon(0% 0%, 100% 0%, 100% 20%, 20% 20%, 20% 80%, 80% 80%, 80% 20%, 0% 20%)", color: "cyan" },
  { name: "Inset", clip: "polygon(10% 10%, 90% 10%, 90% 90%, 10% 90%)", color: "lightsteelblue" },
  { name: "Custom Polygon", clip: "polygon(10% 10%, 90% 30%, 70% 90%, 30% 90%)", color: "brown" },
  { name: "Circle", clip: "circle(50% at 50% 50%)", color: "lightblue" },
  { name: "Ellipse", clip: "ellipse(40% 30% at 50% 50%)", color: "limegreen" }
];

// === Generate shape buttons dynamically ===
shapes.forEach((shape, index) => {
  const btn = document.createElement("button");
  btn.className = "shape-btn" + (shape.name === "Circle" ? " selected" : "");
  btn.dataset.shape = shape.clip;
  btn.innerHTML = `
    <svg viewBox="0 0 100 100">
      <path d="${convertClipPathToSVG(shape.clip)}" fill="${shape.color}" />
    </svg>
    <span>${shape.name}</span>
  `;
  shapePanel.appendChild(btn);
});

// Helper: convert clip-path polygon string to SVG path
function convertClipPathToSVG(clip) {
  if (clip.startsWith("polygon(")) {
    const points = clip
      .replace("polygon(", "")
      .replace(")", "")
      .split(",")
      .map(p => {
        const [x, y] = p.trim().split(/\s+/);
        return `${x.replace("%", "")},${y.replace("%", "")}`;
      })
      .join(" ");
    return `M${points}Z`;
  } else if (clip.startsWith("circle")) {
    return "M50,10 A40,40 0 1,0 50.01,10Z";
  } else if (clip.startsWith("ellipse")) {
    return "M50,20 A40,30 0 1,0 50.01,20Z";
  }
  return "";
}

// === Image upload ===
imageInput.addEventListener("change", function () {
  const file = this.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = function () {
        aspectRatio = img.width / img.height;
        const baseWidth = 300;
        const newHeight = baseWidth / aspectRatio;
        previewBox.style.width = baseWidth + "px";
        previewBox.style.height = newHeight + "px";
        previewImage.src = e.target.result;
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }
});

// === Shape selection ===
document.querySelectorAll(".shape-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".shape-btn").forEach(b => b.classList.remove("selected"));
    btn.classList.add("selected");
    selectedShape = btn.getAttribute("data-shape");
  });
});

// === Apply button ===
applyBtn.addEventListener("click", () => {
  let clip = selectedShape;
  if (clip === "circle") {
    const boxWidth = previewBox.clientWidth;
    const boxHeight = previewBox.clientHeight;
    const radiusPx = Math.min(boxWidth, boxHeight) / 2;
    const radiusPercent = (radiusPx / boxWidth) * 100;
    clip = `circle(${radiusPercent}% at 50% 50%)`;
  }
  shapeWrapper.style.clipPath = clip;
  shapeWrapper.style.webkitClipPath = clip;
  cssCode.textContent = `clip-path: ${clip};`;

  // show handles for polygons
  if (clip.startsWith("polygon(")) {
    points = parsePolygon(clip);
    drawHandles();
  } else {
    document.querySelectorAll(".handle").forEach(h => h.remove());
  }
});


// === Editable Polygon Feature ===
let points = [];
let isDragging = false;
let dragIndex = -1;

function parsePolygon(shape) {
  const match = shape.match(/polygon\(([^)]+)\)/);
  if (!match) return [];
  return match[1].split(',').map(p => {
    const [x, y] = p.trim().split(/\s+/);
    return { x: parseFloat(x), y: parseFloat(y) };
  });
}

function updateClipPathFromPoints() {
  const polygonStr = points.map(p => `${p.x}% ${p.y}%`).join(', ');
  const clip = `polygon(${polygonStr})`;
  shapeWrapper.style.clipPath = clip;
  shapeWrapper.style.webkitClipPath = clip;
  cssCode.textContent = `clip-path: ${clip};`;
}

function drawHandles() {
  document.querySelectorAll('.handle').forEach(h => h.remove());
  points.forEach((p, i) => {
    const handle = document.createElement('div');
    handle.className = 'handle';
    handle.style.left = `${p.x}%`;
    handle.style.top = `${p.y}%`;
    handle.dataset.index = i;
    previewBox.appendChild(handle);
    handle.addEventListener('mousedown', startDrag);
  });
}

function startDrag(e) {
  isDragging = true;
  dragIndex = parseInt(e.target.dataset.index);
  document.addEventListener('mousemove', onDrag);
  document.addEventListener('mouseup', endDrag);
}

function onDrag(e) {
  if (!isDragging) return;
  const rect = previewBox.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;
  points[dragIndex] = { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
  drawHandles();
  updateClipPathFromPoints();
}

function endDrag() {
  isDragging = false;
  document.removeEventListener('mousemove', onDrag);
  document.removeEventListener('mouseup', endDrag);
}
