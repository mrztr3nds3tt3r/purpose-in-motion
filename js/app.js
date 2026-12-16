(() => {
 const $=id=>document.getElementById(id);
 const STORE={prayer:"pim-prayer-board-v1",journal:"pim-study-journal-v1",goals:"pim-purpose-goals-v1"};
 const read=(key,fallback)=>{try{const v=localStorage.getItem(key);return v?JSON.parse(v):fallback}catch{return fallback}};
 const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};
 const toast=message=>{const el=$("toast");if(!el)return;el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2500)};
 const today=new Date(), dateString=d=>{const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,"0"),day=String(d.getDate()).padStart(2,"0");return y+"-"+m+"-"+day};
 const menu=$("menuToggle"),nav=$("mainNav");
 menu?.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));menu.textContent=open?"×":"☰"});
 nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu?.setAttribute("aria-expanded","false");if(menu)menu.textContent="☰"}));
 // Next Tuesday or Thursday at 7 PM in America/New_York. Resolve the timezone offset for DST-safe targeting.
 const partsAt=(date,tz)=>Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:tz,weekday:"short",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(date).filter(p=>p.type!=="literal").map(p=>[p.type,p.value]));
 const zonedDate=(y,m,d,h,mi)=>{let guess=new Date(Date.UTC(y,m-1,d,h,mi));for(let i=0;i<3;i++){const p=partsAt(guess,"America/New_York");const represented=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute);guess=new Date(guess.getTime()+(Date.UTC(y,m-1,d,h,mi)-represented));}return guess};
 function nextStudy(){const now=new Date(),p=partsAt(now,"America/New_York"),weekdays={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6},todayNum=weekdays[p.weekday];for(let add=0;add<8;add++){const day=(todayNum+add)%7;if(day!==2&&day!==4)continue;const local=new Date(Date.UTC(+p.year,+p.month-1,+p.day+add));const target=zonedDate(local.getUTCFullYear(),local.getUTCMonth()+1,local.getUTCDate(),19,0);if(target>now)return target;}return new Date(now.getTime()+86400000)}
 const target=nextStudy();
 function tick(){const left=Math.max(0,target-Date.now()),days=Math.floor(left/86400000),hours=Math.floor(left%86400000/3600000),mins=Math.floor(left%3600000/60000),secs=Math.floor(left%60000/1000);[["countDays",days],["countHours",hours],["countMinutes",mins],["countSeconds",secs]].forEach(([id,n])=>{const el=$(id);if(el)el.textContent=String(n).padStart(2,"0")});const when=$("countdownWhen");if(when)when.textContent=target.toLocaleDateString("en-US",{timeZone:"America/New_York",weekday:"long",month:"long",day:"numeric"})+" · 7:00 PM ET";const label=$("countdownLabel");if(label)label.textContent="NEXT BIBLE STUDY · "+target.toLocaleDateString("en-US",{timeZone:"America/New_York",weekday:"long"}).toUpperCase()+" · 7 PM ET"}
 if($("countDays")){tick();setInterval(tick,1000)}


 // Each preview tile is a full-surface link. Inner controls remain independently interactive.
 document.querySelectorAll("[data-card-link]").forEach(card=>{
  const go=()=>{window.location.href=card.dataset.cardLink};
  card.addEventListener("click",event=>{if(event.target.closest("a,button,input,label,select,textarea"))return;go()});
  card.addEventListener("keydown",event=>{if(event.target!==card)return;if(event.key==="Enter"||event.key===" "){event.preventDefault();go()}});
 });
 $("faithResetButton")?.addEventListener("click",()=>{const note=$("faithResetText");if(note)note.textContent="Breathe in. Release what you can't carry. Take the next step with peace.";const button=$("faithResetButton");if(button)button.textContent="A moment for you ✓"});
 $("unlockPromptButton")?.addEventListener("click",()=>{const prompt=$("unlockPrompt");if(prompt)prompt.textContent="What is one thing you can do this week that aligns with the person you're becoming?";const button=$("unlockPromptButton");if(button)button.textContent="Reflect on this ↗"});
 document.querySelectorAll("[data-market]").forEach(button=>button.addEventListener("click",()=>{document.querySelectorAll("[data-market]").forEach(b=>b.classList.toggle("active",b===button));const note=$("marketCategoryNote");if(note)note.textContent=button.dataset.market+" — discover and support the gifts within the sisterhood."}));

 // Interactive feature previews on the homepage
 document.querySelectorAll(".word-options button").forEach(button=>button.addEventListener("click",()=>{document.querySelectorAll(".word-options button").forEach(b=>b.classList.remove("selected"));button.classList.add("selected");const word=$("homeWord");if(word)word.textContent=button.dataset.word}));
 const reveal=$("revealReflection");reveal?.addEventListener("click",()=>{const note=$("reflectionText"),open=note.hidden;note.hidden=!open;reveal.innerHTML=open?'Close reflection <span>−</span>':'Reveal a reflection <span>＋</span>'});
 const step=$("homeStepCheck");step?.addEventListener("change",()=>{const progress=$("stepProgress"),label=$("stepCheckLabel");if(progress)progress.style.width=step.checked?"100%":"0%";if(label)label.textContent=step.checked?"One step at a time. Well done.":"I took one step today"});


 // Verified ministry links: copy the displayed official handle.
 document.querySelectorAll("[data-copy-text]").forEach(button=>button.addEventListener("click",async e=>{e.preventDefault();e.stopPropagation();const value=button.dataset.copyText;try{await navigator.clipboard.writeText(value);toast("Copied "+value)}catch{toast("Copy isn't available in this browser.")}}));
 // Personal praise reports and prayer notes stay in this browser on this device.
 if($("praiseForm")){
  const praiseKey="pim-personal-praise-notes-v1";
  let notes=read(praiseKey,[]);if(!Array.isArray(notes))notes=[];
  const list=$("praiseNotesList"),count=$("praiseCount"),status=$("praiseSaveStatus");
  const persist=()=>{const ok=write(praiseKey,notes);if(status)status.textContent=ok?"Saved on this device only.":"Unable to save in this browser.";return ok};
  const renderPraise=()=>{
   list.replaceChildren();
   if(count)count.textContent=notes.length+" "+(notes.length===1?"note":"notes");
   if(!notes.length){const empty=document.createElement("p");empty.className="praise-empty";empty.textContent="Your personal prayer requests and praise reports will appear here.";list.append(empty);return}
   notes.forEach(note=>{
    const article=document.createElement("article");article.className="praise-note-item"+(note.answered?" is-answered":"");
    const top=document.createElement("div");top.className="praise-note-top";
    const type=document.createElement("strong");type.textContent=note.type;
    const date=document.createElement("small");date.textContent=note.date;
    top.append(type,date);
    const body=document.createElement("p");body.textContent=note.text;
    const actions=document.createElement("div");actions.className="praise-note-actions";
    if(note.type==="Prayer Request"){
     const answered=document.createElement("button");answered.type="button";answered.textContent=note.answered?"Marked answered ✓":"Mark answered";answered.addEventListener("click",()=>{note.answered=!note.answered;persist();renderPraise();toast(note.answered?"Marked as answered.":"Moved back to prayer list.")});actions.append(answered);
    }else{const celebrated=document.createElement("span");celebrated.textContent="A moment worth celebrating";actions.append(celebrated)}
    const remove=document.createElement("button");remove.type="button";remove.textContent="Remove";remove.addEventListener("click",()=>{notes=notes.filter(item=>item.id!==note.id);persist();renderPraise()});actions.append(remove);
    article.append(top,body,actions);list.append(article);
   });
  };
  $("praiseForm").addEventListener("submit",e=>{
   e.preventDefault();const textValue=$("praiseText").value.trim();if(!textValue)return;
   notes.unshift({id:Date.now().toString()+"-"+Math.random().toString(36).slice(2,7),type:$("praiseType").value,text:textValue,date:new Date().toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"}),answered:false});
   if(persist()){$("praiseText").value="";renderPraise();toast("Your personal note is saved.")}else{notes.shift()}
  });
  renderPraise();
 }

 // Prayer board
 const prayerIds=["monthWord","scriptureOne","scriptureTwo","monthSong","monthGoals","monthPrayer"];
 if($("prayerForm")){
  let data=read(STORE.prayer,{answers:[]});data={...Object.fromEntries(prayerIds.map(id=>[id,""])),...data,answers:Array.isArray(data.answers)?data.answers:[]};
  const heading=$("monthHeading");if(heading)heading.textContent="My Prayer Board · "+today.toLocaleDateString(undefined,{month:"long",year:"numeric"});
  const save=show=>{prayerIds.forEach(id=>data[id]=$(id).value);const ok=write(STORE.prayer,data);const status=$("prayerSaveStatus");if(status)status.textContent=ok?"Saved on this device.":"Unable to save. Check browser storage.";if(show)toast(ok?"Your prayer board is saved.":"Your browser could not save this board.")};
  prayerIds.forEach(id=>{const el=$(id);el.value=data[id]||"";el.addEventListener("input",()=>save(false))});
  const render=()=>{const list=$("answerList");list.innerHTML="";data.answers.forEach((item,i)=>{const li=document.createElement("li"),check=document.createElement("input"),txt=document.createElement("span"),del=document.createElement("button");check.type="checkbox";check.checked=!!item.done;check.setAttribute("aria-label","Mark prayer as answered");check.addEventListener("change",()=>{data.answers[i].done=check.checked;save(false);render()});txt.textContent=item.text;if(item.done)txt.className="done";del.type="button";del.textContent="×";del.setAttribute("aria-label","Remove prayer note");del.style.cssText="margin-left:auto;border:0;background:none;color:#9b8d95;cursor:pointer;font-size:17px";del.addEventListener("click",()=>{data.answers.splice(i,1);save(false);render()});li.append(check,txt,del);list.append(li)})};
  $("addAnswer").addEventListener("click",()=>{const input=$("answerInput"),value=input.value.trim();if(!value)return;data.answers.push({text:value,done:false});input.value="";save(false);render();toast("Added to your gratitude list.")});
  $("answerInput").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();$("addAnswer").click()}});
  $("prayerForm").addEventListener("submit",e=>{e.preventDefault();save(true)});render();
 }
 // Study journal
 if($("journalForm")){
  $("studyDate").value=dateString(today);$("todayDate").textContent=today.toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"});
  let entries=read(STORE.journal,[]);
  const render=()=>{const holder=$("savedEntries");holder.innerHTML="";if(!entries.length){holder.innerHTML='<div class="empty-state">Your saved study notes will appear here.</div>';return}entries.slice().sort((a,b)=>b.date.localeCompare(a.date)).forEach(entry=>{const article=document.createElement("article"),title=document.createElement("strong"),meta=document.createElement("small"),body=document.createElement("p"),remove=document.createElement("button");article.className="entry-item";title.textContent=entry.topic||"Bible study reflection";meta.textContent=[entry.date,entry.scripture].filter(Boolean).join(" · ");body.textContent=entry.takeaway||entry.action||"Reflection saved.";remove.type="button";remove.textContent="Remove";remove.style.cssText="margin-top:8px;border:0;background:none;color:#8b6276;padding:0;font:600 9px 'DM Sans';cursor:pointer";remove.addEventListener("click",()=>{entries=entries.filter(x=>x.id!==entry.id);write(STORE.journal,entries);render();toast("Journal entry removed.")});article.append(title,meta,body,remove);holder.append(article)})};
  $("journalForm").addEventListener("submit",e=>{e.preventDefault();const entry={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),date:$("studyDate").value,topic:$("studyTopic").value.trim(),scripture:$("studyScripture").value.trim(),takeaway:$("studyTakeaway").value.trim(),action:$("studyAction").value.trim()};if(!entry.topic&&!entry.scripture&&!entry.takeaway&&!entry.action){toast("Add a note before saving.");return}entries.push(entry);if(write(STORE.journal,entries)){render();["studyTopic","studyScripture","studyTakeaway","studyAction"].forEach(id=>$(id).value="");toast("Your study reflection is saved.")}else{entries.pop();toast("Unable to save this entry.")}});render();
 }
 // Weekly action list
 if($("goalForm")){
  let goals=read(STORE.goals,[]);
  const render=()=>{const list=$("goalList");list.innerHTML="";goals.forEach((goal,i)=>{const li=document.createElement("li"),check=document.createElement("input"),label=document.createElement("span"),remove=document.createElement("button");check.type="checkbox";check.checked=!!goal.done;check.setAttribute("aria-label","Mark action complete");check.addEventListener("change",()=>{goals[i].done=check.checked;write(STORE.goals,goals);render()});label.textContent=goal.text;if(goal.done)label.className="done";remove.type="button";remove.textContent="Remove";remove.addEventListener("click",()=>{goals.splice(i,1);write(STORE.goals,goals);render()});li.append(check,label,remove);list.append(li)})};
  $("goalForm").addEventListener("submit",e=>{e.preventDefault();const input=$("goalInput"),value=input.value.trim();if(!value)return;goals.push({text:value,done:false});input.value="";if(write(STORE.goals,goals)){render();toast("Your next step has been added.")}else{goals.pop();toast("Unable to save this action.")}});render();
 }

 // First-arrival pathway welcome. Remember only for this tab session.
 const pathway=$("pathwayIntro");
 if(pathway){
  let seen=false;
  try{seen=sessionStorage.getItem("pim-pathway-welcomed-v1")==="yes"}catch{}
  if(seen){pathway.remove()}
  else{
   try{sessionStorage.setItem("pim-pathway-welcomed-v1","yes")}catch{}
   const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
   window.setTimeout(()=>{pathway.classList.add("is-leaving");window.setTimeout(()=>pathway.remove(),950)},reduced?900:5100);
  }
 }


 // On the homepage, give local page links a brief "next step" transition.
 if(document.querySelector(".image-experiences") && document.getElementById("home")){
  let navigating=false;
  document.addEventListener("click",event=>{
   if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   const link=event.target.closest("a[href]");
   if(!link||link.target==="_blank"||link.hasAttribute("download"))return;
   let destination;
   try{destination=new URL(link.href,window.location.href)}catch{return}
   if(destination.origin!==window.location.origin||destination.pathname===window.location.pathname||!destination.pathname.endsWith(".html"))return;
   if(navigating)return;
   event.preventDefault();
   navigating=true;
   let overlay=document.getElementById("nextStepTransition");
   if(!overlay){
    overlay=document.createElement("div");
    overlay.className="next-step-transition";
    overlay.id="nextStepTransition";
    overlay.setAttribute("aria-hidden","true");
    overlay.innerHTML='<div class="next-step-inner"><div class="next-step-trail" aria-hidden="true"><span class="next-step-mark"><svg viewBox="0 0 32 48" aria-hidden="true"><path d="M16 15 C10 15 7 22 8 31 C9 40 12 46 16 46 C20 46 23 40 24 31 C25 22 22 15 16 15Z"/><path d="M8 13 C5 11 5 7 7 5 C9 3 12 5 12 9 C12 12 10 14 8 13Z"/><path d="M14 10 C12 7 13 3 16 2 C19 2 20 6 19 9 C18 12 15 12 14 10Z"/><path d="M21 12 C20 9 22 6 25 7 C28 8 28 12 26 14 C24 16 22 15 21 12Z"/><path d="M26 17 C26 14 29 13 31 15 C33 17 31 20 29 21 C27 21 26 19 26 17Z"/></svg></span><span class="next-step-mark"><svg viewBox="0 0 32 48" aria-hidden="true"><path d="M16 15 C10 15 7 22 8 31 C9 40 12 46 16 46 C20 46 23 40 24 31 C25 22 22 15 16 15Z"/><path d="M8 13 C5 11 5 7 7 5 C9 3 12 5 12 9 C12 12 10 14 8 13Z"/><path d="M14 10 C12 7 13 3 16 2 C19 2 20 6 19 9 C18 12 15 12 14 10Z"/><path d="M21 12 C20 9 22 6 25 7 C28 8 28 12 26 14 C24 16 22 15 21 12Z"/><path d="M26 17 C26 14 29 13 31 15 C33 17 31 20 29 21 C27 21 26 19 26 17Z"/></svg></span><span class="next-step-mark"><svg viewBox="0 0 32 48" aria-hidden="true"><path d="M16 15 C10 15 7 22 8 31 C9 40 12 46 16 46 C20 46 23 40 24 31 C25 22 22 15 16 15Z"/><path d="M8 13 C5 11 5 7 7 5 C9 3 12 5 12 9 C12 12 10 14 8 13Z"/><path d="M14 10 C12 7 13 3 16 2 C19 2 20 6 19 9 C18 12 15 12 14 10Z"/><path d="M21 12 C20 9 22 6 25 7 C28 8 28 12 26 14 C24 16 22 15 21 12Z"/><path d="M26 17 C26 14 29 13 31 15 C33 17 31 20 29 21 C27 21 26 19 26 17Z"/></svg></span></div><span class="next-step-caption">ONE STEP FORWARD</span></div>';
    document.body.append(overlay);
   }
   overlay.classList.add("is-active");
   const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
   window.setTimeout(()=>window.location.assign(destination.href),reduced?80:1050);
  },true);
 }

})();