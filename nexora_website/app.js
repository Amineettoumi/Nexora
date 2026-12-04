const PRODUCTS = [
  {id:"game-pass",name:"Game Pass Ultimate",category:"digital",categoryLabel:"Digital product",price:59,emoji:"✦",image:"assets/xbox-game-pass-ultimate-card.jpg",imageAlt:"Xbox Game Pass Ultimate 12-month card on a purple gaming background",tag:"POPULAR",description:"A gaming subscription concept for your digital library.",details:"A sample digital subscription listing for the NEXORA class project. Add it to your cart to test persistent cart functionality.",specs:["Digital product demo","Sample price in TND","Instant-style delivery concept"]},
  {id:"steam-card",name:"Steam Wallet Card",category:"gaming",categoryLabel:"Gaming",price:35,emoji:"◈",image:"assets/steam-wallet-gift-card.jpg",imageAlt:"Blue Steam Wallet gift card marked with a 50 euro value",tag:"BESTSELLER",description:"Top up your wallet and discover your next game.",details:"A demo gaming gift card listing. In a real store, regional compatibility and delivery details would be clearly stated.",specs:["Digital code concept","Check region compatibility","Demo product"]},
  {id:"psn-card",name:"PlayStation Store Card",category:"gaming",categoryLabel:"Gaming",price:50,emoji:"△",image:"assets/playstation-store-gift-card.jpg",imageAlt:"Blue PlayStation Store gift card marked with a 100 dollar value",tag:"GAMING",description:"A little more credit for your next adventure.",details:"A fictional catalog entry for demonstrating product pages and the shopping cart. No real code is supplied.",specs:["Digital card concept","Regional restrictions may apply","Demo product"]},
  {id:"keyboard",name:"Mechanical Keyboard",category:"pc",categoryLabel:"PC components",price:189,emoji:"⌨",image:"assets/rgb-mechanical-keyboard.jpg",imageAlt:"Black mechanical keyboard with multicolored backlit keys",tag:"SETUP PICK",description:"Tactile keys and a clean desk-ready design.",details:"A sample mechanical keyboard product. Use the page to demonstrate product information, pricing, and adding items to the cart.",specs:["Mechanical-style keyboard","Wired USB concept","Demo specification"]},
  {id:"gpu",name:"GeForce RTX Graphics Card",category:"pc",categoryLabel:"PC components",price:1299,emoji:"▰",image:"assets/geforce-rtx-4080-graphics-card.jpg",imageAlt:"Black GeForce RTX 4080 graphics card with a large cooling fan",tag:"POWER",description:"A graphics upgrade for ambitious gaming builds.",details:"This is a sample graphics card listing, not a live offer. Its price and specification are illustrative only.",specs:["Graphics card concept","Check compatibility before purchase","Demo specification"]},
  {id:"mouse",name:"Wireless Gaming Mouse",category:"pc",categoryLabel:"PC components",price:119,emoji:"⌁",image:"assets/wireless-gaming-mouse.jpg",imageAlt:"Black wireless gaming mouse with side buttons on a white background",tag:"ESSENTIAL",description:"Lightweight control for work and play.",details:"A sample peripheral listing used to demonstrate the NEXORA storefront experience.",specs:["Wireless mouse concept","Ergonomic design","Demo specification"]},
  {id:"office-suite",name:"Productivity Suite",category:"digital",categoryLabel:"Digital product",price:79,emoji:"▦",image:"assets/microsoft-office-professional-plus-2024.jpg",imageAlt:"Microsoft Office Professional Plus 2024 software box",tag:"WORK SMART",description:"A software bundle concept for your everyday workflow.",details:"A sample software listing. A real store should state license terms, device limits, and supported platforms.",specs:["Software listing concept","License terms must be verified","Demo product"]},
  {id:"headset",name:"Gaming Headset",category:"pc",categoryLabel:"PC components",price:159,emoji:"◉",image:"assets/rgb-gaming-headset.jpg",imageAlt:"Black over-ear gaming headset with RGB lighting and a boom microphone",tag:"IMMERSIVE",description:"A comfortable audio companion for long sessions.",details:"A fictional headset listing with illustrative price and details for a school project.",specs:["Gaming headset concept","Microphone included in concept","Demo specification"]}
];
const CATEGORIES = {
  digital:{slug:"digital",label:"Digital products",url:"digital.html",description:"Software, subscriptions & more",number:"01 / DIGITAL",symbol:"⌘",className:"category-digital"},
  gaming:{slug:"gaming",label:"Games & cards",url:"gaming.html",description:"Top up your next adventure",number:"02 / GAMING",symbol:"△",className:"category-games"},
  pc:{slug:"pc",label:"PC components",url:"pc-components.html",description:"Parts for your dream setup",number:"03 / HARDWARE",symbol:"▦",className:"category-pc"}
};
const money = n => new Intl.NumberFormat("en-TN",{style:"currency",currency:"TND",maximumFractionDigits:3}).format(n).replace("TND","TND");
const getCart = () => { try { return JSON.parse(localStorage.getItem("nexora-cart") || "{}"); } catch { return {}; } };
const saveCart = cart => { localStorage.setItem("nexora-cart", JSON.stringify(cart)); updateCartCount(); };
function updateCartCount(){const cart=getCart();const count=Object.values(cart).reduce((sum,q)=>sum+q,0);document.querySelectorAll(".cart-count").forEach(el=>el.textContent=count);}
function toast(message){document.querySelectorAll(".toast").forEach(el=>el.remove());const el=document.createElement("div");el.className="toast";el.textContent=message;document.body.appendChild(el);setTimeout(()=>el.remove(),2300);}
function addToCart(id){const product=PRODUCTS.find(p=>p.id===id);if(!product)return;const cart=getCart();cart[id]=(cart[id]||0)+1;saveCart(cart);toast(`${product.name} added to cart`);}
function productCard(p){return `<article class="product-card"><a class="product-open" href="product.html?id=${encodeURIComponent(p.id)}" aria-label="View ${p.name}"><div class="product-art"><span class="product-tag">${p.tag}</span>${p.image? `<img class="product-image"src="${p.image}"alt="${escapeHtml(p.imageAlt)}"loading="lazy">`: `<span class="product-emoji">${p.emoji}</span>`}</div></a><div class="product-info"><span class="product-category">${p.categoryLabel}</span><h3><a href="product.html?id=${encodeURIComponent(p.id)}">${p.name}</a></h3><p class="product-description">${p.description}</p><div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add-button" data-add="${p.id}" aria-label="Add ${p.name} to cart" title="Add to cart">+</button></div></div></article>`;}
function renderProducts(target,products){const el=document.getElementById(target);if(el)el.innerHTML=products.map(productCard).join("");}
function categoryCard(category){return `<a class="category-card ${category.className}" href="${category.url}"><span class="category-number">${category.number}</span><span class="category-symbol" aria-hidden="true">${category.symbol}</span><h3>${category.label}</h3><p>${category.description}</p><span class="circle-arrow" aria-hidden="true">↗</span></a>`;}
function renderCategoryCards(target,categories){const holder=document.getElementById(target);if(holder)holder.innerHTML=categories.map(categoryCard).join("");}
function setupCategoryPage(){const grid=document.getElementById("category-products");if(!grid)return;const category=CATEGORIES[grid.dataset.category];if(!category)return;const products=PRODUCTS.filter(product=>product.category===category.slug);renderProducts("category-products",products);const count=document.getElementById("category-result-count");if(count)count.textContent=`${products.length} product${products.length===1?"":"s"}`;const empty=document.getElementById("category-empty-state");if(empty)empty.classList.toggle("hidden",products.length!==0);grid.classList.toggle("hidden",products.length===0);renderCategoryCards("discover-categories",Object.values(CATEGORIES).filter(item=>item.slug!==category.slug));}
function setupShop(){const grid=document.getElementById("shop-products");if(!grid)return;renderCategoryCards("shop-categories",Object.values(CATEGORIES));const search=document.getElementById("search-input"),category=document.getElementById("category-filter"),sort=document.getElementById("sort-select");const params=new URLSearchParams(location.search);if(["digital","gaming","pc"].includes(params.get("category")))category.value=params.get("category");function filter(){let list=PRODUCTS.filter(p=>(category.value==="all"||p.category===category.value)&&(`${p.name} ${p.description} ${p.categoryLabel}`).toLowerCase().includes(search.value.toLowerCase()));if(sort.value==="price-low")list.sort((a,b)=>a.price-b.price);if(sort.value==="price-high")list.sort((a,b)=>b.price-a.price);if(sort.value==="name")list.sort((a,b)=>a.name.localeCompare(b.name));renderProducts("shop-products",list);document.getElementById("result-count").textContent=`${list.length} product${list.length===1?"":"s"} found`;document.getElementById("empty-state").classList.toggle("hidden",list.length!==0);grid.classList.toggle("hidden",list.length===0);} [search,category,sort].forEach(el=>el.addEventListener("input",filter));document.getElementById("reset-filters").addEventListener("click",()=>{search.value="";category.value="all";sort.value="featured";filter();});filter();}
function setupProduct(){const holder=document.getElementById("product-detail");if(!holder)return;const id=new URLSearchParams(location.search).get("id");const p=PRODUCTS.find(item=>item.id===id)||PRODUCTS[0];document.title=`${p.name} — NEXORA`;holder.innerHTML=`<div class="detail-art"><span class="product-tag">${p.tag}</span>${p.image
  ? `<img class="detail-image"
          src="${p.image}"
          alt="${escapeHtml(p.imageAlt)}">`
  : `<span class="detail-emoji">${p.emoji}</span>`}</div><div class="detail-copy"><span class="product-category">${p.categoryLabel}</span><h1>${p.name}</h1><p class="detail-description">${p.details}</p><div class="detail-price">${money(p.price)}</div><div class="detail-actions"><button class="button button-primary" data-add="${p.id}">Add to cart <span>＋</span></button><a class="button" style="border:1px solid var(--line)" href="cart.html">View cart ↗</a></div><div class="detail-note"><strong style="color:var(--text)">Product information</strong><ul>${p.specs.map(s=>`<li>${s}</li>`).join("")}</ul><p>Prices and products are illustrative and for educational demonstration only.</p></div></div>`;renderProducts("related-products",PRODUCTS.filter(item=>item.id!==p.id).slice(0,4));}
