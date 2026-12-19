const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"../auth.js"),"utf8");
function boot(config={supabaseUrl:"https://test.supabase.co",supabasePublishableKey:"sb_publishable_test"}){
  const els=new Map(),opened=[];let callback,closed=0,called=0,fail=false,updated=false;
  const element=id=>{
    if(!els.has(id))els.set(id,{value:"",hidden:false,disabled:false,textContent:"",events:{},classList:{toggle(){}},addEventListener(k,f){this.events[k]=f;},fire(k){return this.events[k]?.({preventDefault(){}});}});
    return els.get(id);
  };
  const user={id:"alice",email:"alice@example.com"};
  const auth={
    onAuthStateChange(fn){callback=fn;fn("INITIAL_SESSION",null);},
    async signInWithPassword(){return fail?{error:{message:"Invalid credentials"}}:{data:{user}};},
    async signUp(){return {data:{session:null}};},
    async resetPasswordForEmail(){return{};},
    async updateUser(){updated=true;return{data:{user}};},
    async signOut(){callback("SIGNED_OUT",null);return{};}
  };
  const window={TASKFLOW_CONFIG:config,TaskFlowWorkspace:{open:u=>opened.push(u.id),close:()=>closed++},supabase:{createClient(){called++;return{auth};}}};
  vm.runInNewContext(source,{window,document:{getElementById:element},URL,atob,location:{origin:"https://example.com",pathname:"/"},alert(){}});
  return {element,opened,emit:(event,session)=>callback(event,session),called:()=>called,closed:()=>closed,fail:()=>fail=true,updated:()=>updated};
}
test("Unconfigured or secret-key auth remains blocked",()=>{
  for(const key of ["","sb_secret_test"]){
    const b=boot({supabaseUrl:"https://test.supabase.co",supabasePublishableKey:key});
    assert.equal(b.called(),0);assert.equal(b.element("auth-submit").disabled,true);assert.match(b.element("auth-status").textContent,/Setup required/);
  }
});
test("Auth sign-in, sign-up, reset, recovery and logout with mocked SDK",async()=>{
  const b=boot(),e=b.element;
  assert.equal(b.called(),1);
  e("auth-switch").fire("click");assert.match(e("auth-title").textContent,/Create/);
  await e("auth-form").fire("submit");assert.match(e("auth-status").textContent,/Check your email/);
  e("forgot-password").fire("click");await e("auth-form").fire("submit");
  assert.match(e("auth-status").textContent,/reset link has been sent/);
  b.emit("PASSWORD_RECOVERY",{user:{id:"alice",email:"alice@example.com"}});
  assert.equal(e("main").hidden,true);assert.match(e("auth-title").textContent,/new password/);
  await e("auth-form").fire("submit");assert.equal(b.updated(),true);assert.equal(e("main").hidden,false);
  await e("sign-out").fire("click");assert.equal(e("main").hidden,true);
  await e("auth-form").fire("submit");assert.equal(e("auth-screen").hidden,true);assert.equal(e("main").hidden,false);assert.equal(b.opened.at(-1),"alice");
  await e("sign-out").fire("click");b.fail();await e("auth-form").fire("submit");assert.match(e("auth-status").textContent,/Invalid credentials/);
});
