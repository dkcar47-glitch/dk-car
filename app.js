var S={cars:[]};
var $=function(i){return document.getElementById(i)};
function h(t,o,k){var e=document.createElement(t);Object.assign(e,o||{});(k||[]).forEach(function(x){e.appendChild(x)});return e}
function money(n){return Number(n).toLocaleString("vi-VN")+"đ"}
function okImg(u){return typeof u==="string"&&/^images\/[\w\-.\/]+$/.test(u)&&u.indexOf("..")<0}
var fleet=$("fleet"),sel=$("carSel");
function render(){
  fleet.textContent="";sel.textContent="";
  S.cars.forEach(function(c,i){
    var ph=h("div",{className:"ph"});
    if(okImg(c.img))ph.appendChild(h("img",{src:c.img,alt:c.n}));else ph.textContent="Ảnh "+c.n;
    var sp=h("div",{className:"spec"},c.s.map(function(x){return h("span",{textContent:x})}));
    var body=h("div",{className:"body"},[h("h3",{textContent:c.n}),h("div",{className:"tag",textContent:c.t}),h("div",{className:"price",textContent:money(c.p)+" / ngày"}),h("p",{textContent:c.d}),sp,h("button",{className:"pick",type:"button",textContent:"Thuê xe này",onclick:function(){sel.value=c.n;$("dat-xe").scrollIntoView();document.querySelector("[name=name]").focus({preventScroll:true})}})]);
    fleet.appendChild(h("article",{className:"car"},[ph,body]));
    sel.appendChild(h("option",{value:c.n,textContent:c.n}));
  });
}
fetch("data/cars.json",{cache:"no-cache"}).then(function(r){return r.json()}).then(function(d){S=d;render()}).catch(function(){fleet.textContent="Không tải được danh sách xe. Vui lòng gọi 0962788869."});
/* Gọi điện: chọn 1 trong 2 số */
var phb=$("phb"),pop=$("pop");
phb.onclick=function(e){e.stopPropagation();pop.hidden=!pop.hidden;phb.setAttribute("aria-expanded",String(!pop.hidden))};
document.addEventListener("click",function(){pop.hidden=true;phb.setAttribute("aria-expanded","false")});
/* Form đặt xe */
var f=$("f"),err=$("err"),done=$("done");
var today=new Date().toISOString().slice(0,10);f.from.min=today;f.to.min=today;
function fmt(d){var p=d.split("-");return p[2]+"/"+p[1]+"/"+p[0]}
f.addEventListener("submit",function(e){
  e.preventDefault();
  var v=function(k){return f[k].value.trim().slice(0,300)};
  var phone=v("phone").replace(/[\s.\-]/g,""),m="";
  if(!v("name")||!phone||!v("addr")||!v("from")||!v("to"))m="Vui lòng điền đủ họ tên, số điện thoại, địa chỉ và ngày thuê.";
  else if(!/^(0|\+84)\d{9,10}$/.test(phone))m="Số điện thoại chưa đúng, ví dụ 0912345678.";
  else if(v("to")<v("from"))m="Ngày trả xe phải sau ngày nhận xe.";
  err.textContent=m;err.style.display=m?"block":"none";
  if(m)return;
  var car=S.cars.filter(function(c){return c.n===v("car")})[0];
  var text="ĐẶT XE DK CAR\nHọ tên: "+v("name")+"\nSĐT: "+phone+"\nĐịa chỉ: "+v("addr")+"\nXe thuê: "+v("car")+(car?" ("+money(car.p)+"/ngày)":"")+"\nNhận xe: "+fmt(v("from"))+"\nTrả xe: "+fmt(v("to"))+(v("note")?"\nGhi chú: "+v("note"):"");
  $("msg").textContent=text;
  try{navigator.clipboard.writeText(text)}catch(x){}
  var ms=$("mailst");ms.textContent="Đang gửi yêu cầu đến DK CAR...";
  fetch("/api/book",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:v("name"),phone:phone,addr:v("addr"),car:v("car"),from:v("from"),to:v("to"),note:v("note"),website:f.website.value})})
    .then(function(r){ms.textContent=r.ok?"DK CAR đã nhận được yêu cầu của bạn và sẽ liên hệ sớm.":"Chưa gửi được yêu cầu. Vui lòng nhắn qua trang Facebook hoặc gọi 0962788869."})
    .catch(function(){ms.textContent="Chưa gửi được yêu cầu. Vui lòng nhắn qua trang Facebook hoặc gọi 0962788869."});
  f.style.display="none";done.style.display="block";
  window.open("https://www.facebook.com/profile.php?id=61563888350752","_blank","noopener");
});
$("again").addEventListener("click",function(e){e.preventDefault();f.reset();done.style.display="none";f.style.display="block"});
