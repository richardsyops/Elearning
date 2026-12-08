const status=document.getElementById("firebase-status");
try{
 const module=await import("../firebase-config.js");
 const config=module.default;
 const required=["apiKey","authDomain","projectId","appId"];
 const missing=required.filter(key=>!config||typeof config[key]!=="string"||!config[key].trim()||config[key].startsWith("YOUR_"));
 if(missing.length){status.textContent="Not connected yet. Add valid values for: "+missing.join(", ")+". The demo remains available.";status.className="setup-status";}
 else{status.textContent="Firebase web configuration detected for project: "+config.projectId+". Security rules still need deployment and emulator testing.";status.className="setup-status ready";}
}catch(_error){status.textContent="Firebase is not configured. Copy firebase-config.example.js to firebase-config.js and add your Firebase web app settings. The demo remains available.";status.className="setup-status";}
