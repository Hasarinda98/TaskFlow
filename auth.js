/* Real Supabase Auth. Task data is not sent to Supabase. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const screen = $("auth-screen"), form = $("auth-form"), email = $("auth-email"), password = $("auth-password");
  const submit = $("auth-submit"), status = $("auth-status"), switchButton = $("auth-switch"), forgot = $("forgot-password");
  const config = window.TASKFLOW_CONFIG || {};
  const appElements = ["app-skip","app-header","main","app-footer"].map($);
  let client, mode = "login", busy = false, recoveryUser = null;
  function message(text, error = false) {
    status.textContent = text;
    status.classList.toggle("error",error);
  }
  function setBusy(value) {
    busy = value;
    submit.disabled = value || !client;
    switchButton.disabled = value || !client;
    forgot.disabled = value || !client;
    $("sign-out").disabled = value;
  }
  function setMode(next) {
    mode = next;
    const signup=next==="signup", recover=next==="recover", reset=next==="reset";
    $("auth-title").textContent = signup ? "Create your account" : recover ? "Choose a new password" : reset ? "Reset your password" : "Welcome back";
    $("auth-subtitle").textContent = signup ? "Start your own productivity workspace." : recover ? "Enter a new password for your account." : reset ? "We'll email you a password reset link." : "Sign in to your TaskFlow workspace.";
    $("auth-email-field").hidden = recover;
    email.required = !recover;
    $("auth-password-field").hidden = reset;
    password.required = !reset;
    password.minLength = signup || recover ? 8 : 0;
    password.autocomplete = signup || recover ? "new-password" : "current-password";
    password.value = "";
    forgot.hidden = next !== "login";
    submit.textContent = signup ? "Create account" : recover ? "Update password" : reset ? "Send reset link" : "Sign in";
    $("auth-switch-label").textContent = next === "login" ? "New to TaskFlow?" : "";
    switchButton.textContent = next === "login" ? "Create an account" : "Back to sign in";
    switchButton.hidden = recover;
    message("");
  }
  function showAuth(next = "login") {
    window.TaskFlowWorkspace.close();
    appElements.forEach(e=>e.hidden=true);
    screen.hidden=false;
    $("account-email").textContent="";
    setMode(next);
  }
  function showApp(user) {
    if (!user?.id) return;
    recoveryUser = null;
    window.TaskFlowWorkspace.open(user);
    $("account-email").textContent = user.email || "Signed in";
    password.value = "";
    screen.hidden=true;
    appElements.forEach(e=>e.hidden=false);
  }
  function validConfig() {
    try {
      const url = new URL(config.supabaseUrl);
      if(url.protocol !== "https:" || !url.hostname.endsWith(".supabase.co")) return false;
      if(typeof config.supabasePublishableKey !== "string") return false;
      const key=config.supabasePublishableKey.trim();
      if(key.startsWith("sb_publishable_")) return true;
      // Only accept a legacy JWT with the anonymous role, not service_role.
      const part=key.split(".")[1];
      if(!part) return false;
      const claims=JSON.parse(atob(part.replace(/-/g,"+").replace(/_/g,"/")));
      return claims.role==="anon";
    } catch (_) { return false; }
  }
  const redirectTo = () => location.origin + location.pathname;
  setMode("login"); setBusy(false);
  if (!validConfig()) {
    message("Setup required: add your Supabase Project URL and publishable key in config.js. See README.md.",true);
    return;
  }
  if (!window.supabase?.createClient) {
    message("Unable to load authentication. Check your internet connection and reload.",true);
    return;
  }
  try { client=window.supabase.createClient(config.supabaseUrl,config.supabasePublishableKey); }
  catch (_) { message("Could not initialize authentication. Check config.js.",true); return; }
  setBusy(false);
  message("Checking your session…");
  client.auth.onAuthStateChange((event,session)=>{
    if(event==="PASSWORD_RECOVERY" && session?.user) {
      recoveryUser = session.user;
      showAuth("recover");
    } else if(event==="SIGNED_OUT") {
      recoveryUser = null;
      showAuth();
    } else if(session?.user && !recoveryUser) {
      showApp(session.user);
    } else if(event==="INITIAL_SESSION" && !session) {
      message("");
    }
  });
  switchButton.addEventListener("click",()=>setMode(mode==="login"?"signup":"login"));
  forgot.addEventListener("click",()=>setMode("reset"));
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    if(busy || !client) return;
    const currentMode=mode, address=email.value.trim(), secret=password.value;
    setBusy(true);
    message("Please wait…");
    try {
      let result;
      if(currentMode==="signup") {
        result=await client.auth.signUp({email:address,password:secret,options:{emailRedirectTo:redirectTo()}});
        if(result.error) throw result.error;
        if(result.data?.session?.user) showApp(result.data.session.user);
        else { setMode("login"); message("Check your email to confirm your account, then sign in."); }
      } else if(currentMode==="reset") {
        result=await client.auth.resetPasswordForEmail(address,{redirectTo:redirectTo()});
        if(result.error) throw result.error;
        message("If an account exists for this email, a password reset link has been sent.");
      } else if(currentMode==="recover") {
        result=await client.auth.updateUser({password:secret});
        if(result.error) throw result.error;
        showApp(result.data?.user || recoveryUser);
      } else {
        result=await client.auth.signInWithPassword({email:address,password:secret});
        if(result.error) throw result.error;
        if(result.data?.user) showApp(result.data.user);
      }
    } catch(error) {
      password.value="";
      message(error?.message || "Authentication failed. Please try again.",true);
    } finally { setBusy(false); }
  });
  $("sign-out").addEventListener("click",async()=>{
    if(busy) return;
    setBusy(true);
    try {
      const result=await client.auth.signOut({scope:"local"});
      if(result.error) throw result.error;
      showAuth();
      message("You have signed out.");
    } catch (_) {
      // Account stays visible if the SDK cannot log out; never clear another user's data.
      alert("Could not sign out. Please try again.");
    } finally { setBusy(false); }
  });
})();
