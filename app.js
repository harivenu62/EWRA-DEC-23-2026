(() => {
const KEY="ewra-practitioner-v1";
const empty=()=>({profile:{entity:"",sector:"",regulator:"",period:"",cutoff:"",locations:"",activities:"",customers:"",footprint:"",channels:""},risks:[],updatedAt:null});
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let state;
try{state={...empty(),...JSON.parse(localStorage.getItem(KEY)||"{}")};}catch{state=empty();}
const score=r=>Number(r.likelihood||1)*Number(r.impact||1);
const rating=n=>n>=17?"Very High":n>=10?"High":n>=5?"Medium":"Low";
const control=r=>Math.round((Number(r.design||1)+Number(r.operating||1))/2);
const residual=r=>Math.round(score(r)*(1-control(r)/5));
const residualRating=r=>rating(residual(r));
const $=id=>document.getElementById(id);
function save(){state.updatedAt=new Date().toISOString();localStorage.setItem(KEY,JSON.stringify(state));$("saved").textContent="Saved "+new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});dashboard();}
function show(view){document.querySelectorAll(".view").forEach(x=>x.classList.toggle("active",x.id===view));document.querySelectorAll(".nav").forEach(x=>x.classList.toggle("active",x.dataset.view===view));const titles={dashboard:"Overview",profile:"Business profile",risks:"Risk register",controls:"Controls & testing",actions:"Action plan",method:"Methodology"};$("page-title").textContent=titles[view]||"Overview";if(view==="risks")renderRisks();if(view==="controls")renderControls();if(view==="actions")renderActions();}
document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>show(b.dataset.view)));
function dashboard(){
const rs=state.risks,counts={"Very High":0,High:0,Medium:0,Low:0};
rs.forEach(r=>counts[residualRating(r)]++);
$("entity-title").textContent=state.profile.entity||"New EWRA engagement";
$("entity-sub").textContent=[state.profile.sector,state.profile.regulator,state.profile.period].filter(Boolean).join(" · ")||"Set up the organisation profile and document business-wide ML/TF/PF exposure.";
$("count-risks").textContent=rs.length;
$("count-high").textContent=rs.filter(r=>["High","Very High"].includes(residualRating(r))).length;
$("count-actions").textContent=rs.filter(r=>r.action&&r.status!=="Closed").length;
$("count-evidence").textContent=rs.filter(r=>r.testing&&r.testing.trim()).length;
const colors={"Very High":"very-high",High:"high",Medium:"medium",Low:"low"};
$("profile-bars").innerHTML=rs.length?Object.entries(counts).map(([k,v])=>'<div class="bar-row"><span>'+k+'</span><div class="track"><div class="fill '+colors[k]+'" style="width:'+(100*v/rs.length)+'%"></div></div><b>'+v+'</b></div>').join(""):'<div class="empty">Add risks to generate the profile.</div>';
}
const pf=$("profile-form");
function fillProfile(){Object.entries(state.profile).forEach(([k,v])=>{if(pf.elements[k])pf.elements[k].value=v||"";});}
pf.addEventListener("submit",e=>{e.preventDefault();state.profile=Object.fromEntries(new FormData(pf).entries());save();show("dashboard");});
function openModal(r){
const form=$("risk-form");form.reset();$("modal-title").textContent=r?"Edit risk":"Add risk";
if(r)Object.entries(r).forEach(([k,v])=>{if(form.elements[k])form.elements[k].value=v??"";});
else{form.elements.design.value="3";form.elements.operating.value="3";form.elements.likelihood.value="3";form.elements.impact.value="3";}
preview();$("risk-modal").showModal();
}
function closeModal(){$("risk-modal").close();}
$("close-modal").addEventListener("click",closeModal);$("cancel-modal").addEventListener("click",closeModal);
["likelihood","impact","design","operating"].forEach(k=>$("risk-form").elements[k].addEventListener("change",preview));
function preview(){const f=$("risk-form"),r={likelihood:f.elements.likelihood.value,impact:f.elements.impact.value,design:f.elements.design.value,operating:f.elements.operating.value};$("score-preview").textContent="Inherent score: "+score(r)+" ("+rating(score(r))+") · Residual score: "+residual(r)+" ("+rating(residual(r))+")";}
$("risk-form").addEventListener("submit",e=>{e.preventDefault();const f=e.currentTarget,r=Object.fromEntries(new FormData(f).entries());["likelihood","impact","design","operating"].forEach(k=>r[k]=Number(r[k]));r.status=r.status||"Open";if(r.id){const i=state.risks.findIndex(x=>x.id===r.id);if(i>=0)state.risks[i]=r;}else{r.id="R"+Date.now().toString().slice(-8);state.risks.push(r);}save();closeModal();renderRisks();});
function badge(v){return '<span class="rating '+v.toLowerCase().replace(/[^a-z]+/g,"-")+'">'+esc(v)+'</span>';}
function renderRisks(){
const dim=$("filter-dim").value,rate=$("filter-rating").value;
const rs=state.risks.filter(r=>(!dim||r.dimension===dim)&&(!rate||residualRating(r)===rate));
const el=$("risk-table");
if(!rs.length){el.innerHTML='<div class="empty-table">No risks match the filters. Add a risk to begin the assessment.</div>';return;}
el.innerHTML='<table class="data"><thead><tr><th>ID / Dimension</th><th>Risk scenario</th><th>Inherent</th><th>Control</th><th>Residual</th><th>Actions</th></tr></thead><tbody>'+rs.map(r=>'<tr><td><b>'+esc(r.id)+'</b><br><span class="muted">'+esc(r.dimension)+'</span></td><td><b>'+esc(r.area)+'</b><br>'+esc(r.scenario)+'</td><td>'+score(r)+'<br>'+badge(rating(score(r)))+'</td><td>'+control(r)+'/5<br><span class="muted">Design '+r.design+' · Operating '+r.operating+'</span></td><td>'+residual(r)+'<br>'+badge(residualRating(r))+'</td><td><button class="txtbtn" data-edit="'+esc(r.id)+'">Edit</button><button class="txtbtn" data-delete="'+esc(r.id)+'">Delete</button></td></tr>').join("")+'</tbody></table>';
el.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>openModal(state.risks.find(x=>x.id===b.dataset.edit))));
el.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>{if(confirm("Delete this risk?")){state.risks=state.risks.filter(x=>x.id!==b.dataset.delete);save();renderRisks();}}));
}
$("filter-dim").addEventListener("change",renderRisks);$("filter-rating").addEventListener("change",renderRisks);
$("add").addEventListener("click",()=>openModal());$("add-risk").addEventListener("click",()=>openModal());
function renderControls(){
const el=$("controls-table");if(!state.risks.length){el.innerHTML='<div class="empty-table">Add risks and controls to see the assessment.</div>';return;}
el.innerHTML='<table class="data"><thead><tr><th>Risk</th><th>Existing control</th><th>Design</th><th>Operating</th><th>Testing / evidence</th><th>Indicative conclusion</th></tr></thead><tbody>'+state.risks.map(r=>'<tr><td><b>'+esc(r.id)+' · '+esc(r.dimension)+'</b><br>'+esc(r.area)+'</td><td>'+esc(r.controls||"Not recorded")+'</td><td>'+r.design+'/5</td><td>'+r.operating+'/5</td><td>'+esc(r.testing||"Not recorded")+'</td><td>'+badge(control(r)>=4?"Effective":control(r)===3?"Partially effective":"Weak")+'</td></tr>').join("")+'</tbody></table>';
}
function renderActions(){
const el=$("actions-table"),rs=state.risks.filter(r=>r.action);
if(!rs.length){el.innerHTML='<div class="empty-table">No remediation actions recorded. Add an action when a risk or control gap requires treatment.</div>';return;}
el.innerHTML='<table class="data"><thead><tr><th>Risk</th><th>Remediation action</th><th>Owner</th><th>Due date</th><th>Residual risk</th><th>Status</th></tr></thead><tbody>'+rs.map(r=>'<tr><td><b>'+esc(r.id)+'</b><br>'+esc(r.area)+'</td><td>'+esc(r.action)+'</td><td>'+esc(r.owner||"Unassigned")+'</td><td>'+esc(r.dueDate||"Not set")+'</td><td>'+badge(residualRating(r))+'</td><td><select class="status-select" data-status="'+esc(r.id)+'"><option '+((!r.status||r.status==="Open")?"selected":"")+'>Open</option><option '+(r.status==="In Progress"?"selected":"")+'>In Progress</option><option '+(r.status==="Pending Validation"?"selected":"")+'>Pending Validation</option><option '+(r.status==="Closed"?"selected":"")+'>Closed</option><option '+(r.status==="Deferred"?"selected":"")+'>Deferred</option></select></td></tr>').join("")+'</tbody></table>';
el.querySelectorAll("[data-status]").forEach(s=>s.addEventListener("change",()=>{const r=state.risks.find(x=>x.id===s.dataset.status);if(r){r.status=s.value;save();}}));
}
$("export").addEventListener("click",()=>{const blob=new Blob([JSON.stringify({...state,exportedAt:new Date().toISOString()},null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="ewra-assessment-export.json";a.click();URL.revokeObjectURL(url);});
fillProfile();dashboard();
})();