function setupCart(){const holder=document.getElementById("cart-content");if(!holder)return;function render(){const cart=getCart();const items=Object.entries(cart).filter(([id,q])=>PRODUCTS.some(p=>p.id===id)&&q>0).map(([id,q])=>({product:PRODUCTS.find(p=>p.id===id),quantity:q}));if(!items.length){holder.innerHTML=`<div class="cart-empty"><div class="empty-symbol">⌑</div><h2>Your cart is waiting.</h2><p>Explore the catalog and add something you like.</p><a class="button button-primary" href="shop.html">Explore products ↗</a></div>`;return;}const subtotal=items.reduce((sum,item)=>sum+item.product.price*item.quantity,0);holder.innerHTML=`<div class="cart-items"><h2>Items in your cart</h2>${items.map(({product:p,quantity:q})=>`<div class="cart-item"><div class="cart-thumb">${p.emoji}</div><div><h3>${p.name}</h3><small>${p.categoryLabel}</small><div class="quantity-control"><button data-qty="${p.id}" data-change="-1" aria-label="Decrease quantity">−</button><span>${q}</span><button data-qty="${p.id}" data-change="1" aria-label="Increase quantity">+</button><button class="remove-button" data-remove="${p.id}">Remove</button></div></div><div class="cart-item-price">${money(p.price*q)}</div></div>`).join("")}</div><aside class="order-summary"><h2>Order summary</h2><div class="summary-row"><span>Subtotal</span><span>${money(subtotal)}</span></div><div class="summary-row"><span>Delivery</span><span>Calculated later</span></div><div class="summary-row summary-total"><span>Demo total</span><span>${money(subtotal)}</span></div><button id="checkout-button" class="button button-primary">Continue to checkout ↗</button><p class="summary-note">Demo only — no payment will be collected.</p></aside>`;document.getElementById("checkout-button").addEventListener("click",()=>{const client=window.supabaseClient;if(client){client.auth.getUser().then(({data:{user}})=>{if(user){toast("Demo checkout complete — no payment was taken.");}else{location.href="login.html?return=cart.html";}});}else{location.href="login.html?return=cart.html";}});}holder.addEventListener("click",e=>{const qty=e.target.closest("[data-qty]"),remove=e.target.closest("[data-remove]");if(qty){const cart=getCart(),id=qty.dataset.qty;cart[id]=(cart[id]||0)+Number(qty.dataset.change);if(cart[id]<=0)delete cart[id];saveCart(cart);render();}if(remove){const cart=getCart();delete cart[remove.dataset.remove];saveCart(cart);render();}});render();}
function setupCart(){
  const holder=document.getElementById("cart-content");
  if(!holder)return;
  let checkoutAttemptId=null;
  let checkoutAttemptSignature=null;
  function render(){
    const cart=getCart();
    const items=Object.entries(cart)
      .filter(([id,quantity])=>PRODUCTS.some(product=>product.id===id)&&Number.isInteger(quantity)&&quantity>0)
      .map(([id,quantity])=>({product:PRODUCTS.find(product=>product.id===id),quantity}));
    if(!items.length){
      holder.innerHTML=`<div class="cart-empty"><div class="empty-symbol">⌑</div><h2>Your cart is waiting.</h2><p>Explore the catalog and add something you like.</p><a class="button button-primary" href="shop.html">Explore products ↗</a></div>`;
      return;
    }
    const subtotal=items.reduce((sum,item)=>sum+item.product.price*item.quantity,0);
    const subtotalMillis=Math.round(subtotal*1000);
    const shippingMillis=subtotalMillis>=300000?0:8000;
    const totalMillis=subtotalMillis+shippingMillis;
    holder.innerHTML=`<div class="cart-items"><h2>Items in your cart</h2>${items.map(({product:p,quantity:q})=>`<div class="cart-item"><div class="cart-thumb">${p.image?`<img src="${p.image}" alt="${escapeHtml(p.imageAlt)}" loading="lazy">`:p.emoji}</div><div><h3>${p.name}</h3><small>${p.categoryLabel}</small><div class="quantity-control"><button data-qty="${p.id}" data-change="-1" aria-label="Decrease quantity">−</button><span>${q}</span><button data-qty="${p.id}" data-change="1" aria-label="Increase quantity">+</button><button class="remove-button" data-remove="${p.id}">Remove</button></div></div><div class="cart-item-price">${money(p.price*q)}</div></div>`).join("")}</div><aside class="order-summary"><h2>Order summary</h2><div class="summary-row"><span>Subtotal</span><span>${money(subtotal)}</span></div><div class="summary-row"><span>Delivery</span><span>${money(shippingMillis/1000)}</span></div><div class="summary-row summary-total"><span>Demo total</span><span>${money(totalMillis/1000)}</span></div><form id="checkout-form" class="checkout-form" novalidate><label>Full name<input name="full_name" type="text" autocomplete="name" required></label><label>Phone<input name="phone" type="tel" autocomplete="tel" required></label><label>Address<input name="address" type="text" autocomplete="street-address" required></label><label>City<input name="city" type="text" autocomplete="address-level2" required></label><label>Payment method<select name="payment_method" required><option value="simulated_card">Simulated card</option><option value="cash_on_delivery">Cash on delivery</option><option value="bank_transfer_demo">Demo bank transfer</option></select></label><button id="checkout-button" class="button button-primary" type="submit">Continue to checkout ↗</button><p id="checkout-feedback" class="form-feedback" aria-live="polite"></p></form><p class="summary-note">Demo only — no payment will be collected.</p></aside>`;
    const form=document.getElementById("checkout-form");
    form.addEventListener("submit",async event=>{
      event.preventDefault();
      const client=window.supabaseClient;
      if(!client){location.href="login.html?return=cart.html";return;}
      const button=document.getElementById("checkout-button");
      const feedback=document.getElementById("checkout-feedback");
      button.disabled=true;
      feedback.textContent="";
      try{
        const {data:authData,error:authError}=await client.auth.getUser();
        if(authError&&!isMissingAuthSession(authError))throw authError;
        const user=authData?.user;
        if(!user){location.href="login.html?return=cart.html";return;}
        if(!form.reportValidity())return;
        const formData=new FormData(form);
        const orderItems=items.map(({product,quantity})=>({product_id:product.id,quantity}));
        const deliveryAddress={
          full_name:String(formData.get("full_name")).trim(),
          phone:String(formData.get("phone")).trim(),
          address:String(formData.get("address")).trim(),
          city:String(formData.get("city")).trim()
        };
        const paymentMethod=String(formData.get("payment_method"));
        const expectedTotalMillis=Math.round(subtotal*1000)+shippingMillis;
        const signature=JSON.stringify({orderItems,deliveryAddress,paymentMethod,expectedTotalMillis});
        if(signature!==checkoutAttemptSignature){
          if(!window.crypto?.randomUUID)throw new Error("Secure order attempts are not supported by this browser.");
          checkoutAttemptId=window.crypto.randomUUID();
          checkoutAttemptSignature=signature;
        }
        const {data,error}=await client.rpc("create_demo_order",{
          p_attempt_id:checkoutAttemptId,
          p_items:orderItems,
          p_delivery_address:deliveryAddress,
          p_payment_method:paymentMethod,
          p_expected_total_millis:expectedTotalMillis
        });
        if(error)throw error;
        const order=Array.isArray(data)?data[0]:data;
        if(!order?.reference)throw new Error("The order was created, but its reference could not be read. Check your account before retrying.");
        saveCart({});
        checkoutAttemptId=null;
        checkoutAttemptSignature=null;
        holder.innerHTML=`<section class="order-confirmation"><p class="eyebrow">ORDER CONFIRMED</p><h2>Your demo order is ready.</h2><p>Order reference: <strong>${escapeHtml(order.reference)}</strong></p><p class="summary-note">Demo only — no payment was collected.</p><a class="button button-primary" href="compte.html">View your account ↗</a></section>`;
      }catch(error){
        const message=String(error?.message||"The order could not be created. Please try again.");
        feedback.textContent=/price|total/i.test(message)?"Prices may have changed. Please review your cart and try again.":message;
      }finally{
        if(button.isConnected)button.disabled=false;
      }
    });
  }
  holder.addEventListener("click",event=>{
    const qty=event.target.closest("[data-qty]"),remove=event.target.closest("[data-remove]");
    if(qty){const cart=getCart(),id=qty.dataset.qty;cart[id]=(cart[id]||0)+Number(qty.dataset.change);if(cart[id]<=0)delete cart[id];saveCart(cart);render();}
    if(remove){const cart=getCart();delete cart[remove.dataset.remove];saveCart(cart);render();}
  });
  render();
}
const CONTACT_DETAILS = {
  email:"Toumiamine70@gmail.com",
  phone:"99999999",
  whatsapp:"99999999",
  instagram:"*******",
  facebook:"********",
  tiktok:"********",
  github:"********",
  location:"********",
  availability:"********"
};
function setupContactDetails(){
  const list=document.getElementById("contact-list");
  const card=document.getElementById("contact-card");
  if(!list||!card)return;
  const clean=value=>{
    if(typeof value!=="string")return "";
    const text=value.trim();
    return text&&text.toUpperCase()!=="REMOVE_THIS_LINE"&&!/[\[\]{}<>]/.test(text)?text:"";
  };
  const entries=[];
  const addEntry=(label,icon,value,href,external=false)=>{
    if(!value)return;
    entries.push({label,icon,value,href,external});
  };
  const email=clean(CONTACT_DETAILS.email);
  if(email&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
    const [local,domain]=email.split("@");
    addEntry("Email","✉",email,`mailto:${encodeURIComponent(local)}@${encodeURIComponent(domain)}`);
  }else if(email)console.error("The contact email in CONTACT_DETAILS is invalid.");
  const phone=clean(CONTACT_DETAILS.phone);
  if(phone&&/^[+0-9().\-\s]+$/.test(phone))addEntry("Phone","☎",phone,`tel:${phone.replace(/\s/g,"")}`);
  else if(phone)console.error("The contact phone in CONTACT_DETAILS is invalid.");
  const whatsapp=clean(CONTACT_DETAILS.whatsapp);
  if(whatsapp&&/^\d+$/.test(whatsapp))addEntry("WhatsApp","◉",whatsapp,`https://wa.me/${whatsapp}`,true);
  else if(whatsapp)console.error("The WhatsApp number in CONTACT_DETAILS must contain digits only.");
  const socials=[
    ["instagram","Instagram","◎"],
    ["facebook","Facebook","f"],
    ["tiktok","TikTok","♪"],
    ["github","GitHub","⌘"]
  ];
  socials.forEach(([key,label,icon])=>{
    const value=clean(CONTACT_DETAILS[key]);
    if(!value)return;
    let url;
    try{url=new URL(value);}catch{console.error(`The ${label} URL in CONTACT_DETAILS is invalid.`);return;}
    if(url.protocol!=="https:"&&url.protocol!=="http:"){console.error(`The ${label} URL in CONTACT_DETAILS must use HTTP or HTTPS.`);return;}
    addEntry(label,icon,value,url.href,true);
  });
  const location=clean(CONTACT_DETAILS.location);
  if(location)addEntry("Location","⌖",location);
  const availability=clean(CONTACT_DETAILS.availability);
  if(availability)addEntry("Availability","◷",availability);
  list.replaceChildren(...entries.map(entry=>{
    const item=document.createElement("li");
    const icon=document.createElement("span");
    icon.className="contact-icon";
    icon.setAttribute("aria-hidden","true");
    icon.textContent=entry.icon;
    const text=`${entry.label}: ${entry.value}`;
    if(entry.href){
      const link=document.createElement("a");
      link.href=entry.href;
      link.textContent=text;
      if(entry.external){
        link.target="_blank";
        link.rel="noopener noreferrer";
      }
      item.append(icon,link);
    }else{
      const detail=document.createElement("span");
      detail.className="contact-detail";
      detail.textContent=text;
      item.append(icon,detail);
    }
    return item;
  }));
  card.hidden=entries.length===0;
}
function setupContact(){setupContactDetails();const form=document.getElementById("contact-form");if(!form)return;form.addEventListener("submit",e=>{e.preventDefault();document.getElementById("contact-feedback").textContent="Thanks! Your demo message has been validated.";form.reset();});}
document.addEventListener("click",e=>{const button=e.target.closest("[data-add]");if(button)addToCart(button.dataset.add);});
const menuToggle=document.querySelector(".menu-toggle");if(menuToggle){menuToggle.addEventListener("click",()=>{const nav=document.querySelector(".nav");const open=nav.classList.toggle("open");menuToggle.setAttribute("aria-expanded",String(open));});}

