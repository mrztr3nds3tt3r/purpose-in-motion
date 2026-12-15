(() => {
 const $ = id => document.getElementById(id);
 const toast = message => { const el=$("crownToast"); if(!el)return; el.textContent=message; el.classList.add("show"); clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove("show"),2300); };
 const base={silk:125,braids:220,micro:450,lace:250};
 const names={silk:"Silk Press & Steam",braids:"Knotless & Boho Braids",micro:"Microlinks",lace:"HD Lace Install"};
 const times={silk:"2–2.5 hours",braids:"4–6 hours",micro:"3–5 hours",lace:"2–3 hours"};
 let service="silk";
 const money=n=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(n);
 const checked=id=>!!$(id)?.checked;
 function estimate(){
  const length=Number($("crownLength")?.value||0);
  const extras=["addonBoho","addonSteam","addonTakedown","addonTrim"].filter(checked).reduce((sum,id)=>sum+Number($(id).value),0);
  const total=base[service]+length+extras;
  $("crownPrice").textContent=money(total);
  $("crownTime").textContent="Estimated chair time: "+times[service];
  return {length,extras,total};
 }
 document.querySelectorAll("[data-service]").forEach(button=>button.addEventListener("click",()=>{
  document.querySelectorAll("[data-service]").forEach(item=>item.classList.toggle("active",item===button));
  service=button.dataset.service;
  document.querySelectorAll(".crown-estimate-note").forEach(el=>el.textContent="Illustrative demo pricing · final quote confirmed at consultation.");
  estimate();
 }));
 ["crownLength","addonBoho","addonSteam","addonTakedown","addonTrim"].forEach(id=>$(id)?.addEventListener("change",estimate));
 estimate();
 $("buildSnapshot")?.addEventListener("click",()=>{
  const e=estimate(),lengthLabel=$("crownLength").selectedOptions[0].textContent;
  const addOns=[["addonBoho","Human boho curls"],["addonSteam","Deep steam treatment"],["addonTakedown","Takedown service"],["addonTrim","Trim / shape"]].filter(([id])=>checked(id)).map(([,label])=>label);
  const prefs=[checked("quietMode")?"Quiet appointment":null,checked("rnbMode")?"90s / 2000s R&B":null,checked("matchaMode")?"Matcha or still water":null,document.querySelector('input[name="consent"]:checked')?.value].filter(Boolean);
  $("snapshotDetails").textContent=names[service]+" · "+lengthLabel+" · "+(addOns.length?addOns.join(", "):"No add-ons")+" · Estimated "+money(e.total)+" · "+times[service]+". Preferences: "+(prefs.length?prefs.join("; "):"No preferences selected")+".";
  $("crownSnapshot").hidden=false;
  $("crownSnapshot").scrollIntoView({behavior:"smooth",block:"center"});
 });
 $("copySnapshot")?.addEventListener("click",async()=>{
  const text=$("snapshotDetails").textContent;
  try{await navigator.clipboard.writeText(text);toast("Appointment snapshot copied.");}
  catch{toast("Copy isn't available in this browser.");}
 });
 document.querySelectorAll("[data-copy]").forEach(button=>button.addEventListener("click",async()=>{
  try{await navigator.clipboard.writeText(button.dataset.copy);toast("Copied to clipboard.");}
  catch{toast("Copy isn't available in this browser.");}
 }));
 function progress(selector,barId,textId){
  const items=[...document.querySelectorAll(selector)],done=items.filter(item=>item.checked).length;
  $(barId).style.width=(done/items.length*100)+"%";
  $(textId).textContent=done+" of "+items.length+(items.length===4?" preparation steps":" care steps")+" complete";
 }
 document.querySelectorAll("[data-prep]").forEach(input=>input.addEventListener("change",()=>progress("[data-prep]","prepProgress","prepProgressText")));
 document.querySelectorAll("[data-care]").forEach(input=>input.addEventListener("change",()=>progress("[data-care]","careProgress","careProgressText")));
 document.querySelectorAll("[data-supply]").forEach(button=>button.addEventListener("click",()=>{
  document.querySelectorAll("[data-supply]").forEach(item=>item.classList.toggle("active",item===button));
  $("supplyCopy").textContent=button.dataset.supply==="included"?"Sample: professional tools, styling products, and finishing products are provided by the studio.":"Sample: hair extensions, custom lace units, and any specifically requested specialty hair are supplied by the client after stylist approval.";
 }));
})();