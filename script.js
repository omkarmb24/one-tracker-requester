document.addEventListener("DOMContentLoaded", () => {
const $ = (id) => document.getElementById(id);
const tasks = [
  {name:"Landing page hero banner",designer:"Elena Rostova",initials:"ER",progress:85,status:"In review",due:"12 Dec 2026"},
  {name:"Instagram campaign assets",designer:"Marcus Vance",initials:"MV",progress:60,status:"In progress",due:"14 Dec 2026"},
  {name:"Mobile app onboarding",designer:"Priya Nair",initials:"PN",progress:30,status:"In progress",due:"18 Dec 2026"},
  {name:"Brand guideline update",designer:"Lucas Lindgren",initials:"LL",progress:100,status:"Completed",due:"08 Dec 2026"}
];
const designers = [
  {name:"Elena Rostova",role:"Senior Product Designer",initials:"ER",color:"#f7d8c4",rating:"★ 4.9"},
  {name:"Marcus Vance",role:"UI/UX Designer",initials:"MV",color:"#d9e3f7",rating:"★ 4.8"},
  {name:"Priya Nair",role:"Product Designer",initials:"PN",color:"#f3dfd0",rating:"★ 4.9"},
  {name:"Lucas Lindgren",role:"Visual Designer",initials:"LL",color:"#d9e9df",rating:"★ 4.7"},
  {name:"Chloe Tan",role:"Brand Designer",initials:"CT",color:"#eee0f5",rating:"★ 4.8"},
  {name:"Daniel Kim",role:"Motion Designer",initials:"DK",color:"#e4e5ef",rating:"★ 4.6"},
  {name:"Maya Patel",role:"Product Designer",initials:"MP",color:"#f5e7c9",rating:"★ 4.8"},
  {name:"Noah Williams",role:"UI Designer",initials:"NW",color:"#d8eaf0",rating:"★ 4.7"}
];
let currentChat = "Elena Rostova";
const conversations = {
  "Elena Rostova":[{text:"Hi Sam! I've started working on the landing page hero banner. I'll share the first draft soon.",mine:false,time:"10:24 AM"},{text:"Amazing, thank you! Please use the updated brand colours from the brief.",mine:true,time:"10:28 AM"},{text:"Got it. I'll send a preview for your review.",mine:false,time:"10:31 AM"}],
  "Marcus Vance":[{text:"The campaign assets are ready for your feedback.",mine:false,time:"Yesterday"}],
  "Priya Nair":[{text:"Could you share the latest onboarding copy?",mine:false,time:"Yesterday"}],
  "Lucas Lindgren":[{text:"I've uploaded the final brand guideline files.",mine:false,time:"Mon"}]
};
let user = {first:"Sam",last:"Rivera",email:"sam.rivera@studio.com"};
let profileImage = "";

function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600)}
function initials(name){return name.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase()}
function showAuth(which){$("loginForm").classList.toggle("hidden",which!=="login");$("signupForm").classList.toggle("hidden",which!=="signup");$("successCard").classList.add("hidden")}
function enterDashboard(){ $("authView").classList.add("hidden");$("dashboardView").classList.remove("hidden");updateUserUI();renderTasks();renderTopDesigners();renderDesigners();renderContacts();openPage("overview");}
function updateUserUI(){const name=`${user.first} ${user.last}`;$("sideUserName").textContent=name;$("topUserName").textContent=name;$("profileDisplayName").textContent=name;$("profileFirst").value=user.first;$("profileLast").value=user.last;$("profileEmail").value=user.email;$("profileAvatar").textContent=initials(name);$("profileAvatar").style.backgroundImage=profileImage?`url(${profileImage})`:"";$("profileAvatar").style.backgroundSize="cover";$("profileAvatar").style.color=profileImage?"transparent":"";document.querySelectorAll(".user-mini .avatar,.profile-top .avatar").forEach(el=>{el.textContent=initials(name);if(profileImage){el.style.backgroundImage=`url(${profileImage})`;el.style.backgroundSize="cover";el.style.color="transparent"}});const hour=new Date().getHours();$("greeting").textContent=`${hour<12?"Good morning":hour<17?"Good afternoon":"Good evening"}, ${user.first} 👋`;}
function openPage(page){document.querySelectorAll(".page-section").forEach(s=>s.classList.add("hidden"));$("page-"+page).classList.remove("hidden");document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===page));$("crumb").textContent=page==="overview"?"Overview":page==="designers"?"Designers":page==="chat"?"Chat":"My profile";$("sidebar").classList.remove("open");}
document.querySelectorAll("[data-page]").forEach(el=>el.addEventListener("click",()=>openPage(el.dataset.page)));
$("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
$("showSignup").addEventListener("click",e=>{e.preventDefault();showAuth("signup")});
$("showLogin").addEventListener("click",e=>{e.preventDefault();showAuth("login")});
$("forgotLink").addEventListener("click",e=>{e.preventDefault();toast("Password reset link feature can be connected to your backend.")});
$("googleLogin").addEventListener("click",()=>toast("Google sign-in needs OAuth/backend setup."));
$("googleSignup").addEventListener("click",()=>toast("Google sign-up needs OAuth/backend setup."));
document.querySelectorAll("[data-toggle-password]").forEach(btn=>btn.addEventListener("click",()=>{const input=$(btn.dataset.togglePassword);input.type=input.type==="password"?"text":"password";btn.textContent=input.type==="password"?"Show":"Hide"}));
$("loginForm").addEventListener("submit",e=>{e.preventDefault();const email=$("loginEmail").value.trim(),pass=$("loginPassword").value;if(!email||!pass){$("loginError").textContent="Please enter your email and password.";return}user.email=email;const prefix=email.split("@")[0].replace(/[._-]/g," ").split(" ");user.first=prefix[0]?prefix[0][0].toUpperCase()+prefix[0].slice(1):"Sam";user.last=prefix[1]?prefix[1][0].toUpperCase()+prefix[1].slice(1):"Rivera";enterDashboard()});
$("signupForm").addEventListener("submit",e=>{e.preventDefault();if(!$("signupForm").reportValidity())return;user={first:$("firstName").value.trim(),last:$("lastName").value.trim(),email:$("signupEmail").value.trim()};showAuth("success")});
$("continueDashboard").addEventListener("click",enterDashboard);
function renderTasks(){const q=($("taskSearch")?.value||"").toLowerCase(),filter=$("statusFilter")?.value||"All";const filtered=tasks.filter(t=>(t.name.toLowerCase().includes(q)||t.designer.toLowerCase().includes(q))&&(filter==="All"||t.status===filter));$("taskRows").innerHTML=filtered.map(t=>`<tr><td>${escapeHTML(t.name)}</td><td><div class="assignee"><span class="avatar">${t.initials}</span>${escapeHTML(t.designer)}</div></td><td class="progress-cell">${t.progress}%<div class="progress-track"><div class="progress-fill" style="width:${t.progress}%"></div></div></td><td><span class="status ${t.status.toLowerCase().replace(" ","-")}">${t.status}</span></td><td>${t.due}</td></tr>`).join("")||'<tr><td colspan="5">No matching tasks found.</td></tr>';$("taskCount").textContent=`Showing ${filtered.length} task${filtered.length===1?"":"s"}`;$("totalStat").textContent=tasks.length+20;$("progressStat").textContent=tasks.filter(t=>t.status==="In progress").length+6;$("reviewStat").textContent=tasks.filter(t=>t.status==="In review").length+3;$("completedStat").textContent=tasks.filter(t=>t.status==="Completed").length+11}
function escapeHTML(str){return String(str).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("taskSearch").addEventListener("input",renderTasks);$("statusFilter").addEventListener("change",renderTasks);
function renderTopDesigners(){$("topDesigners").innerHTML=designers.slice(0,5).map(d=>`<div class="top-designer"><span class="avatar" style="background:${d.color}">${d.initials}</span><span><strong>${d.name}</strong><small>${d.role}</small></span><span class="rating">${d.rating}</span></div>`).join("")}
function renderDesigners(){const q=($("designerSearch").value||"").toLowerCase();$("designerGrid").innerHTML=designers.filter(d=>(d.name+" "+d.role).toLowerCase().includes(q)).map(d=>`<article class="designer-card"><div class="avatar" style="background:${d.color}">${d.initials}</div><h3>${d.name}</h3><p>${d.role}</p><div class="availability">● Available for requests</div><button class="btn btn-outline" data-message="${d.name}">Message designer</button></article>`).join("");document.querySelectorAll("[data-message]").forEach(b=>b.addEventListener("click",()=>{currentChat=b.dataset.message;if(!conversations[currentChat])conversations[currentChat]=[];openPage("chat");renderContacts();renderMessages()}))}
$("designerSearch").addEventListener("input",renderDesigners);
function renderContacts(){const q=($("chatSearch").value||"").toLowerCase();$("chatContacts").innerHTML=designers.slice(0,5).filter(d=>d.name.toLowerCase().includes(q)).map(d=>`<div class="contact ${d.name===currentChat?"active":""}" data-contact="${d.name}"><span class="avatar" style="background:${d.color}">${d.initials}</span><span class="contact-info"><strong>${d.name}</strong><small>${(conversations[d.name]||[]).slice(-1)[0]?.text||"Start a conversation"}</small></span><span class="contact-time">10:24</span></div>`).join("");document.querySelectorAll("[data-contact]").forEach(el=>el.addEventListener("click",()=>{currentChat=el.dataset.contact;if(!conversations[currentChat])conversations[currentChat]=[];renderContacts();renderMessages()}))}
$("chatSearch").addEventListener("input",renderContacts);
function renderMessages(){const d=designers.find(x=>x.name===currentChat)||designers[0];$("chatHeader").innerHTML=`<span class="avatar" style="background:${d.color}">${d.initials}</span><span>${d.name}<small>● Online</small></span>`;$("messages").innerHTML=(conversations[currentChat]||[]).map(m=>`<div class="message ${m.mine?"mine":""}">${escapeHTML(m.text)}<time>${m.time}</time></div>`).join("");$("messages").scrollTop=$("messages").scrollHeight}
$("messageForm").addEventListener("submit",e=>{e.preventDefault();const text=$("messageInput").value.trim();if(!text)return;if(!conversations[currentChat])conversations[currentChat]=[];conversations[currentChat].push({text,mine:true,time:new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})});$("messageInput").value="";renderMessages();renderContacts()});
$("openTask").addEventListener("click",()=>$("taskModal").classList.remove("hidden"));
function closeTask(){$("taskModal").classList.add("hidden");$("taskForm").reset();$("fileNames").textContent=""}
$("closeTask").addEventListener("click",closeTask);$("cancelTask").addEventListener("click",closeTask);
$("taskFiles").addEventListener("change",()=>{$("fileNames").textContent=[...$("taskFiles").files].map(f=>f.name).join(", ")});
$("taskForm").addEventListener("submit",e=>{e.preventDefault();if(!$("taskForm").reportValidity())return;const designer=$("newTaskDesigner").value;tasks.unshift({name:$("newTaskName").value.trim(),designer,initials:initials(designer),progress:0,status:"Pending",due:new Date($("newTaskDue").value+"T00:00:00").toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"})});renderTasks();closeTask();toast("Your task request has been created!");openPage("overview")});
$("saveProfile").addEventListener("click",()=>{user.first=$("profileFirst").value.trim()||"Sam";user.last=$("profileLast").value.trim()||"Rivera";user.email=$("profileEmail").value.trim();updateUserUI();toast("Profile changes saved in this session.")});
$("changePhoto").addEventListener("click",()=>$("photoUpload").click());
$("photoUpload").addEventListener("change",e=>{const file=e.target.files[0];if(!file)return;if(!file.type.startsWith("image/")){toast("Please choose an image file.");return}profileImage=URL.createObjectURL(file);updateUserUI();toast("Profile photo updated in this session.")});
$("notifications").addEventListener("click",()=>toast("You're all caught up!"));
$("taskModal").addEventListener("click",e=>{if(e.target===$("taskModal"))closeTask()});
renderTasks();renderTopDesigners();renderDesigners();renderContacts();renderMessages();
});