function safeReturn(){ const value=new URLSearchParams(location.search).get("return"); return value && /^[a-zA-Z0-9_.-]+\.html$/.test(value) ? value : "compte.html"; }
function siteBase(){ const u=new URL(location.href); const path=u.pathname.replace(/[^/]*$/, ""); return u.origin + path; }
function isMissingAuthSession(error){return error?.name==="AuthSessionMissingError"||error?.message==="Auth session missing!";}
function setupLogin(){
  const form=document.getElementById("login-form");
  if(!form)return;
  const client=window.supabaseClient;
  const feedback=document.getElementById("login-feedback");
  const signup=document.getElementById("signup-button");
  const logout=document.getElementById("logout-button");
  const params=new URLSearchParams(location.search);
  if(params.has("return")&&signup)signup.href="signup.html?return="+encodeURIComponent(params.get("return"));
  if(!client)feedback.textContent="Login is unavailable because Supabase is not configured.";
  async function restore(){
    if(!client)return;
    try{
      const {data,error}=await client.auth.getUser();
      if(error&&!isMissingAuthSession(error))throw error;
      const user=data?.user;
      if(user){form.classList.add("hidden");logout.classList.remove("hidden");feedback.textContent="Signed in as "+(user.email||"user")+".";
      }
    }catch(error){feedback.textContent="Unable to check your sign-in status: "+(error.message||"Please try again.");}
  }
  restore();
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    if(!client){feedback.textContent="Login is unavailable because Supabase is not configured.";return;}
    const submit=document.getElementById("login-submit");
    const email=document.getElementById("login-email").value.trim();
    const password=document.getElementById("login-password").value;
    submit.disabled=true;
    try{
      const {data,error}=await client.auth.signInWithPassword({email,password});
      if(error)throw error;
      if(!data.user){feedback.textContent="Login could not be confirmed. Please try again.";return;}
      if(!data.user.email_confirmed_at){feedback.textContent="Please confirm your email address before continuing.";return;}
      location.href=safeReturn();
    }catch(error){feedback.textContent=error.message||"Login failed. Please try again.";
    }finally{submit.disabled=false;}
  });
  if(logout)logout.addEventListener("click",async()=>{
    if(client)await client.auth.signOut();
    location.href="login.html";
  });
}
function setupSignup(){
  const form=document.getElementById("signup-form");
  if(!form)return;
  const client=window.supabaseClient;
  const feedback=document.getElementById("signup-feedback");
  if(!client)feedback.textContent="Sign-up is unavailable because Supabase is not configured.";
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    if(!client){feedback.textContent="Sign-up is unavailable because Supabase is not configured.";return;}
    const first=document.getElementById("signup-first-name").value.trim();
    const last=document.getElementById("signup-last-name").value.trim();
    const email=document.getElementById("signup-email").value.trim();
    const password=document.getElementById("signup-password").value;
    const confirm=document.getElementById("signup-password-confirm").value;
    if(password!==confirm){feedback.textContent="The passwords do not match.";return;}
    const submit=document.getElementById("signup-submit");
    submit.disabled=true;
    try{
      const {error}=await client.auth.signUp({email,password,options:{emailRedirectTo:siteBase()+"verification.html?return="+encodeURIComponent(safeReturn()),data:{first_name:first,last_name:last,full_name:first+" "+last}}});
      if(error)throw error;
      location.href="verification.html?sent=1&return="+encodeURIComponent(safeReturn());
    }catch(error){feedback.textContent=error.message||"Sign-up failed. Please try again.";
    }finally{submit.disabled=false;}
  });
}
async function setupVerification(){
  const holder=document.getElementById("verification-feedback");
  if(!holder)return;
  const client=window.supabaseClient;
  if(!client){holder.textContent="Email verification is unavailable because Supabase is not configured.";return;}
  let user=null;
  try{
    const {data,error}=await client.auth.getUser();
    if(error&&!isMissingAuthSession(error))throw error;
    user=data?.user||null;
  }catch(error){holder.textContent="Unable to verify this link: "+(error.message||"Please try again.");return;}
  const sent=new URLSearchParams(location.search).has("sent");
  if(user){holder.textContent="Your email is confirmed and your session is active.";document.getElementById("verification-account").classList.remove("hidden");}
  else if(sent){holder.textContent="Your sign-up request was sent to Supabase. If a confirmation email is sent, follow its link. This page cannot confirm when it arrives.";document.getElementById("verification-login").classList.remove("hidden");}
  else{holder.textContent="Supabase is checking your confirmation link. You can open the login page, then check your account.";document.getElementById("verification-login").classList.remove("hidden");}
}
async function setupAccount(){
  const holder=document.getElementById("account-loading");
  if(!holder)return;
  const client=window.supabaseClient;
  if(!client){holder.textContent="Supabase is unavailable.";return;}
  let user;
  try{
    const {data,error}=await client.auth.getUser();
    if(error&&!isMissingAuthSession(error))throw error;
    user=data?.user;
  }catch(error){holder.textContent="Unable to load your account: "+(error.message||"Please try again.");return;}
  if(!user){location.href="login.html?return=compte.html";return;}
  const meta=user.user_metadata||{};
  const name=[meta.first_name,meta.last_name].filter(Boolean).join(" ")||meta.full_name||"NEXORA user";
  document.getElementById("account-name").textContent=name;
  document.getElementById("account-email").textContent=user.email||"";
  holder.classList.add("hidden");
  document.getElementById("account-content").classList.remove("hidden");
  const {data:orders,error}=await client.from("orders").select("*").eq("owner_id",user.id).order("created_at",{ascending:false}).limit(100);
  const target=document.getElementById("account-orders");
  if(error){target.textContent="Unable to load orders: "+error.message;return;}
  if(!orders?.length){target.textContent="No orders have been recorded.";return;}
  target.innerHTML=orders.map(order=>'<article class="account-order"><strong>'+escapeHtml(order.reference||"Order")+'</strong><div>'+escapeHtml(order.status||"pending")+' · '+new Date(order.created_at).toLocaleDateString("en-TN")+'</div></article>').join("");
  document.getElementById("account-logout").addEventListener("click",async()=>{
    const {error:logoutError}=await client.auth.signOut();
    if(logoutError){target.textContent="Unable to sign out: "+logoutError.message;return;}
    location.href="login.html";
  });
}
function escapeHtml(value){ const nodes={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}; return String(value).replace(/[&<>"']/g,c=>nodes[c]); }
function setupProductBreadcrumb(){
  const id=new URLSearchParams(location.search).get("id");
  const product=PRODUCTS.find(item=>item.id===id);
  const category=product&&CATEGORIES[product.category];
  const link=document.getElementById("product-breadcrumb-category");
  if(link&&product&&category){link.href=category.url;link.textContent=category.label;}
}
async function updateLoginLinks(){
  const client=window.supabaseClient;
  let user=null;
  if(client){const result=await client.auth.getUser();if(result.error&&!isMissingAuthSession(result.error))console.error("Unable to update login links:",result.error.message);user=result.data?.user;}
  document.querySelectorAll(".login-link").forEach(link=>{
    if(!link.classList.contains("active")||link.getAttribute("href")==="login.html"){
      link.textContent=user?"My account":"Login";
      link.href=user?"compte.html":"login.html";
    }
  });
}
updateCartCount();renderProducts("featured-products",PRODUCTS.slice(0,4));setupShop();setupCategoryPage();setupProduct();setupProductBreadcrumb();setupCart();setupContact();setupLogin();setupSignup();setupVerification();setupAccount();updateLoginLinks();
