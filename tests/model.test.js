const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("../model.js");
const task = (title,category="Work",due="") => ({title,category,due});
const store = () => {const map=new Map();return {getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>map.set(k,v)};};
test("Create/read/update/delete without mutating existing state",()=>{
  const empty=[];
  let tasks=M.create(empty,task("  Study CSS  ","Study","2027-01-04"),"a",1);
  assert.equal(empty.length,0);
  assert.equal(tasks[0].title,"Study CSS");
  assert.equal(tasks[0].completed,false);
  tasks=M.update(tasks,"a",task("Study JavaScript","Study","2027-01-05"));
  assert.equal(tasks[0].title,"Study JavaScript");
  assert.equal(tasks[0].due,"2027-01-05");
  assert.equal(tasks[0].id,"a");
  assert.deepEqual(M.remove(tasks,"a"),[]);
});
test("Completion state toggles; progress summary and empty list",()=>{
  let tasks=M.create([],task("A"),"a",1);
  tasks=M.create(tasks,task("B"),"b",2);
  tasks=M.toggle(tasks,"a");
  assert.deepEqual(M.summary(tasks),{total:2,active:1,completed:1,percentage:50});
  tasks=M.toggle(tasks,"a");
  assert.equal(M.summary(tasks).percentage,0);
  assert.deepEqual(M.summary([]),{total:0,active:0,completed:0,percentage:0});
});
test("Status/category/search/sorting work together",()=>{
  let tasks=M.create([],task("Assignment","Study","2027-01-08"),"a",1);
  tasks=M.create(tasks,task("Appointment","Personal","2027-01-04"),"b",2);
  tasks=M.create(tasks,task("Work report","Work"),"c",3);
  tasks=M.toggle(tasks,"a");
  assert.deepEqual(M.filter(tasks,{status:"active",category:"Personal",query:"APPOINT"}).map(t=>t.id),["b"]);
  assert.deepEqual(M.filter(tasks,{status:"completed",category:"Study"}).map(t=>t.id),["a"]);
  assert.deepEqual(M.filter(tasks,{sort:"due"}).map(t=>t.id),["b","a","c"]);
  assert.deepEqual(M.filter(tasks,{sort:"title"}).map(t=>t.id),["b","a","c"]);
  assert.deepEqual(M.filter(tasks).map(t=>t.id),["c","b","a"]);
});
test("Reject blank title, excessive length, invalid category/date, duplicate IDs",()=>{
  assert.throws(()=>M.create([],task("  "),"a"));
  assert.throws(()=>M.create([],task("x".repeat(151)),"a"));
  assert.throws(()=>M.create([],task("A","invalid"),"a"));
  assert.throws(()=>M.create([],task("A","Work","2027-02-29"),"a"));
  assert.equal(M.validDate("2028-02-29"),true);
  const tasks=M.create([],task("A"),"a");
  assert.throws(()=>M.create(tasks,task("B"),"a"));
});
test("Persist and reload state including category, date, and completion",()=>{
  const storage=store();
  assert.deepEqual(M.loadFromLocalStorage(storage),{tasks:[],ok:true});
  const tasks=M.toggle(M.create([],task("A","Personal","2027-01-05"),"a",123),"a");
  assert.equal(M.saveToLocalStorage(storage,tasks),true);
  assert.deepEqual(M.loadFromLocalStorage(storage),{tasks,ok:true});
});
test("Storage errors and invalid JSON don't crash",()=>{
  assert.deepEqual(M.loadFromLocalStorage(null),{tasks:[],ok:false});
  assert.equal(M.saveToLocalStorage(null,[]),false);
  const storage=store();
  storage.setItem(M.KEY,"{");
  assert.deepEqual(M.loadFromLocalStorage(storage),{tasks:[],ok:false});
  storage.setItem(M.KEY, JSON.stringify([{id:"a",title:"test",category:"Work",due:"",completed:"yes",createdAt:1}]));
  assert.deepEqual(M.loadFromLocalStorage(storage),{tasks:[],ok:false});
});
