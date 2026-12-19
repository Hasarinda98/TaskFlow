const test=require("node:test"), assert=require("node:assert/strict"), vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const M=require("../model.js");
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const code=fs.readFileSync(path.join(__dirname,"../script.js"),"utf8");
function boot(storage, userId="test-user") {
  class El {
    constructor(){this.value="";this.textContent="";this.children=[];this.dataset={};this.attrs={};this.events={};this.hidden=false;this.style={setProperty:(key,value)=>{this.style[key]=value}};this.classList={toggle(){}};}
    setAttribute(k,v){this.attrs[k]=v;}
    addEventListener(k,f){this.events[k]=f;}
    fire(k){this.events[k]?.({preventDefault(){}});}
    append(...children){children.forEach(ch=>{ch.parentElement=this;this.children.push(ch)});}
    replaceChildren(){this.children=[];}
    focus(){document.activeElement=this;}
    reset(){els["task-title"].value="";els["task-category"].value="Work";els["task-due"].value="";}
  }
  let els=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new El()]));
  els["storage-status"].parentElement=new El();
  els["task-category"].value="Work";els["sort-tasks"].value="newest";els["filter-category"].value="all";
  const tabs=["all","active","completed"].map(status=>{let e=new El();e.dataset.status=status;return e;});
  const categories=["Work","Personal","Study"].map(category=>{let e=new El();e.dataset.quickCategory=category;return e;});
  const document={getElementById:id=>els[id],createElement:()=>new El(),documentElement:new El(),querySelectorAll:selector=>selector==="[data-status]"?tabs:selector==="[data-quick-category]"?categories:[]};
  let ids=0;
  const window={TaskFlowModel:M,localStorage:storage,crypto:{randomUUID:()=>Date.now()+"-"+(++ids)},confirm:()=>true};
  vm.runInNewContext(code,{document,window});
  window.TaskFlowWorkspace.open({id:userId});
  return {els,tabs,categories,workspace:window.TaskFlowWorkspace};
}
test("UI events create, edit, complete, filter, persist on reload, and delete",()=>{
  const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
  let {els,tabs}=boot(storage);
  els["task-title"].value="Finish report";els["task-category"].value="Study";els["task-due"].value="2027-01-02";els["task-form"].fire("submit");
  assert.equal(els["total-count"].textContent,1);assert.equal(els["task-list"].children.length,1);
  let row=els["task-list"].children[0];row.children[2].children[0].fire("click");
  assert.equal(els["task-title"].value,"Finish report");assert.equal(els["form-heading"].textContent,"Edit task");
  els["task-title"].value="Finish project";els["task-form"].fire("submit");
  row=els["task-list"].children[0];assert.equal(row.children[1].children[0].textContent,"Finish project");
  row.children[0].fire("change");assert.equal(els["progress-count"].textContent,"100%");
  tabs[1].fire("click");assert.equal(els["task-list"].children.length,0);
  tabs[2].fire("click");assert.equal(els["task-list"].children.length,1);
  els["search-tasks"].value="not found";els["search-tasks"].fire("input");assert.equal(els["task-list"].children.length,0);
  ({els}=boot(storage));assert.equal(els["completed-count"].textContent,1);
  els["task-list"].children[0].children[2].children[1].fire("click");assert.equal(els["total-count"].textContent,0);
  ({els}=boot(storage));assert.equal(els["task-list"].children.length,0);
});
test("Theme persists across reload and disabled storage warns",()=>{
  const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
  let {els}=boot(storage);els["theme-toggle"].fire("click");assert.equal(map.get("taskflow.theme"),"light");
  ({els}=boot(storage));assert.equal(els["theme-toggle"].textContent,"☾");
  ({els}=boot(null));assert.match(els["storage-status"].textContent,/unavailable/);
});

test("Category shortcuts, clear filters, visible feedback and undo deletion",()=>{
  const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
  const {els,categories}=boot(storage);
  els["task-title"].value="Work demo";els["task-form"].fire("submit");
  els["task-title"].value="Study demo";els["task-category"].value="Study";els["task-form"].fire("submit");
  assert.equal(els["work-count"].textContent,1);assert.equal(els["study-count"].textContent,1);
  categories[2].fire("click");assert.equal(els["task-list"].children.length,1);assert.equal(els["filter-category"].value,"Study");
  els["clear-filters"].fire("click");assert.equal(els["task-list"].children.length,2);
  els["task-list"].children[0].children[2].children[1].fire("click");assert.equal(els["total-count"].textContent,1);
  assert.equal(els["undo-delete"].hidden,false);els["undo-delete"].fire("click");assert.equal(els["total-count"].textContent,2);
  assert.equal(els["announcement"].textContent,"Task restored.");assert.equal(els["undo-delete"].hidden,true);
  els["close-toast"].fire("click");assert.equal(els["toast"].hidden,true);
});

test("Analytics view and charts reflect all tasks",()=>{
  const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
  const {els}=boot(storage);
  els["task-title"].value="Work demo";els["task-form"].fire("submit");
  els["task-title"].value="Study demo";els["task-category"].value="Study";els["task-form"].fire("submit");
  els["task-list"].children[0].children[0].fire("change");
  els["view-analytics"].fire("click");
  assert.equal(els["analytics-workspace"].hidden,false);assert.equal(els["task-workspace"].hidden,true);
  assert.equal(els["analytics-percentage"].textContent,"50%");assert.equal(els["analytics-completed"].textContent,1);assert.equal(els["analytics-active"].textContent,1);
  assert.equal(els["category-chart"].children.length,3);assert.equal(els["deadline-chart"].children.length,4);
  els["jump-add"].fire("click");assert.equal(els["task-workspace"].hidden,false);
});

test("Account workspaces are isolated and legacy tasks import only on request",()=>{
  const map=new Map(), storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
  M.saveToLocalStorage(storage,M.create([],{title:"Legacy",category:"Work",due:""},"old"));
  const {els,workspace}=boot(storage,"alice");
  assert.equal(els["total-count"].textContent,0);
  els["import-legacy"].fire("click");
  assert.equal(els["total-count"].textContent,1);
  els["task-title"].value="Alice task";els["task-form"].fire("submit");
  workspace.close();assert.equal(els["total-count"].textContent,0);
  workspace.open({id:"bob"});assert.equal(els["total-count"].textContent,0);
  workspace.open({id:"alice"});assert.equal(els["total-count"].textContent,2);
  assert.equal(M.loadFromLocalStorage(storage).tasks.length,1);
});
