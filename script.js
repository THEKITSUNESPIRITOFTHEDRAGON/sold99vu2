const products = [
  {id:1,name:"SkyBeat Wireless Headphones",category:"Tech",price:29.99,old:39.99,emoji:"🎧",badge:"HOT PICK"},
  {id:2,name:"CloudSip Travel Bottle",category:"Lifestyle",price:12.50,old:16.00,emoji:"🧋",badge:"GREAT VALUE"},
  {id:3,name:"GlowDesk LED Lamp",category:"Home",price:18.99,old:24.99,emoji:"💡",badge:"TRENDING"},
  {id:4,name:"Everyday Crossbody Bag",category:"Style",price:22.00,old:29.00,emoji:"👜",badge:"POPULAR"},
  {id:5,name:"Mini Bluetooth Speaker",category:"Tech",price:16.99,old:21.99,emoji:"🔊",badge:"DEAL DROP"},
  {id:6,name:"Cozy Cloud Cushion",category:"Home",price:14.00,old:18.00,emoji:"☁️",badge:"SOFT PICK"},
  {id:7,name:"Everyday Sport Cap",category:"Style",price:9.99,old:13.99,emoji:"🧢",badge:"UNDER $10"},
  {id:8,name:"Pocket Photo Printer",category:"Tech",price:34.99,old:44.99,emoji:"📸",badge:"COOL FIND"}
];
const prizes = [
  {label:"-$1",type:"cash",value:1,color:"#EAF9FF"},
  {label:"-$2",type:"cash",value:2,color:"#DDF5FF"},
  {label:"-$5",type:"cash",value:5,color:"#D2F0FF"},
  {label:"-$10",type:"cash",value:10,color:"#C5EBFF"},
  {label:"1 FREE ITEM\n(UNDER $99)",type:"free-item",value:1,color:"#AEE7FF"},
  {label:"50% OFF",type:"half",value:50,color:"#8DD7F7"},
  {label:"-$99",type:"cash",value:99,color:"#70C7EF"},
  {label:"FREE ITEM\n+ $99",type:"free-item-plus",value:99,color:"#65BDE8"},
  {label:"3 FREE ITEMS",type:"free-items",value:3,color:"#176FA8"}
];
let cart = [];
let activeCategory = "All";
let rotation = 0;
let spinning = false;
let currentDiscount = 0;
const $ = (id) => document.getElementById(id);

