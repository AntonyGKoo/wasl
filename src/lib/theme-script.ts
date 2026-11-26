// Runs in <head> before the first paint, so the page never flashes the wrong theme.
// Light unless the person picked Dark, or "Match my phone" and the phone is in dark mode.
export const THEME_KEY = "wasl.theme";
export const themeScript = `(function(){var d=false;try{var c=localStorage.getItem("${THEME_KEY}");d=c==="dark"?true:c==="system"?window.matchMedia("(prefers-color-scheme: dark)").matches:false}catch(e){}document.documentElement.setAttribute("data-theme",d?"dark":"light")})()`;
