(() => {
  "use strict";
  const KEY="elearning-demo-session-v1";
  const profiles={
    student:{id:"demo-student",name:"Demo Learner",role:"student"},
    admin:{id:"demo-admin",name:"Demo Administrator",role:"admin"}
  };
  function createAuth(storage){
    const target=storage||null;
    function getSession(){
      if(!target)return null;
      try{const value=JSON.parse(target.getItem(KEY)||"null");if(!value||!profiles[value.role]||value.id!==profiles[value.role].id)return null;return {...profiles[value.role]};}
      catch(_error){return null;}
    }
    function signIn(role){
      if(!profiles[role])throw new Error("Choose a valid demo role.");
      const session={...profiles[role]};
      if(target)target.setItem(KEY,JSON.stringify(session));
      return session;
    }
    function signOut(){if(target)target.removeItem(KEY);return null;}
    return {getSession,signIn,signOut};
  }
  const api={KEY,createAuth};
  if(typeof window!=="undefined")window.ElearningDemoAuth=api;
  if(typeof module==="object"&&module.exports)module.exports=api;
  if(typeof document==="undefined")return;
  const panel=document.getElementById("session-panel");
  if(!panel)return;
  const auth=createAuth(window.localStorage);
  function render(){
    const session=auth.getSession();
    if(!session){panel.textContent="No demo profile selected in this browser.";return;}
    panel.innerHTML='<strong>Active demo profile: '+session.name+'</strong> · '+session.role+'<div class="session-actions"><a href="'+(session.role==="admin"?"admin.html":"portal.html")+'">Open '+(session.role==="admin"?"admin dashboard":"student portal")+'</a><button id="switch-role">Switch profile</button><button id="sign-out">Sign out</button></div>';
    document.getElementById("switch-role").addEventListener("click",()=>{auth.signOut();render();});
    document.getElementById("sign-out").addEventListener("click",()=>{auth.signOut();render();});
  }
  document.querySelectorAll("[data-role]").forEach(button=>button.addEventListener("click",()=>{
    const session=auth.signIn(button.dataset.role);
    panel.innerHTML='<strong>Demo profile selected:</strong> '+session.name+'. Redirecting to your demo workspace…';
    location.href=session.role==="admin"?"admin.html":"portal.html";
  }));
  render();
})();
