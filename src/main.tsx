import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./styles/app.css";

import { render } from "@solidjs/web";
import App from "./components/App";

const root = document.getElementById("root");
if (root) {
  root.innerHTML = "";
  render(() => <App />, root);
}
