(() => {
  const $ = (id) => document.getElementById(id);
  const STORAGE = { prayer: "pim-prayer-board-v1", journal: "pim-study-journal-v1", goals: "pim-purpose-goals-v1" };
  const safeRead = (key, fallback) => { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } };
  const safeWrite = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
  const toast = (message) => { const node = $("toast"); if (!node) return; node.textContent = message; node.classList.add("show"); window.clearTimeout(toast.timer); toast.timer = window.setTimeout(() => node.classList.remove("show"), 2600); };
  const today = new Date();
  const dateString = (date) => { const y = date.getFullYear(); const m = String(date.getMonth()+1).padStart(2,"0"); const d = String(date.getDate()).padStart(2,"0"); return `${y}-${m}-${d}`; };

  // Mobile navigation
  const menuToggle = $("menuToggle"), mainNav = $("mainNav");
  menuToggle?.addEventListener("click", () => { const open = mainNav.classList.toggle("open"); menuToggle.setAttribute("aria-expanded", String(open)); menuToggle.textContent = open ? "×" : "☰"; });
  mainNav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => { mainNav.classList.remove("open"); menuToggle?.setAttribute("aria-expanded","false"); if(menuToggle) menuToggle.textContent = "☰"; }));

  // Prayer board
  const prayerFields = ["monthWord","scriptureOne","scriptureTwo","monthSong","monthGoals","monthPrayer"];
  const prayerDefaults = Object.fromEntries(prayerFields.map(id => [id,""]));
  let prayerData = safeRead(STORAGE.prayer, { ...prayerDefaults, answers: [] });
  prayerData = { ...prayerDefaults, ...prayerData, answers: Array.isArray(prayerData.answers) ? prayerData.answers : [] };
  $("monthHeading").textContent = `My Prayer Board · ${today.toLocaleDateString(undefined,{month:"long",year:"numeric"})}`;
  prayerFields.forEach(id => { $(id).value = prayerData[id] || ""; $(id).addEventListener("input", () => savePrayer(false)); });
  function renderAnswers() {
    const list = $("answerList"); list.innerHTML = "";
    prayerData.answers.forEach((item,index) => {
      const li = document.createElement("li");
      const check = document.createElement("input"); check.type = "checkbox"; check.checked = !!item.done; check.setAttribute("aria-label","Mark prayer as answered");
      check.addEventListener("change", () => { prayerData.answers[index].done = check.checked; savePrayer(false); renderAnswers(); });
      const text = document.createElement("span"); text.textContent = item.text; if(item.done) text.className = "done";
      const remove = document.createElement("button"); remove.type="button"; remove.textContent="×"; remove.setAttribute("aria-label","Remove prayer note"); remove.style.cssText="margin-left:auto;border:0;background:none;color:#9b8d95;cursor:pointer;font-size:17px"; remove.addEventListener("click",()=>{prayerData.answers.splice(index,1);savePrayer(false);renderAnswers();});
      li.append(check,text,remove); list.append(li);
    });
  }
  function savePrayer(showMessage) {
    prayerFields.forEach(id => prayerData[id] = $(id).value);
    const ok = safeWrite(STORAGE.prayer, prayerData);
    $("prayerSaveStatus").textContent = ok ? "Saved on this device." : "Unable to save. Check your browser storage settings.";
    if(showMessage) toast(ok ? "Your prayer board is saved." : "Your browser could not save this board.");
  }
  $("addAnswer").addEventListener("click", () => {
    const input = $("answerInput"), value = input.value.trim(); if(!value) return;
    prayerData.answers.push({text:value,done:false}); input.value=""; savePrayer(false); renderAnswers(); toast("Added to your gratitude list.");
  });
  $("answerInput").addEventListener("keydown", e => { if(e.key==="Enter"){e.preventDefault();$("addAnswer").click();} });
  $("prayerForm").addEventListener("submit", e => { e.preventDefault(); savePrayer(true); });
  renderAnswers();

  // Study journal
  $("studyDate").value = dateString(today);
  $("todayDate").textContent = today.toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"});
  let journal = safeRead(STORAGE.journal, []);
  function renderJournal() {
    const holder = $("savedEntries"); holder.innerHTML = "";
    if(!journal.length){ holder.innerHTML = '<div class="empty-state">Your saved study notes will appear here.</div>'; return; }
    [...journal].sort((a,b)=>b.date.localeCompare(a.date)).forEach(entry => {
      const article = document.createElement("article"); article.className="entry-item";
      const title = document.createElement("strong"); title.textContent = entry.topic || "Bible study reflection";
      const meta = document.createElement("small"); meta.textContent = [entry.date,entry.scripture].filter(Boolean).join(" · ");
      const body = document.createElement("p"); body.textContent = entry.takeaway || entry.action || "Reflection saved.";
      const remove = document.createElement("button"); remove.type="button"; remove.textContent="Remove"; remove.style.cssText="margin-top:8px;border:0;background:none;color:#8b6276;padding:0;font:600 9px 'DM Sans';cursor:pointer";
      remove.addEventListener("click",()=>{journal=journal.filter(item=>item.id!==entry.id);safeWrite(STORAGE.journal,journal);renderJournal();toast("Journal entry removed.");});
      article.append(title,meta,body,remove); holder.append(article);
    });
  }
  $("journalForm").addEventListener("submit", e => {
    e.preventDefault();
    const entry = {id: (window.crypto?.randomUUID?.() || String(Date.now())),date:$("studyDate").value,topic:$("studyTopic").value.trim(),scripture:$("studyScripture").value.trim(),takeaway:$("studyTakeaway").value.trim(),action:$("studyAction").value.trim()};
    if(!entry.topic && !entry.scripture && !entry.takeaway && !entry.action){toast("Add a note before saving.");return;}
    journal.push(entry);
    if(safeWrite(STORAGE.journal,journal)){renderJournal();$("studyTopic").value="";$("studyScripture").value="";$("studyTakeaway").value="";$("studyAction").value="";toast("Your study reflection is saved.");}
    else {journal.pop();toast("Unable to save. Check your browser storage settings.");}
  });
  renderJournal();

  // Weekly purpose action list
  let goals = safeRead(STORAGE.goals, []);
  function renderGoals(){
    const list=$("goalList");list.innerHTML="";
    goals.forEach((goal,index)=>{
      const li=document.createElement("li");const check=document.createElement("input");check.type="checkbox";check.checked=!!goal.done;check.setAttribute("aria-label","Mark action complete");
      check.addEventListener("change",()=>{goals[index].done=check.checked;safeWrite(STORAGE.goals,goals);renderGoals();});
      const label=document.createElement("span");label.textContent=goal.text;if(goal.done)label.className="done";
      const remove=document.createElement("button");remove.type="button";remove.textContent="Remove";remove.addEventListener("click",()=>{goals.splice(index,1);safeWrite(STORAGE.goals,goals);renderGoals();});
      li.append(check,label,remove);list.append(li);
    });
  }
  $("goalForm").addEventListener("submit",e=>{
    e.preventDefault();const input=$("goalInput"),value=input.value.trim();if(!value)return;
    goals.push({text:value,done:false});input.value="";
    if(safeWrite(STORAGE.goals,goals)){renderGoals();toast("Your next step has been added.");}else{goals.pop();toast("Unable to save this action.");}
  });
  renderGoals();
})();