function renderProducts(list = products) {
  $("product-grid").innerHTML = list.length ? list.map(p => `
    <article class="product-card">
      <div class="product-image"><span class="product-badge">${p.badge}</span>${p.emoji}</div>
      <div class="product-info"><div class="product-category">${p.category}</div><h3>${p.name}</h3>
        <div class="price-row"><div><span class="price">$${p.price.toFixed(2)}</span><span class="old-price">$${p.old.toFixed(2)}</span></div>
        <button class="add-button" data-add="${p.id}" aria-label="Add ${p.name} to cart">+</button></div>
      </div>
    </article>`).join("") : '<p class="muted">No matching products. Try another search.</p>';
  $("result-count").textContent = `${list.length} demo products`;
}
function updateCart() {
  $("cart-count").textContent = cart.reduce((n, item) => n + item.qty, 0);
  $("cart-total").textContent = "$" + cart.reduce((n, item) => n + item.price * item.qty, 0).toFixed(2);
  $("cart-items").innerHTML = cart.length ? cart.map(item => `
    <div class="cart-item"><div class="cart-item-emoji">${item.emoji}</div>
      <div class="cart-item-main"><strong>${item.name}</strong><small>$${item.price.toFixed(2)} · Qty ${item.qty}</small></div>
      <button class="remove-item" data-remove="${item.id}" aria-label="Remove ${item.name}">×</button>
    </div>`).join("") : '<p class="empty-cart">Your cart is waiting for its first find. ✨</p>';
}
function showToast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => $("toast").classList.remove("show"), 2300);
}
function openWheel() {
  $("wheel-modal").classList.add("open");
  $("wheel-modal").setAttribute("aria-hidden", "false");
}
function closeWheel() {
  $("wheel-modal").classList.remove("open");
  $("wheel-modal").setAttribute("aria-hidden", "true");
}
function drawWheel() {
  const canvas = $("discount-wheel");
  const ctx = canvas.getContext("2d");
  const cx = 220, cy = 220, radius = 210;
  const slice = Math.PI * 2 / prizes.length;
  ctx.clearRect(0,0,440,440);
  prizes.forEach((prize,i) => {
    const start = -Math.PI/2 + i*slice;
    const end = start + slice;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,radius,start,end); ctx.closePath();
    ctx.fillStyle = prize.color; ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 5; ctx.stroke();
    ctx.save(); ctx.translate(cx,cy); ctx.rotate(start + slice/2);
    ctx.textAlign = "right";
    ctx.fillStyle = i === prizes.length - 1 ? "#fff" : "#286987";
    const lines = prize.label.split("\\n");
    ctx.font = `800 ${prizes.length > 8 ? 14 : 17}px DM Sans, sans-serif`;
    if (lines.length === 1) {
      ctx.fillText(lines[0], radius-19, 6);
    } else {
      ctx.fillText(lines[0], radius-19, -3);
      ctx.fillText(lines[1], radius-19, 15);
    }
    ctx.restore();
  });
}
function spinWheel() {
  if (spinning) return;
  spinning = true;
  $("spin-button").disabled = true;
  $("wheel-result").textContent = "The wheel is spinning...";
  const index = Math.floor(Math.random() * prizes.length);
  const sliceDegrees = 360 / prizes.length;
  const centerAngle = index * sliceDegrees + sliceDegrees/2;
  const target = 360 - centerAngle;
  const extraTurns = 360 * (5 + Math.floor(Math.random()*3));
  rotation += extraTurns + target - (rotation % 360);
  $("discount-wheel").style.transform = `rotate(${rotation}deg)`;
  setTimeout(() => {
    const prize = prizes[index];
    currentDiscount = prize.type === "cash" ? prize.value : 0;
    let resultText = `YOU WON ${prize.label.replace("\\n", " ")}!`;
    if (prize.type === "cash") {
      const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
      const usableDiscount = Math.min(prize.value, subtotal);
      resultText += subtotal > 0
        ? ` Your cart discount is $${usableDiscount.toFixed(2)} (discounts cannot reduce the cart below $0).`
        : " Add products to your cart to use this discount; it cannot reduce a price below $0.";
    } else if (prize.type === "half") {
      resultText += " Your demo reward is 50% off your cart subtotal.";
    } else if (prize.type === "free-item") {
      resultText += " Choose one eligible item priced under $99.";
    } else if (prize.type === "free-item-plus") {
      resultText += " Demo reward: one eligible free item plus $99 in store credit.";
    } else if (prize.type === "free-items") {
      resultText += " Demo reward: choose three eligible free items.";
    }
    $("wheel-result").textContent = resultText;
    $("spin-button").disabled = false;
    $("spin-button").textContent = "SPIN AGAIN";
    spinning = false;
    showToast(`Nice! You revealed ${prizes[index].label} off.`);
  }, 5100);
}

$("product-grid").addEventListener("click", e => {
  const button = e.target.closest("[data-add]");
  if (!button) return;
  const product = products.find(p => p.id === Number(button.dataset.add));
  const existing = cart.find(item => item.id === product.id);
  if (existing) existing.qty++; else cart.push({...product,qty:1});
  updateCart(); showToast(`${product.name} added to your cart.`);
});
$("cart-items").addEventListener("click", e => {
  const button = e.target.closest("[data-remove]");
  if (!button) return;
  cart = cart.filter(item => item.id !== Number(button.dataset.remove));
  updateCart();
});
document.querySelectorAll(".category-tile").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".category-tile").forEach(b => b.classList.remove("active"));
  button.classList.add("active");
  activeCategory = button.dataset.category;
  renderProducts(products.filter(p => activeCategory === "All" || p.category === activeCategory));
}));
$("search-form").addEventListener("submit", e => {
  e.preventDefault();
  const query = $("search-input").value.trim().toLowerCase();
  const found = products.filter(p => (activeCategory === "All" || p.category === activeCategory) && `${p.name} ${p.category}`.toLowerCase().includes(query));
  renderProducts(found);
  document.querySelector("#products").scrollIntoView({behavior:"smooth"});
});
["wheel-open","hero-spin","banner-spin"].forEach(id => $(id).addEventListener("click", openWheel));
$("wheel-modal").addEventListener("click", e => { if (e.target === $("wheel-modal")) closeWheel(); });
document.querySelector('[data-close="wheel-modal"]').addEventListener("click", closeWheel);
$("spin-button").addEventListener("click", spinWheel);
$("cart-toggle").addEventListener("click", () => { $("cart-drawer").classList.add("open"); $("cart-drawer").setAttribute("aria-hidden","false"); });
$("cart-close").addEventListener("click", () => { $("cart-drawer").classList.remove("open"); $("cart-drawer").setAttribute("aria-hidden","true"); });
$("checkout-button").addEventListener("click", () => showToast("Demo only — real checkout is not connected yet."));
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeWheel(); $("cart-drawer").classList.remove("open"); } });
drawWheel();
renderProducts();
updateCart();
