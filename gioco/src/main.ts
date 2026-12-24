import { mount } from "svelte";
import "./schermate/stile.css";
import App from "./schermate/App.svelte";
mount(App, { target: document.getElementById("app")! });
