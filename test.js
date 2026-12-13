#!/usr/bin/env node
/** Xgo Building Fault Inspector v1.0 — jsdom regression tests.
 * Run: node test.js  (jsdom: /tmp/ned-slim-test/node_modules/jsdom). Exits 0 when all checks pass. */
"use strict";
const fs = require("fs");
const path = require("path");
let JSDOM, VirtualConsole;
try { ({ JSDOM, VirtualConsole } = require("jsdom")); }
catch (e) { ({ JSDOM, VirtualConsole } = require("/tmp/ned-slim-test/node_modules/jsdom")); }
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf-8");
let passed = 0, failed = 0; const failures = [];
function assert(c, m) { if (!c) throw new Error(m || "assertion failed"); }
async function check(name, fn) {
  try { const ok = await fn(); if (ok === false) throw new Error("returned false"); passed++; console.log("  PASS " + name); }
  catch (e) { failed++; failures.push(name + " — " + e.message); console.log("  FAIL " + name + " — " + e.message); }
}
const errors = [];
const vc = new VirtualConsole();
vc.on("jsdomError", (e) => { const m = String((e && e.message) || e); if (/scrollTo|scrollIntoView|not implemented/i.test(m)) return; errors.push(m); });
vc.on("error", (e) => errors.push(String(e)));
const dom = new JSDOM(html, { runScripts: "dangerously", url: "https://localhost/", pretendToBeVisual: true, virtualConsole: vc });
const { window } = dom; const { document } = window;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function click(el) { el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }
function setVal(id, v) { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new window.Event("input", { bubbles: true })); }
function addFault(type, sev, loc, notes, size) {
  const t = document.getElementById("faultType"); t.value = type; t.dispatchEvent(new window.Event("change", { bubbles: true }));
  const s = document.getElementById("severity"); s.value = sev; s.dispatchEvent(new window.Event("change", { bubbles: true }));
  setVal("faultLoc", loc || ""); setVal("faultNotes", notes || ""); setVal("faultSize", size || "");
  click(document.getElementById("addMarkerBtn"));
}
(async () => {
  await sleep(60);
  await check("page loads: title v1.0, manual-only disclaimer present", () => {
    assert(document.title.includes("v1.0"), document.title);
    assert(document.body.textContent.includes("Manual inspection only"), "disclaimer missing");
    assert(document.body.textContent.includes("does not detect faults automatically"), "no-AI wording missing");
    assert(document.body.textContent.includes("qualified engineer must verify"), "engineer wording missing");
  });
  await check("no external resources, no fetch/XHR/WebSocket, no AI claims in code", () => {
    assert(!/<script[^>]+src=/.test(html), "external script");
    assert(!/<link[^>]+href=/.test(html), "external link");
    assert(!/https?:\/\//.test(html.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, "")), "http URL present");
    assert(!/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(html), "network call present");
    assert(!/AI detection included|AI detects|automatically detects faults/i.test(html), "AI detection claim present");
  });
  await check("all 6 fault types and 4 severities offered", () => {
    const types = Array.from(document.getElementById("faultType").options).map(o => o.value);
    ["Crack", "Honeycombing", "Leak", "Efflorescence", "Delamination", "Corrosion"].forEach(t => assert(types.includes(t), "missing type " + t));
    const sevs = Array.from(document.getElementById("severity").options).map(o => o.value);
    ["Low", "Medium", "High", "Critical"].forEach(s => assert(sevs.includes(s), "missing severity " + s));
  });
  await check("demo wall photo loads and hides empty state", () => {
    click(document.getElementById("demoBtn"));
    assert(!document.getElementById("photo").hidden, "photo still hidden");
    assert(document.getElementById("photo").src.startsWith("data:image/svg+xml"), "demo src: " + String(document.getElementById("photo").src).slice(0, 40));
    assert(document.getElementById("stageEmpty").hidden, "empty state still shown");
  });
  await check("tap photo sets pending marker position", () => {
    const stage = document.getElementById("stage");
    stage.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true, clientX: 10, clientY: 10 }));
    assert(!document.getElementById("pendingDot").hidden, "pending dot hidden");
    assert(document.getElementById("posLabel").textContent.includes("%"), "pos label: " + document.getElementById("posLabel").textContent);
  });
  await check("add marker: crack High appears on photo and in list, counts update", () => {
    addFault("Crack", "High", "Top-left, above window", "Hairline, damp", "450 mm");
    assert(window.__inspector.markers.length === 1, "markers: " + window.__inspector.markers.length);
    assert(document.querySelectorAll("#markerLayer .marker").length === 1, "photo markers");
    assert(document.getElementById("markerCount").textContent === "1", "count");
    assert(document.getElementById("sumTotal").textContent === "1", "sum total");
    assert(document.getElementById("sumHigh").textContent === "1", "sum high");
    assert(document.getElementById("markerList").textContent.includes("Crack"), "list missing Crack");
  });
  await check("add second marker: corrosion Critical, summary + next steps update", () => {
    addFault("Corrosion", "Critical", "Base of column", "Rust staining", "200 mm");
    assert(window.__inspector.markers.length === 2, "markers");
    assert(document.getElementById("sumCritical").textContent === "1", "sum critical");
    assert(document.getElementById("sumTypes").textContent === "2", "sum types");
    const steps = document.getElementById("nextSteps").textContent;
    assert(/URGENT/i.test(steps), "no urgent step: " + steps);
    assert(/engineer/i.test(steps), "no engineer step");
    assert(/Corrosion/i.test(steps), "no corrosion step");
  });
  await check("filter Critical only shows 1 marker; All restores 2", () => {
    const chip = Array.from(document.querySelectorAll("#filterChips .chip")).find(c => c.getAttribute("data-filter") === "Critical");
    click(chip);
    assert(document.querySelectorAll("#markerList tbody tr").length === 1, "filtered rows");
    click(Array.from(document.querySelectorAll("#filterChips .chip")).find(c => c.getAttribute("data-filter") === "All"));
    assert(document.querySelectorAll("#markerList tbody tr").length === 2, "all rows");
  });
  await check("delete marker removes it and updates counts", () => {
    click(document.querySelector('[data-del="1"]'));
    assert(window.__inspector.markers.length === 1, "markers after delete");
    assert(document.getElementById("markerCount").textContent === "1", "count after delete");
  });
  await check("generate report includes project, marker, severity and disclaimer", () => {
    setVal("project", "Coolum unit block — Building B"); setVal("client", "Body corporate"); setVal("inspector", "Joel");
    click(document.getElementById("genReportBtn"));
    const txt = document.getElementById("reportOut").textContent;
    assert(txt.includes("Coolum unit block"), "project missing");
    assert(txt.includes("Corrosion"), "fault missing");
    assert(txt.includes("Critical"), "severity missing");
    assert(txt.includes("Manual inspection only"), "report disclaimer missing");
    assert(txt.includes("qualified engineer must verify"), "report engineer wording missing");
  });
  await check("report data: JSON structure, summary and next steps", () => {
    const d = window.__inspector.reportData();
    assert(d.app.includes("Building Fault Inspector"), "app");
    assert(d.markers.length === 1 && d.markers[0].type === "Corrosion", "markers data");
    assert(d.summary.total === 1 && d.summary.critical === 1, "summary data");
    assert(Array.isArray(d.nextSteps) && d.nextSteps.length >= 2, "next steps");
    assert(d.disclaimer.includes("No AI") || d.disclaimer.includes("no AI"), "disclaimer data");
  });
  await check("export JSON and copy summary set status without errors", () => {
    // jsdom has no URL.createObjectURL; the app falls back to keeping the JSON in window.__lastExport
    click(document.getElementById("exportJsonBtn"));
    assert(document.getElementById("exportStatus").textContent.includes("JSON exported"), "export status: " + document.getElementById("exportStatus").textContent);
    assert(window.__lastExport && JSON.parse(window.__lastExport).markers.length === 1, "last export JSON missing/invalid");
    click(document.getElementById("copyBtn"));
  });
  await check("clear all markers resets to zero", () => {
    click(document.getElementById("clearAllBtn"));
    assert(window.__inspector.markers.length === 0, "markers");
    assert(document.getElementById("sumTotal").textContent === "0", "sum total");
    assert(document.getElementById("markerList").textContent.includes("No markers yet"), "empty list");
  });
  await check("inspection date defaults to today, element options present", () => {
    assert(document.getElementById("inspDate").value.length === 10, "date: " + document.getElementById("inspDate").value);
    const els = Array.from(document.getElementById("element").options).map(o => o.value);
    assert(els.includes("Wall") && els.includes("Slab"), "elements: " + els.join(","));
  });
  await check("no JS errors during the whole run", () => {
    assert(errors.length === 0, "JS errors: " + errors.join(" | ").slice(0, 500));
  });
  console.log("\n" + passed + " passed, " + failed + " failed");
  if (failed) { console.log("Failures:\n" + failures.join("\n")); process.exit(1); }
})();
