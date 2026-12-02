/**
 * Runs before the first paint (inline in <head>) so the page never flashes the
 * wrong theme. Stores only the user's explicit choice ("light" | "dark" | "system")
 * in localStorage: a functional preference the user sets themselves, no tracking.
 */
export const THEME_STORAGE_KEY = "dt-theme";

const script = `(function(){var d=document.documentElement;var p="system";try{p=localStorage.getItem("${THEME_STORAGE_KEY}")||"system"}catch(e){}var dark=p==="dark"||(p!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);d.dataset.theme=dark?"dark":"light";d.dataset.themePref=p})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
