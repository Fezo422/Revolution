import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Plus,
  ChevronLeft,
  Trash2,
  GraduationCap,
  AlertTriangle,
  CalendarClock,
  Check,
  Upload,
  FileText,
  Image as ImageIcon,
  File as FileIcon,
  X,
  Download,
  LayoutDashboard,
  Layers,
  RotateCcw,
  Sparkles,
  ListChecks,
  Edit,
  Info,
  BookOpen,
  Brain,
  Network,
  Video,
  Headphones,
  CircleHelp,
} from "lucide-react";
import { addFiles, getAllFiles, getFilesByModule, deleteFile, deleteFilesByModule, replaceAllFiles } from "./db.js";
import { generateStudyMaterial, getStudyBackendStatus } from "./studyApi.js";

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');`;

const STYLES = `
${FONT_IMPORT}
:root{
  --ink:#282536;
  --ink-soft:#686576;
  --paper:#f8f7fb;
  --panel:#ffffff;
  --line:#e4e1eb;
  --dusk:#6457b8;
  --dusk-soft:#796bd0;
  --gold:#f2c56b;
  --gold-soft:#fff0cd;
  --sage:#438e78;
  --sage-soft:#e0f2eb;
  --brick:#c95f70;
  --brick-soft:#f9e3e7;
}
.ap-root{
  font-family:'IBM Plex Sans', sans-serif;
  color:var(--ink);
  background:var(--paper);
  min-height:100%;
  padding:0;
}
.ap-shell{
  max-width:1080px;
  margin:0 auto;
  padding:20px 16px 60px;
}
.ap-header{
  display:flex;
  align-items:center;
  justify-content:space-between;
  margin-bottom:18px;
}
.ap-title{
  font-family:'Fraunces', serif;
  font-weight:700;
  font-size:26px;
  letter-spacing:-0.01em;
  color:var(--dusk);
  margin:0;
}
.ap-eyebrow{
  font-family:'IBM Plex Mono', monospace;
  font-size:11px;
  letter-spacing:0.08em;
  text-transform:uppercase;
  color:var(--ink-soft);
  margin:0 0 2px;
}
.ap-back{
  display:flex;
  align-items:center;
  gap:4px;
  background:none;
  border:none;
  font-family:'IBM Plex Sans',sans-serif;
  font-size:14px;
  color:var(--dusk);
  cursor:pointer;
  padding:6px 0;
}
.ap-back:focus-visible, button:focus-visible, input:focus-visible, select:focus-visible{
  outline:2px solid var(--dusk);
  outline-offset:2px;
}
.ap-iconbtn{
  display:flex;
  align-items:center;
  gap:6px;
  background:var(--dusk);
  color:#fff;
  border:none;
  border-radius:8px;
  padding:9px 14px;
  font-family:'IBM Plex Sans',sans-serif;
  font-weight:500;
  font-size:14px;
  cursor:pointer;
}
.ap-iconbtn:hover{background:var(--dusk-soft);}
.ap-iconbtn.ghost{
  background:none;
  color:var(--dusk);
  border:1px solid var(--line);
}
.ap-iconbtn.ghost:hover{background:var(--panel);}

.ap-stats{
  display:flex;
  gap:10px;
  margin-bottom:18px;
}
.ap-stat{
  flex:1;
  background:var(--panel);
  border:1px solid var(--line);
  border-radius:10px;
  padding:12px 14px;
}
.ap-stat-num{
  font-family:'IBM Plex Mono', monospace;
  font-size:22px;
  font-weight:600;
  color:var(--dusk);
  display:block;
}
.ap-stat-label{
  font-size:12px;
  color:var(--ink-soft);
}

.ap-section-title{
  font-family:'Fraunces', serif;
  font-weight:600;
  font-size:15px;
  color:var(--ink-soft);
  margin:22px 0 8px;
  display:flex;
  align-items:center;
  gap:8px;
}
.ap-section-title .dot{
  width:8px;height:8px;border-radius:50%;
}

.ap-card{
  background:var(--panel);
  border:1px solid var(--line);
  border-radius:12px;
  padding:14px 16px;
  margin-bottom:10px;
  cursor:pointer;
  transition:border-color .15s;
}
.ap-card:hover{border-color:var(--dusk); transform:translateY(-1px); box-shadow:0 4px 14px rgba(22,50,63,0.08);}
.ap-card{transition:border-color .15s, transform .15s, box-shadow .15s;}
.ap-card-top{
  display:flex;
  justify-content:space-between;
  align-items:flex-start;
  gap:10px;
}
.ap-card-title{
  font-weight:600;
  font-size:15px;
  margin:0 0 2px;
}
.ap-card-sub{
  font-size:13px;
  color:var(--ink-soft);
  margin:0;
}
.ap-badge{
  font-family:'IBM Plex Mono', monospace;
  font-size:11px;
  padding:3px 8px;
  border-radius:99px;
  white-space:nowrap;
}
.badge-overdue{background:var(--brick-soft);color:var(--brick);}
.badge-today{background:var(--gold-soft);color:#8a5f10;}
.badge-week{background:var(--dusk-soft);color:#fff;}
.badge-later{background:#eeeae0;color:var(--ink-soft);}
.badge-done{background:var(--sage-soft);color:var(--sage);}

.ap-empty{
  border:1px dashed var(--line);
  border-radius:12px;
  padding:28px 18px;
  text-align:center;
  color:var(--ink-soft);
  font-size:14px;
}
.ap-empty b{color:var(--ink);display:block;font-family:'Fraunces',serif;font-size:17px;margin-bottom:4px;}

.ap-gauge{
  height:10px;
  border-radius:6px;
  background:#eeeae0;
  overflow:hidden;
  display:flex;
  margin:8px 0 4px;
}
.ap-gauge-fill{height:100%;}
.ap-gauge-rest{
  height:100%;
  background-image:repeating-linear-gradient(45deg, var(--gold-soft), var(--gold-soft) 4px, transparent 4px, transparent 8px);
}

.ap-form{
  background:var(--panel);
  border:1px solid var(--line);
  border-radius:12px;
  padding:18px;
}
.ap-field{margin-bottom:14px;}
.ap-field label{
  display:block;
  font-size:12px;
  font-weight:600;
  color:var(--ink-soft);
  margin-bottom:5px;
  text-transform:uppercase;
  letter-spacing:0.04em;
}
.ap-field input, .ap-field select, .ap-field textarea{
  width:100%;
  box-sizing:border-box;
  padding:9px 10px;
  border:1px solid var(--line);
  border-radius:8px;
  font-family:'IBM Plex Sans',sans-serif;
  font-size:14px;
  background:#fff;
  color:var(--ink);
}
.ap-field textarea{min-height:76px;resize:vertical;}
.ap-modal{
  background:var(--panel);
  color:var(--ink);
  border:1px solid var(--line);
}
.ap-modal .ap-field input, .ap-modal .ap-field select, .ap-modal .ap-field textarea, .ap-modal .ap-select-native{
  background:var(--paper);
  color:var(--ink);
}
.ap-modal-close{color:var(--ink-soft);}
.ap-quiz-answer{
  width:100%;
  padding:12px;
  border:1px solid var(--line);
  border-radius:8px;
  background:var(--panel);
  color:var(--ink);
  text-align:left;
  cursor:pointer;
  font:inherit;
}
.ap-quiz-answer:hover,.ap-quiz-answer.selected{border-color:var(--dusk);background:rgba(142,201,255,0.12);}
.ap-quiz-answer.correct{border-color:var(--sage);background:rgba(127,216,196,0.12);}
.ap-quiz-answer.incorrect{border-color:var(--brick);background:rgba(255,140,161,0.12);}
.ap-row{display:flex;gap:10px;}
.ap-row > .ap-field{flex:1;}

.ap-calc{
  background:var(--dusk);
  color:#fff;
  border-radius:12px;
  padding:16px 18px;
  margin-bottom:16px;
}
.ap-calc-label{font-size:12px;color:#b9cbd3;margin:0 0 3px;}
.ap-calc-num{font-family:'IBM Plex Mono',monospace;font-size:28px;font-weight:600;margin:0;}
.ap-calc-sub{font-size:13px;color:#cfe0e6;margin-top:6px;}

.ap-status-select{
  font-family:'IBM Plex Mono',monospace;
  font-size:12px;
  border:1px solid var(--line);
  border-radius:6px;
  padding:4px 6px;
  background:#fff;
}
.ap-trash{
  background:none;border:none;color:var(--ink-soft);cursor:pointer;padding:4px;
}
.ap-trash:hover{color:var(--brick);}

.ap-nav{
  display:flex;
  gap:4px;
  background:var(--panel);
  border:1px solid var(--line);
  border-radius:10px;
  padding:4px;
  margin-bottom:18px;
}
.ap-nav-btn{
  flex:1;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  padding:9px 10px;
  border:none;
  background:none;
  border-radius:7px;
  font-family:'IBM Plex Sans',sans-serif;
  font-size:13px;
  font-weight:500;
  color:var(--ink-soft);
  cursor:pointer;
}
.ap-nav-btn.active{
  background:var(--dusk);
  color:#fff;
}
.ap-notebook-grid{
  display:grid;
  grid-template-columns:repeat(auto-fill,minmax(240px,1fr));
  gap:14px;
}
.ap-notebook-layout{
  display:grid;
  grid-template-columns:minmax(0,1fr);
  gap:20px;
}
@media(min-width:900px){
  .ap-notebook-layout{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:30px;}
}
.ap-notebook-card{
  background:var(--panel);
  border:1px solid var(--line);
  border-radius:14px;
  padding:18px;
  text-align:left;
  color:var(--ink);
  cursor:pointer;
  transition:border-color .15s,transform .15s,box-shadow .15s;
}
.ap-notebook-card:hover{
  border-color:var(--dusk);
  transform:translateY(-2px);
  box-shadow:0 8px 24px rgba(48,39,94,.08);
}
.ap-study-mode-grid{
  display:grid;
  grid-template-columns:repeat(auto-fill,minmax(205px,1fr));
  gap:10px;
}
.ap-study-mode{
  min-height:126px;
  display:flex;
  flex-direction:column;
  align-items:flex-start;
  gap:8px;
  padding:14px;
  border:1px solid var(--line);
  border-radius:12px;
  background:var(--panel);
  color:var(--ink);
  text-align:left;
  cursor:pointer;
  transition:border-color .15s,background .15s;
}
.ap-study-mode:hover,.ap-study-mode.selected{
  border-color:var(--dusk);
  background:#f6f4ff;
}
.ap-study-mode.selected{box-shadow:0 0 0 1px var(--dusk);}
.ap-study-mode-top{
  display:flex;
  align-items:center;
  justify-content:space-between;
  width:100%;
  color:var(--dusk);
}
.ap-source-row{
  display:flex;
  align-items:center;
  gap:10px;
  padding:11px 12px;
  border:1px solid var(--line);
  border-radius:10px;
  background:var(--panel);
}
.ap-source-row input{accent-color:var(--dusk);}
.ap-soft-note{
  padding:13px 15px;
  border:1px solid #ded9fa;
  border-radius:11px;
  background:#f6f4ff;
  color:#524a78;
  font-size:13px;
  line-height:1.55;
}
.ap-generation-status{
  display:flex;
  align-items:center;
  gap:9px;
  color:var(--ink-soft);
  font-size:13px;
  margin-top:12px;
}
.ap-spin{animation:apSpin 1s linear infinite;}
@keyframes apSpin{to{transform:rotate(360deg);}}
.ap-generated-result{
  margin-top:20px;
  padding:18px;
  border:1px solid var(--line);
  border-radius:14px;
  background:var(--panel);
}
.ap-result-meta{
  color:var(--ink-soft);
  font-size:12px;
  margin-top:14px;
  padding-top:10px;
  border-top:1px solid var(--line);
}
.ap-infographic-grid{
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(150px,1fr));
  gap:10px;
  margin:16px 0;
}
.ap-infographic-fact{
  padding:14px;
  border:1px solid var(--line);
  border-radius:12px;
  background:linear-gradient(145deg,#fff,#f4f1ff);
}
.ap-mindmap-branches{
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(180px,1fr));
  gap:12px;
  margin-top:18px;
}
.ap-mindmap-branch{
  padding:14px;
  border:1px solid #dcd7f0;
  border-radius:12px;
  background:#f8f6ff;
}
.ap-video-stage{
  min-height:210px;
  display:flex;
  flex-direction:column;
  justify-content:center;
  padding:24px;
  margin:14px 0;
  border-radius:14px;
  color:#fff;
  background:linear-gradient(135deg,#51449f,#8173d0);
}
.ap-video-controls,.ap-flashcard-controls{
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:10px;
  margin-top:12px;
}
.ap-generated-flashcard{
  min-height:150px;
  display:flex;
  align-items:center;
  justify-content:center;
  padding:22px;
  border:1px solid var(--line);
  border-radius:14px;
  background:#f8f6ff;
  text-align:center;
  cursor:pointer;
}
@media(max-width:600px){
  .ap-shell{padding:14px 12px 40px;}
  .ap-nav{gap:2px;}
  .ap-nav-btn{padding:9px 5px;font-size:12px;}
  .ap-study-mode-grid{grid-template-columns:repeat(2,minmax(0,1fr));}
  .ap-row{flex-direction:column;gap:0;}
}

.ap-dropzone{
  border:1.5px dashed var(--line);
  border-radius:12px;
  padding:26px 16px;
  text-align:center;
  cursor:pointer;
  background:var(--panel);
  transition:border-color .15s, background .15s;
}
.ap-dropzone:hover, .ap-dropzone.drag{
  border-color:var(--dusk);
  background:#eef3f4;
}
.ap-dropzone input{display:none;}
.ap-dropzone-label{
  font-size:14px;
  color:var(--ink-soft);
  margin-top:6px;
}
.ap-dropzone-label b{color:var(--dusk);}

.ap-filecard{
  display:flex;
  align-items:center;
  gap:12px;
  background:var(--panel);
  border:1px solid var(--line);
  border-radius:12px;
  padding:12px 14px;
  margin-bottom:10px;
}
.ap-fileicon{
  width:38px;height:38px;
  border-radius:8px;
  display:flex;align-items:center;justify-content:center;
  background:var(--dusk-soft);
  color:#fff;
  flex-shrink:0;
}
.ap-fileicon.kind-note{background:var(--sage);}
.ap-fileicon.kind-past-paper{background:var(--gold);}
.ap-filecard-body{flex:1;min-width:0;}
.ap-filecard-name{
  font-weight:600;
  font-size:14px;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.ap-filecard-sub{
  font-size:12px;
  color:var(--ink-soft);
}
.ap-kind-badge{
  font-family:'IBM Plex Mono',monospace;
  font-size:10px;
  padding:2px 7px;
  border-radius:99px;
  text-transform:uppercase;
  letter-spacing:0.03em;
}
.kind-note{background:var(--sage-soft);color:var(--sage);}
.kind-past-paper{background:var(--gold-soft);color:#8a5f10;}

.ap-select-native{
  width:100%;
  padding:9px 10px;
  border:1px solid var(--line);
  border-radius:8px;
  font-family:'IBM Plex Sans',sans-serif;
  font-size:14px;
  background:#fff;
  color:var(--ink);
  margin-bottom:14px;
}

.ap-modal-backdrop{
  position:fixed;inset:0;
  background:rgba(35,35,32,0.55);
  display:flex;
  align-items:center;
  justify-content:center;
  padding:20px;
  z-index:50;
}
.ap-modal{
  border-radius:14px;
  max-width:520px;
  width:100%;
  max-height:85vh;
  overflow:auto;
  padding:18px;
}
.ap-modal-close{
  background:none;border:none;cursor:pointer;color:var(--ink-soft);
  float:right;
}
.ap-modal img{max-width:100%;border-radius:8px;}
.ap-modal iframe{width:100%;height:60vh;border:none;border-radius:8px;}

@keyframes apFadeUp{
  from{opacity:0; transform:translateY(8px);}
  to{opacity:1; transform:translateY(0);}
}
@media (prefers-reduced-motion: reduce){
  .ap-fade{animation:none !important;}
  .ap-hero-ring circle{transition:none !important;}
}
.ap-fade{
  animation:apFadeUp .45s ease both;
}

.ap-hero{
  position:relative;
  border-radius:16px;
  padding:20px 20px 22px;
  margin-bottom:18px;
  overflow:hidden;
  background:linear-gradient(135deg, var(--dusk) 0%, var(--dusk-soft) 100%);
  color:#fff;
}
.ap-hero::before{
  content:"";
  position:absolute;
  top:-60px; right:-60px;
  width:180px; height:180px;
  border-radius:50%;
  background:radial-gradient(circle, rgba(217,154,43,0.35) 0%, rgba(217,154,43,0) 70%);
}
.ap-hero::after{
  content:"";
  position:absolute;
  bottom:-70px; left:-40px;
  width:160px; height:160px;
  border-radius:50%;
  background:radial-gradient(circle, rgba(94,127,94,0.30) 0%, rgba(94,127,94,0) 70%);
}
.ap-hero-inner{
  position:relative;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:16px;
}
.ap-hero-eyebrow{
  font-family:'IBM Plex Mono', monospace;
  font-size:11px;
  letter-spacing:0.08em;
  text-transform:uppercase;
  color:#cfe0e6;
  margin:0 0 4px;
}
.ap-hero-title{
  font-family:'Fraunces', serif;
  font-weight:600;
  font-size:22px;
  margin:0 0 8px;
  max-width:320px;
  line-height:1.25;
}
.ap-hero-belt{
  display:inline-flex;
  align-items:center;
  gap:6px;
  font-size:12px;
  font-weight:600;
  padding:5px 11px;
  border-radius:99px;
  background:rgba(255,255,255,0.14);
  backdrop-filter:blur(2px);
}
.ap-hero-ring{
  flex-shrink:0;
  position:relative;
  width:74px;
  height:74px;
}
.ap-hero-ring svg{transform:rotate(-90deg);}
.ap-hero-ring circle{
  transition:stroke-dashoffset 0.8s cubic-bezier(.4,0,.2,1);
}
.ap-hero-ring-label{
  position:absolute;
  inset:0;
  display:flex;
  align-items:center;
  justify-content:center;
  font-family:'IBM Plex Mono', monospace;
  font-weight:600;
  font-size:15px;
}

.ap-stat{
  position:relative;
  overflow:hidden;
  padding-left:16px;
}
.ap-stat::before{
  content:"";
  position:absolute;
  left:0; top:0; bottom:0;
  width:4px;
}
.ap-stat.accent-brick::before{background:var(--brick);}
.ap-stat.accent-gold::before{background:var(--gold);}

.ap-empty-illo{
  display:block;
  margin:0 auto 10px;
}

.ap-flashcard-card{
  background:var(--panel);
  border:1px solid var(--line);
  border-radius:12px;
  padding:14px 16px;
  margin-bottom:10px;
}
.ap-flashcard-front{
  font-weight:600;
  font-size:14px;
  margin:0 0 4px;
}
.ap-flashcard-back{
  font-size:13px;
  color:var(--ink-soft);
  margin:0;
}
.ap-box-badge{
  font-family:'IBM Plex Mono',monospace;
  font-size:10px;
  padding:2px 7px;
  border-radius:99px;
  background:#eeeae0;
  color:var(--ink-soft);
  white-space:nowrap;
}

.ap-review-stage{
  display:flex;
  align-items:center;
  justify-content:center;
  min-height:280px;
  padding:20px;
}
.ap-flip-card{
  width:100%;
  max-width:420px;
  min-height:220px;
  background:var(--panel);
  border:1px solid var(--line);
  border-radius:16px;
  padding:28px 24px;
  display:flex;
  align-items:center;
  justify-content:center;
  text-align:center;
  cursor:pointer;
  box-shadow:0 6px 20px rgba(22,50,63,0.06);
}
.ap-flip-card-text{
  font-family:'Fraunces', serif;
  font-size:19px;
  font-weight:600;
  line-height:1.4;
  color:var(--ink);
}
.ap-flip-hint{
  font-family:'IBM Plex Mono',monospace;
  font-size:11px;
  color:var(--ink-soft);
  text-align:center;
  margin-top:10px;
  text-transform:uppercase;
  letter-spacing:0.05em;
}
.ap-review-progress{
  height:6px;
  border-radius:3px;
  background:#eeeae0;
  overflow:hidden;
  margin-bottom:6px;
}
.ap-review-progress-fill{
  height:100%;
  background:var(--gold);
  transition:width .3s ease;
}
.ap-review-actions{
  display:flex;
  gap:10px;
  margin-top:16px;
}
.ap-review-btn{
  flex:1;
  padding:12px;
  border-radius:10px;
  border:none;
  font-family:'IBM Plex Sans',sans-serif;
  font-weight:600;
  font-size:14px;
  cursor:pointer;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:6px;
}
.ap-review-btn.again{background:var(--brick-soft);color:var(--brick);}
.ap-review-btn.again:hover{background:#e9c6bc;}
.ap-review-btn.got-it{background:var(--sage-soft);color:var(--sage);}
.ap-review-btn.got-it:hover{background:#cfdccb;}

.ap-day-card{
  background:var(--panel);
  border:1px solid var(--line);
  border-radius:12px;
  padding:14px 16px;
  margin-bottom:10px;
}
.ap-day-card.today{border-color:var(--dusk); box-shadow:0 2px 10px rgba(22,50,63,0.08);}
.ap-day-label{
  font-family:'IBM Plex Mono',monospace;
  font-size:11px;
  text-transform:uppercase;
  letter-spacing:0.05em;
  color:var(--ink-soft);
  margin:0 0 8px;
  display:flex;
  align-items:center;
  gap:8px;
}
.ap-day-label .today-chip{
  background:var(--dusk);
  color:#fff;
  padding:2px 8px;
  border-radius:99px;
  font-size:10px;
}
.ap-day-item{
  display:flex;
  align-items:flex-start;
  gap:10px;
  padding:8px 0;
  border-top:1px solid var(--line);
}
.ap-day-item:first-of-type{border-top:none; padding-top:0;}
.ap-day-item-dot{
  width:8px;height:8px;border-radius:50%;
  margin-top:5px;
  flex-shrink:0;
}
.ap-day-item-title{font-weight:600; font-size:14px; margin:0;}
.ap-day-item-sub{font-size:12px; color:var(--ink-soft); margin:2px 0 0;}
.ap-day-rest{
  font-size:13px;
  color:var(--ink-soft);
  padding:6px 0;
}
`;

const STATUS = {
  not_started: "Not started",
  in_progress: "In progress",
  submitted: "Submitted",
  marked: "Marked",
};

const TYPES = ["Assignment", "Test", "Quiz", "Practical", "Exam"];

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function newQuizQuestion() {
  return {
    id: uid(),
    prompt: "",
    options: ["", "", "", ""],
    correctIndex: 0,
    explanation: "",
  };
}

function daysUntil(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateStr + "T00:00:00");
  return Math.round((due - today) / 86400000);
}

function urgencyOf(a) {
  if (a.status === "marked") return "done";
  const d = daysUntil(a.dueDate);
  if (d < 0) return "overdue";
  if (d === 0) return "today";
  if (d <= 7) return "week";
  return "later";
}

function fmtDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-ZA", { weekday: "short", day: "numeric", month: "short" });
}

const STORAGE_KEY = "deadline-dojo-planner-data";
const WELCOME_KEY = "deadline-dojo-welcome-seen";
const BACKUP_FORMAT = "deadline-dojo-backup";
const BACKUP_VERSION = 3;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error("Couldn't read a library file."));
    reader.readAsDataURL(blob);
  });
}

function dataUrlToBlob(dataUrl) {
  const match = /^data:([^;,]+)?;base64,([A-Za-z0-9+/=\r\n]*)$/.exec(dataUrl);
  if (!match) throw new Error("A library file in this backup is invalid.");
  const binary = atob(match[2].replace(/\s/g, ""));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: match[1] || "application/octet-stream" });
}

function validateBackup(backup) {
  if (!isRecord(backup) || backup.format !== BACKUP_FORMAT || ![1, 2, BACKUP_VERSION].includes(backup.version)) {
    throw new Error("This isn't a supported Deadline Dojo backup.");
  }
  const data = backup.data;
  const quizzes = data?.quizzes ?? (backup.version === 1 ? [] : undefined);
  if (
    !isRecord(data) ||
    !Array.isArray(data.modules) ||
    !Array.isArray(data.assessments) ||
    !Array.isArray(data.flashcards) ||
    !Array.isArray(quizzes) ||
    !Array.isArray(data.files) ||
    (backup.version < 3 &&
      (!isRecord(data.author) || !Object.values(data.author).every((value) => typeof value === "string")))
  ) {
    throw new Error("This backup is missing required data.");
  }
  if (!data.modules.every((item) => isRecord(item) && typeof item.id === "string" && typeof item.name === "string")) {
    throw new Error("This backup contains an invalid module.");
  }
  if (
    !data.assessments.every(
      (item) =>
        isRecord(item) &&
        typeof item.id === "string" &&
        typeof item.moduleId === "string" &&
        typeof item.title === "string" &&
        isValidDueDate(item.dueDate)
    )
  ) {
    throw new Error("This backup contains an invalid assessment.");
  }
  if (
    !data.flashcards.every(
      (item) =>
        isRecord(item) &&
        typeof item.id === "string" &&
        typeof item.moduleId === "string" &&
        typeof item.front === "string" &&
        typeof item.back === "string"
    )
  ) {
    throw new Error("This backup contains an invalid flashcard.");
  }
  if (
    !quizzes.every(
      (item) =>
        isRecord(item) &&
        typeof item.id === "string" &&
        typeof item.moduleId === "string" &&
        typeof item.title === "string" &&
        Array.isArray(item.questions) &&
        item.questions.length > 0 &&
        item.questions.every(
          (question) =>
            isRecord(question) &&
            typeof question.id === "string" &&
            typeof question.prompt === "string" &&
            Array.isArray(question.options) &&
            question.options.length === 4 &&
            question.options.every((option) => typeof option === "string") &&
            Number.isInteger(question.correctIndex) &&
            question.correctIndex >= 0 &&
            question.correctIndex < 4 &&
            typeof question.explanation === "string"
        )
    )
  ) {
    throw new Error("This backup contains an invalid quiz.");
  }
  if (
    !data.files.every(
      (item) =>
        isRecord(item) &&
        typeof item.id === "string" &&
        typeof item.moduleId === "string" &&
        typeof item.name === "string" &&
        (item.kind === "note" || item.kind === "past-paper") &&
        typeof item.label === "string" &&
        typeof item.mimeType === "string" &&
        Number.isFinite(item.size) &&
        Number.isFinite(item.uploadedAt) &&
        typeof item.dataUrl === "string"
    )
  ) {
    throw new Error("This backup contains an invalid library file.");
  }
  return { ...data, quizzes };
}

function escapeIcsText(value) {
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function isValidDueDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  if (!match) return false;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return (
    date.getFullYear() === Number(match[1]) &&
    date.getMonth() === Number(match[2]) - 1 &&
    date.getDate() === Number(match[3])
  );
}

function foldIcsLine(line) {
  const encoder = new TextEncoder();
  const folded = [];
  let current = "";
  let byteCount = 0;
  for (const character of line) {
    const characterBytes = encoder.encode(character).length;
    if (byteCount + characterBytes > 75 && current) {
      folded.push(current);
      current = ` ${character}`;
      byteCount = 1 + characterBytes;
    } else {
      current += character;
      byteCount += characterBytes;
    }
  }
  folded.push(current);
  return folded.join("\r\n");
}

function formatIcsDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

function createCalendarFile(assessments, modules) {
  const moduleMap = new Map(modules.map((module) => [module.id, module]));
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const events = assessments
    .filter((item) => item.status !== "marked" && isValidDueDate(item.dueDate))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .flatMap((item) => {
      const start = new Date(`${item.dueDate}T00:00:00`);
      if (Number.isNaN(start.getTime())) return [];
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      const module = moduleMap.get(item.moduleId);
      const uid = String(item.id).replace(/[^A-Za-z0-9._-]/g, "") || "assessment";
      const details = [
        module?.name || "Unknown module",
        item.type || "Assessment",
        `Worth ${item.weight || 0}%`,
      ].join(" · ");
      return [
        "BEGIN:VEVENT",
        `UID:${uid}@deadlinedojo`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${formatIcsDate(start)}`,
        `DTEND;VALUE=DATE:${formatIcsDate(end)}`,
        `SUMMARY:${escapeIcsText(item.title)}`,
        `DESCRIPTION:${escapeIcsText(details)}`,
        "END:VEVENT",
      ];
    });
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Deadline Dojo//Assignment Planner//EN",
    "CALSCALE:GREGORIAN",
    ...events,
    "END:VCALENDAR",
  ].map(foldIcsLine).join("\r\n") + "\r\n";
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function App() {
  const [modules, setModules] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [flashcards, setFlashcards] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [view, setView] = useState("library"); // dashboard | library | notebook | study | module | addModule | addAssessment | welcome
  const [selectedModuleId, setSelectedModuleId] = useState(null);
  const [moduleReturnView, setModuleReturnView] = useState("dashboard");
  const [editingModule, setEditingModule] = useState(null);
  const [editingAssessment, setEditingAssessment] = useState(null);
  const [hasSeenWelcome, setHasSeenWelcome] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showDataTools, setShowDataTools] = useState(false);
  // load from localStorage on first mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setModules(parsed.modules || []);
        setAssessments(parsed.assessments || []);
        setFlashcards(parsed.flashcards || []);
        setQuizzes(Array.isArray(parsed.quizzes) ? parsed.quizzes : []);
      }
      const welcomeSeen = localStorage.getItem(WELCOME_KEY) === "true";
      setHasSeenWelcome(welcomeSeen);
      if (!welcomeSeen) {
        setView("welcome");
      }
    } catch (e) {
      // no existing data yet, or it was corrupted. Start fresh
    }
    setLoaded(true);
  }, []);

  // save on every change, once initial load has happened
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ modules, assessments, flashcards, quizzes }));
      setSaveError(false);
    } catch (e) {
      setSaveError(true);
    }
  }, [modules, assessments, flashcards, quizzes, loaded]);

  const moduleMap = useMemo(() => {
    const m = {};
    modules.forEach((mod) => (m[mod.id] = mod));
    return m;
  }, [modules]);

  function addModule(mod) {
    setModules((prev) => [...prev, { id: uid(), ...mod }]);
    setView(moduleReturnView);
  }

  function saveModule(mod) {
    if (editingModule) {
      setModules((prev) => prev.map((m) => (m.id === editingModule.id ? { ...m, ...mod } : m)));
      setEditingModule(null);
      setView(moduleReturnView);
      return;
    }
    addModule(mod);
  }

  async function deleteModule(id) {
    if (!window.confirm("Delete this notebook, its assessments, quizzes, and all uploaded source files? This cannot be undone.")) return;
    try {
      await deleteFilesByModule(id);
    } catch {
      window.alert("Couldn't delete this notebook's source files. The notebook was not deleted.");
      return;
    }
    setModules((prev) => prev.filter((m) => m.id !== id));
    setAssessments((prev) => prev.filter((a) => a.moduleId !== id));
    setQuizzes((prev) => prev.filter((quiz) => quiz.moduleId !== id));
    setView("dashboard");
  }

  function deleteAssessment(id) {
    if (!window.confirm("Delete this assessment?")) return;
    setAssessments((prev) => prev.filter((a) => a.id !== id));
  }

  function addAssessment(a) {
    setAssessments((prev) => [...prev, { id: uid(), ...a }]);
    setView("module");
  }

  function saveAssessment(a) {
    if (editingAssessment) {
      setAssessments((prev) => prev.map((item) => (item.id === editingAssessment.id ? { ...item, ...a } : item)));
      setEditingAssessment(null);
      setView("module");
      return;
    }
    addAssessment(a);
  }

  function updateAssessment(id, patch) {
    setAssessments((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }

  function addFlashcard(card) {
    setFlashcards((prev) => [
      ...prev,
      { id: uid(), box: 1, nextReview: Date.now(), ...card },
    ]);
  }

  function updateFlashcard(id, patch) {
    setFlashcards((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  function deleteFlashcard(id) {
    setFlashcards((prev) => prev.filter((c) => c.id !== id));
  }

  function saveQuiz(quiz) {
    setQuizzes((prev) =>
      quiz.id
        ? prev.map((item) => (item.id === quiz.id ? { ...item, ...quiz } : item))
        : [...prev, { ...quiz, id: uid() }]
    );
  }

  function deleteQuiz(id) {
    if (!window.confirm("Delete this quiz and all its questions?")) return;
    setQuizzes((prev) => prev.filter((quiz) => quiz.id !== id));
  }

  async function restoreBackup(data) {
    const previousStorage = {
      [STORAGE_KEY]: localStorage.getItem(STORAGE_KEY),
      [WELCOME_KEY]: localStorage.getItem(WELCOME_KEY),
    };
    const storedData = JSON.stringify({
      modules: data.modules,
      assessments: data.assessments,
      flashcards: data.flashcards,
      quizzes: data.quizzes,
    });
    try {
      localStorage.setItem(STORAGE_KEY, storedData);
      localStorage.setItem(WELCOME_KEY, "true");
      await replaceAllFiles(data.files);
    } catch (error) {
      try {
        Object.entries(previousStorage).forEach(([key, value]) => {
          if (value === null) localStorage.removeItem(key);
          else localStorage.setItem(key, value);
        });
      } catch (rollbackError) {
        throw new Error(`Restore failed and the previous browser data could not be fully recovered: ${rollbackError.message}`);
      }
      throw error;
    }
    setModules(data.modules);
    setAssessments(data.assessments);
    setFlashcards(data.flashcards);
    setQuizzes(data.quizzes);
    setHasSeenWelcome(true);
    setView("dashboard");
  }

  const activeAssessments = assessments.filter((a) => a.status !== "marked");
  const grouped = { overdue: [], today: [], week: [], later: [] };
  activeAssessments.forEach((a) => {
    const u = urgencyOf(a);
    if (grouped[u]) grouped[u].push(a);
  });
  Object.values(grouped).forEach((list) => list.sort((x, y) => (x.dueDate > y.dueDate ? 1 : -1)));

  const dueThisWeekWeight = [...grouped.overdue, ...grouped.today, ...grouped.week].reduce(
    (s, a) => s + Number(a.weight || 0),
    0
  );

  const markedCount = assessments.filter((a) => a.status === "marked").length;
  const completionPercent = assessments.length > 0 ? Math.round((markedCount / assessments.length) * 100) : 0;

  return (
    <div className="ap-root">
      <style>{STYLES}</style>
      <div className="ap-shell">
        {(view === "dashboard" || view === "library" || view === "notebook" || view === "study" || view === "plan" || view === "welcome") && (
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginBottom: 16 }}>
            <button
              className="ap-iconbtn ghost"
              onClick={() => setShowDataTools(true)}
              style={{ padding: "8px 11px", fontSize: 13 }}
            >
              <Download size={14} /> Data &amp; calendar
            </button>
            <button
              className="ap-iconbtn ghost"
              onClick={() => setShowInfoModal(true)}
              style={{ padding: "8px 11px", fontSize: 13 }}
            >
              <Info size={14} /> App info
            </button>
          </div>
        )}
        {(view === "dashboard" || view === "library" || view === "study" || view === "plan") && (
          <div className="ap-nav">
            <button
              className={`ap-nav-btn ${view === "library" ? "active" : ""}`}
              onClick={() => setView("library")}
            >
              <BookOpen size={15} /> Notebooks
            </button>
            <button
              className={`ap-nav-btn ${view === "dashboard" ? "active" : ""}`}
              onClick={() => setView("dashboard")}
            >
              <LayoutDashboard size={15} /> Dashboard
            </button>
            <button
              className={`ap-nav-btn ${view === "study" ? "active" : ""}`}
              onClick={() => setView("study")}
            >
              <Layers size={15} /> Study
            </button>
            <button
              className={`ap-nav-btn ${view === "plan" ? "active" : ""}`}
              onClick={() => setView("plan")}
            >
              <ListChecks size={15} /> Plan
            </button>
          </div>
        )}

        {view === "welcome" && (
          <Welcome
            hasData={modules.length > 0}
            onGetStarted={() => {
              localStorage.setItem(WELCOME_KEY, "true");
              setHasSeenWelcome(true);
              setView("library");
            }}
          />
        )}

        {view === "dashboard" && (
          <Dashboard
            modules={modules}
            assessments={assessments}
            grouped={grouped}
            moduleMap={moduleMap}
            dueThisWeekWeight={dueThisWeekWeight}
            completionPercent={completionPercent}
            totalAssessments={assessments.length}
            onOpenModule={(id) => {
              setSelectedModuleId(id);
              setView("module");
            }}
            onEditModule={(id) => {
              setSelectedModuleId(id);
              setEditingModule(moduleMap[id]);
              setModuleReturnView("dashboard");
              setView("addModule");
            }}
            onAddModule={() => {
              setEditingModule(null);
              setModuleReturnView("dashboard");
              setView("addModule");
            }}
            onQuickUpdate={updateAssessment}
          />
        )}

        {view === "addModule" && (
          <AddModuleForm
            existing={editingModule}
            notebookMode={moduleReturnView === "library"}
            onCancel={() => {
              setEditingModule(null);
              setView(moduleReturnView);
            }}
            onSubmit={saveModule}
          />
        )}

        {view === "module" && selectedModuleId && moduleMap[selectedModuleId] && (
          <ModuleView
            module={moduleMap[selectedModuleId]}
            assessments={assessments.filter((a) => a.moduleId === selectedModuleId)}
            quizzes={quizzes.filter((quiz) => quiz.moduleId === selectedModuleId)}
            onBack={() => setView("dashboard")}
            onAdd={() => {
              setEditingAssessment(null);
              setView("addAssessment");
            }}
            onUpdate={updateAssessment}
            onDeleteAssessment={deleteAssessment}
            onSaveQuiz={(quiz) => saveQuiz({ ...quiz, moduleId: selectedModuleId })}
            onDeleteQuiz={deleteQuiz}
            onDeleteModule={() => deleteModule(selectedModuleId)}
            onEditModule={() => {
              setEditingModule(moduleMap[selectedModuleId]);
              setModuleReturnView("module");
              setView("addModule");
            }}
            onEditAssessment={(assessment) => {
              setEditingAssessment(assessment);
              setView("addAssessment");
            }}
          />
        )}

        {view === "addAssessment" && selectedModuleId && (
          <AddAssessmentForm
            module={moduleMap[selectedModuleId]}
            existing={editingAssessment}
            onCancel={() => {
              setEditingAssessment(null);
              setView("module");
            }}
            onSubmit={(a) => saveAssessment({ ...a, moduleId: selectedModuleId })}
          />
        )}

        {view === "library" && (
          <Library
            modules={modules}
            onOpenNotebook={(id) => {
              setSelectedModuleId(id);
              setView("notebook");
            }}
            onAddNotebook={() => {
              setEditingModule(null);
              setModuleReturnView("library");
              setView("addModule");
            }}
          />
        )}

        {view === "notebook" && selectedModuleId && moduleMap[selectedModuleId] && (
          <NotebookWorkspace
            module={moduleMap[selectedModuleId]}
            onBack={() => setView("library")}
            onEdit={() => {
              setEditingModule(moduleMap[selectedModuleId]);
              setModuleReturnView("notebook");
              setView("addModule");
            }}
            onOpenStudy={() => setView("study")}
            onOpenQuiz={() => setView("module")}
          />
        )}

        {view === "study" && (
          <Study
            modules={modules}
            flashcards={flashcards}
            onAdd={addFlashcard}
            onUpdate={updateFlashcard}
            onDelete={deleteFlashcard}
          />
        )}

        {view === "plan" && (
          <Plan modules={modules} assessments={assessments} flashcards={flashcards} moduleMap={moduleMap} />
        )}

        {saveError && (
          <p style={{ fontSize: 12, color: "#b6503c", marginTop: 16 }}>
            Couldn't save your changes right now. They may not persist. Try again in a moment.
          </p>
        )}
        {showInfoModal && (
          <AppInfoModal
            modules={modules}
            assessments={assessments}
            flashcards={flashcards}
            quizzes={quizzes}
            onClose={() => setShowInfoModal(false)}
          />
        )}
        {showDataTools && (
          <DataToolsModal
            modules={modules}
            assessments={assessments}
            flashcards={flashcards}
            quizzes={quizzes}
            onClose={() => setShowDataTools(false)}
            onRestore={restoreBackup}
          />
        )}
      </div>
    </div>
  );
}

function heroStatus({ overdueCount, todayCount, hasModules }) {
  if (!hasModules) return { text: "Let's set up your first module.", belt: "White belt", tone: "#cfe0e6" };
  if (overdueCount > 0)
    return {
      text: `${overdueCount} thing${overdueCount === 1 ? "" : "s"} overdue. Let's clear ${overdueCount === 1 ? "it" : "those"} first.`,
      belt: "Refocus",
      tone: "#f2ddd6",
    };
  if (todayCount > 0)
    return { text: `${todayCount} due today. You've got this.`, belt: "Game day", tone: "#f4e0b3" };
  return { text: "Nothing urgent. Good time to get ahead.", belt: "On track", tone: "#e2eadf" };
}

function timeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function HeroRing({ percent }) {
  const size = 74;
  const stroke = 7;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (percent / 100) * circumference;
  return (
    <div className="ap-hero-ring">
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.2)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="#d99a2b"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="ap-hero-ring-label">{percent}%</div>
    </div>
  );
}

function Welcome({ hasData, onGetStarted }) {
  return (
    <div>
      <div className="ap-hero ap-fade" style={{ minHeight: 260 }}>
        <div className="ap-hero-inner" style={{ flexDirection: "column", alignItems: "flex-start", gap: 18 }}>
          <div>
            <p className="ap-hero-eyebrow">Welcome to your study workspace</p>
            <h1 className="ap-hero-title" style={{ maxWidth: 420 }}>
              One notebook for every course.
            </h1>
            <p className="ap-calc-sub" style={{ color: "rgba(255,255,255,0.88)", marginTop: 12, maxWidth: 420 }}>
              Gather course documents, pick a study format, and keep deadlines and grades organized alongside your sources.
            </p>
          </div>
          <button className="ap-iconbtn" onClick={onGetStarted} style={{ fontSize: 15 }}>
            <Sparkles size={16} /> {hasData ? "Open your notebooks" : "Create your first notebook"}
          </button>
        </div>
      </div>

      <div className="ap-header" style={{ marginTop: 18 }}>
        <div>
          <p className="ap-eyebrow">Start strong</p>
          <h1 className="ap-title">Your study space, your way</h1>
        </div>
      </div>

      <div className="ap-stats" style={{ gap: 12 }}>
        <div className="ap-stat">
          <span className="ap-stat-num">Sources</span>
          <span className="ap-stat-label">Keep course documents together by notebook.</span>
        </div>
        <div className="ap-stat">
          <span className="ap-stat-num">Study modes</span>
          <span className="ap-stat-label">Choose notes, visuals, audio, quizzes, or cards.</span>
        </div>
        <div className="ap-stat">
          <span className="ap-stat-num">Study plan</span>
          <span className="ap-stat-label">Keep deadlines and weekly focus in view.</span>
        </div>
      </div>
    </div>
  );
}

function EmptyIllustration() {
  return (
    <svg className="ap-empty-illo" width="88" height="88" viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="44" cy="44" r="42" fill="#eef3f4" />
      <rect x="26" y="24" width="36" height="40" rx="4" fill="#fff" stroke="#ddd8cb" strokeWidth="2" />
      <line x1="33" y1="34" x2="55" y2="34" stroke="#d99a2b" strokeWidth="3" strokeLinecap="round" />
      <line x1="33" y1="42" x2="55" y2="42" stroke="#ddd8cb" strokeWidth="3" strokeLinecap="round" />
      <line x1="33" y1="50" x2="47" y2="50" stroke="#ddd8cb" strokeWidth="3" strokeLinecap="round" />
      <circle cx="62" cy="60" r="12" fill="#5e7f5e" />
      <path d="M57 60l3.5 3.5L67 56" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

function FolderIllustration() {
  return (
    <svg className="ap-empty-illo" width="88" height="88" viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="44" cy="44" r="42" fill="#f4e0b3" opacity="0.35" />
      <path d="M20 32a4 4 0 014-4h12l5 6h19a4 4 0 014 4v22a4 4 0 01-4 4H24a4 4 0 01-4-4V32z" fill="#fff" stroke="#ddd8cb" strokeWidth="2" />
      <path d="M20 34h44" stroke="#d99a2b" strokeWidth="2" />
      <rect x="30" y="16" width="18" height="24" rx="2" fill="#fff" stroke="#ddd8cb" strokeWidth="2" transform="rotate(-8 30 16)" />
      <line x1="34" y1="24" x2="44" y2="22.5" stroke="#5e7f5e" strokeWidth="2" strokeLinecap="round" transform="rotate(-8 30 16)" />
    </svg>
  );
}
function Dashboard({
  modules,
  assessments,
  grouped,
  moduleMap,
  dueThisWeekWeight,
  completionPercent,
  totalAssessments,
  onOpenModule,
  onEditModule,
  onAddModule,
  onQuickUpdate,
}) {
  const activeAssessments = assessments.filter((a) => a.status !== "marked");
  const totalActive = grouped.overdue.length + grouped.today.length + grouped.week.length + grouped.later.length;
  const nextDue = [...activeAssessments].sort((a, b) => (a.dueDate > b.dueDate ? 1 : -1))[0];
  const nextDueModule = nextDue ? moduleMap[nextDue.moduleId] : null;
  const status = heroStatus({
    overdueCount: grouped.overdue.length,
    todayCount: grouped.today.length,
    hasModules: modules.length > 0,
  });

  return (
    <div>
      <div className="ap-hero ap-fade">
        <div className="ap-hero-inner">
          <div>
            <p className="ap-hero-eyebrow">{timeGreeting()}</p>
            <h1 className="ap-hero-title">{status.text}</h1>
            <span className="ap-hero-belt" style={{ color: status.tone }}>
              🥋 {status.belt}
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {totalAssessments > 0 && <HeroRing percent={completionPercent} />}
            {nextDue && (
              <p className="ap-calc-sub" style={{ color: "#fff", margin: 0 }}>
                Next due: <strong>{nextDue.title}</strong> for <strong>{nextDueModule?.name || "a module"}</strong> on <strong>{fmtDate(nextDue.dueDate)}</strong>
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="ap-header">
        <div>
          <p className="ap-eyebrow">Assignment Planner</p>
          <h1 className="ap-title">What's due</h1>
        </div>
        <button className="ap-iconbtn" onClick={onAddModule}>
          <Plus size={16} /> Module
        </button>
      </div>

      <div className="ap-stats">
        <div className={`ap-stat ap-fade ${totalActive > 0 ? "accent-brick" : ""}`}>
          <span className="ap-stat-num">{totalActive}</span>
          <span className="ap-stat-label">assessments outstanding</span>
        </div>
        <div className={`ap-stat ap-fade ${dueThisWeekWeight > 0 ? "accent-gold" : ""}`} style={{ animationDelay: "0.05s" }}>
          <span className="ap-stat-num">{dueThisWeekWeight}%</span>
          <span className="ap-stat-label">of module marks at stake this week</span>
        </div>
      </div>

      {modules.length === 0 ? (
        <div className="ap-empty ap-fade">
          <EmptyIllustration />
          <b>No modules yet</b>
          Add your first module to start tracking assignments, tests, and how they weigh into your final mark.
          <div style={{ marginTop: 14 }}>
            <button className="ap-iconbtn" onClick={onAddModule}>
              <Plus size={16} /> Add a module
            </button>
          </div>
        </div>
      ) : (
        <>
          <UrgencySection
            label="Overdue"
            color="var(--brick)"
            items={grouped.overdue}
            moduleMap={moduleMap}
            badgeClass="badge-overdue"
            onOpenModule={onOpenModule}
            onQuickUpdate={onQuickUpdate}
          />
          <UrgencySection
            label="Due today"
            color="var(--gold)"
            items={grouped.today}
            moduleMap={moduleMap}
            badgeClass="badge-today"
            onOpenModule={onOpenModule}
            onQuickUpdate={onQuickUpdate}
          />
          <UrgencySection
            label="This week"
            color="var(--dusk)"
            items={grouped.week}
            moduleMap={moduleMap}
            badgeClass="badge-week"
            onOpenModule={onOpenModule}
            onQuickUpdate={onQuickUpdate}
          />
          <UrgencySection
            label="Later"
            color="#a7a291"
            items={grouped.later}
            moduleMap={moduleMap}
            badgeClass="badge-later"
            onOpenModule={onOpenModule}
            onQuickUpdate={onQuickUpdate}
          />

          {totalActive === 0 && (
            <div className="ap-empty ap-fade">
              <EmptyIllustration />
              <b>All clear</b>
              Nothing outstanding right now. A good moment to get ahead or add what's coming next term.
            </div>
          )}

          <p className="ap-section-title">
            <span className="dot" style={{ background: "var(--dusk)" }} /> Your modules
          </p>
          {modules.map((m, i) => (
            <div className="ap-fade" style={{ animationDelay: `${Math.min(i, 6) * 0.04}s` }} key={m.id}>
              <ModuleGauge
                module={m}
                assessments={assessments}
                onClick={() => onOpenModule(m.id)}
                onEdit={() => onEditModule(m.id)}
              />
            </div>
          ))}
        </>
      )}
    </div>
  );
}

function UrgencySection({ label, items, moduleMap, badgeClass, onOpenModule }) {
  if (items.length === 0) return null;
  return (
    <>
      <p className="ap-section-title">
        <span className="dot" style={{ background: "currentColor" }} /> {label}
      </p>
      {items.map((a) => {
        const mod = moduleMap[a.moduleId];
        return (
          <div className="ap-card" key={a.id} onClick={() => onOpenModule(a.moduleId)}>
            <div className="ap-card-top">
              <div>
                <p className="ap-card-title">{a.title}</p>
                <p className="ap-card-sub">
                  {mod ? mod.name : "Unknown module"} · {a.type} · worth {a.weight}%
                </p>
              </div>
              <span className={`ap-badge ${badgeClass}`}>{fmtDate(a.dueDate)}</span>
            </div>
          </div>
        );
      })}
    </>
  );
}

// module-level gauge showing weight locked in vs still at stake
function moduleStats(assessments) {
  const marked = assessments.filter((a) => a.status === "marked" && a.mark !== undefined && a.mark !== "");
  const weightMarked = marked.reduce((s, a) => s + Number(a.weight || 0), 0);
  const contribution = marked.reduce((s, a) => s + (Number(a.weight || 0) * Number(a.mark || 0)) / 100, 0);
  const totalWeight = assessments.reduce((s, a) => s + Number(a.weight || 0), 0);
  const currentAvg = weightMarked > 0 ? (contribution / weightMarked) * 100 : null;
  return { weightMarked, contribution, totalWeight, currentAvg };
}

function ModuleGauge({ module, assessments, onClick, onEdit }) {
  const moduleAssessments = assessments.filter((a) => a.moduleId === module.id);
  const stats = moduleStats(moduleAssessments);
  const progressPercent = stats.totalWeight > 0 ? Math.round((stats.weightMarked / stats.totalWeight) * 100) : 0;
  return (
    <div className="ap-card" onClick={onClick} style={{ position: "relative" }}>
      <div className="ap-card-top">
        <div>
          <p className="ap-card-title">{module.name}</p>
          <p className="ap-card-sub">{module.code || "No code set"}</p>
        </div>
        <div style={{ textAlign: "right" }}>
          <p className="ap-card-sub" style={{ margin: 0 }}>Progress</p>
          <p className="ap-card-title" style={{ margin: 0, fontSize: 16 }}>
            {progressPercent}%
          </p>
        </div>
      </div>
      <div className="ap-gauge" style={{ marginTop: 14 }}>
        <div className="ap-gauge-fill" style={{ width: `${progressPercent}%`, background: "var(--sage)" }} />
        <div className="ap-gauge-rest" style={{ width: `${100 - progressPercent}%` }} />
      </div>
      <p className="ap-card-sub" style={{ marginTop: 10 }}>
        {stats.weightMarked}% marked · {Math.max(0, 100 - stats.weightMarked)}% left
        {module.targetMark ? ` · target ${module.targetMark}%` : ""}
      </p>
      <button
        className="ap-iconbtn ghost"
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onEdit();
        }}
        style={{ position: "absolute", top: 14, right: 14, padding: "7px 10px", fontSize: 12 }}
      >
        <Edit size={14} /> Edit
      </button>
    </div>
  );
}

function AddModuleForm({ existing, notebookMode, onCancel, onSubmit }) {
    const [name, setName] = useState(existing?.name || "");
    const [code, setCode] = useState(existing?.code || "");
    const [targetMark, setTargetMark] = useState(existing?.targetMark ?? "");

    useEffect(() => {
      setName(existing?.name || "");
      setCode(existing?.code || "");
      setTargetMark(existing?.targetMark ?? "");
    }, [existing]);

  function submit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({ name: name.trim(), code: code.trim(), targetMark: targetMark ? Number(targetMark) : null });
  }

  return (
    <div>
      <button className="ap-back" onClick={onCancel}>
        <ChevronLeft size={18} /> Back
      </button>
      <p className="ap-eyebrow">{existing ? "Edit module" : notebookMode ? "New notebook" : "New module"}</p>
      <h1 className="ap-title" style={{ marginBottom: 16 }}>
        {existing ? "Edit module" : notebookMode ? "Create a notebook" : "Add a module"}
      </h1>
      {!existing && (
        <p className="ap-card-sub" style={{ marginBottom: 14 }}>
          {notebookMode
            ? "Create a notebook for a subject. Add a course code or target mark now, or leave those details blank."
            : "Create a module for any subject or course. Your assessments, study cards, and quizzes stay organized here."}
        </p>
      )}
      <form className="ap-form" onSubmit={submit}>
        <div className="ap-field">
          <label htmlFor="mod-name">Module name</label>
          <input id="mod-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Data Structures" />
        </div>
        <div className="ap-row">
          <div className="ap-field">
            <label htmlFor="mod-code">Code (optional)</label>
            <input id="mod-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. COS 212" />
          </div>
          <div className="ap-field">
            <label htmlFor="mod-target">Target mark % (optional)</label>
            <input id="mod-target" type="number" min="0" max="100" value={targetMark} onChange={(e) => setTargetMark(e.target.value)} placeholder="e.g. 75" />
          </div>
        </div>
        <button className="ap-iconbtn" type="submit">
          <Check size={16} /> {notebookMode && !existing ? "Create notebook" : "Save module"}
        </button>
      </form>
    </div>
  );
}

function AddAssessmentForm({ module, existing, onCancel, onSubmit }) {
  const [title, setTitle] = useState(existing?.title || "");
  const [type, setType] = useState(existing?.type || TYPES[0]);
  const [dueDate, setDueDate] = useState(existing?.dueDate || "");
  const [weight, setWeight] = useState(existing?.weight?.toString() || "");

  useEffect(() => {
    setTitle(existing?.title || "");
    setType(existing?.type || TYPES[0]);
    setDueDate(existing?.dueDate || "");
    setWeight(existing?.weight?.toString() || "");
  }, [existing]);

  function submit(e) {
    e.preventDefault();
    if (!title.trim() || !dueDate || !weight) return;
    const assessment = {
      title: title.trim(),
      type,
      dueDate,
      weight: Number(weight),
    };
    if (existing) {
      onSubmit({ ...existing, ...assessment });
    } else {
      onSubmit({ ...assessment, status: "not_started", mark: "" });
    }
  }

  return (
    <div>
      <button className="ap-back" onClick={onCancel}>
        <ChevronLeft size={18} /> Back to {module ? module.name : "module"}
      </button>
      <p className="ap-eyebrow">{existing ? "Edit assessment" : "New assessment"}</p>
      <h1 className="ap-title" style={{ marginBottom: 16 }}>
        {existing ? "Edit assessment" : "Add an assessment"}
      </h1>
      <form className="ap-form" onSubmit={submit}>
        <div className="ap-field">
          <label htmlFor="a-title">Title</label>
          <input id="a-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Assignment 2: Linked Lists" />
        </div>
        <div className="ap-row">
          <div className="ap-field">
            <label htmlFor="a-type">Type</label>
            <select id="a-type" value={type} onChange={(e) => setType(e.target.value)}>
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="ap-field">
            <label htmlFor="a-weight">Weight (% of module)</label>
            <input id="a-weight" type="number" min="0" max="100" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="e.g. 15" />
          </div>
        </div>
        <div className="ap-field">
          <label htmlFor="a-due">Due date</label>
          <input id="a-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
        <button className="ap-iconbtn" type="submit">
          <Check size={16} /> {existing ? "Update assessment" : "Save assessment"}
        </button>
      </form>
    </div>
  );
}

function moduleStatus({ target, currentAvg, neededOnRest }) {
  if (!target) return { label: "No target set", tone: "#cfe0e6" };
  if (neededOnRest === null) {
    if (currentAvg !== null && currentAvg >= target) return { label: "Target achieved", tone: "#e2eadf" };
    return { label: "Target missed", tone: "#f2ddd6" };
  }
  if (neededOnRest > 100) return { label: "Target out of reach", tone: "#f2ddd6" };
  if (neededOnRest > 75) return { label: "Needs a push", tone: "#f4e0b3" };
  return { label: "On track", tone: "#e2eadf" };
}

function badgeClassFor(urgency) {
  return {
    overdue: "badge-overdue",
    today: "badge-today",
    week: "badge-week",
    later: "badge-later",
    done: "badge-done",
  }[urgency];
}

function ModuleView({
  module,
  assessments,
  quizzes,
  onBack,
  onAdd,
  onUpdate,
  onDeleteAssessment,
  onSaveQuiz,
  onDeleteQuiz,
  onDeleteModule,
  onEditModule,
  onEditAssessment,
}) {
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const stats = moduleStats(assessments);
  const remainingWeight = Math.max(0, 100 - stats.weightMarked);
  const target = module.targetMark;
  let neededOnRest = null;
  if (target && remainingWeight > 0) {
    neededOnRest = ((target - stats.contribution) / remainingWeight) * 100;
  }
  const status = moduleStatus({ target, currentAvg: stats.currentAvg, neededOnRest });

  const sorted = [...assessments].sort((a, b) => (a.dueDate > b.dueDate ? 1 : -1));

  if (activeQuiz) {
    return <QuizSession quiz={activeQuiz} onBack={() => setActiveQuiz(null)} />;
  }

  return (
    <div>
      <button className="ap-back" onClick={onBack}>
        <ChevronLeft size={18} /> All modules
      </button>

      <div className="ap-hero ap-fade">
        <div className="ap-hero-inner">
          <div>
            <p className="ap-hero-eyebrow">{module.code || "Module"}</p>
            <h1 className="ap-hero-title">{module.name}</h1>
            <span className="ap-hero-belt" style={{ color: status.tone }}>
              🥋 {status.label}
            </span>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button
              className="ap-iconbtn ghost"
              type="button"
              onClick={onEditModule}
              style={{ color: "rgba(255,255,255,0.85)", borderColor: "rgba(255,255,255,0.4)" }}
            >
              <Edit size={14} /> Edit
            </button>
            <button
              className="ap-trash"
              onClick={onDeleteModule}
              title="Delete module"
              style={{ color: "rgba(255,255,255,0.75)" }}
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="ap-calc ap-fade">
        <p className="ap-calc-label">Current average (marked work only)</p>
        <p className="ap-calc-num">{stats.currentAvg !== null ? `${stats.currentAvg.toFixed(1)}%` : "N/A"}</p>
        <div className="ap-gauge">
          <div className="ap-gauge-fill" style={{ width: `${stats.weightMarked}%`, background: "var(--sage)" }} />
          <div className="ap-gauge-rest" style={{ width: `${remainingWeight}%` }} />
        </div>
        <p className="ap-calc-sub">
          {stats.weightMarked}% of module marked · {remainingWeight}% still to come
        </p>
        {target ? (
          neededOnRest !== null ? (
            <p className="ap-calc-sub">
              To reach your {target}% target, you need an average of{" "}
              <strong>{neededOnRest > 100 ? "100+ (not achievable)" : `${Math.max(0, neededOnRest).toFixed(1)}%`}</strong> on
              what's left.
            </p>
          ) : (
            <p className="ap-calc-sub">Everything is marked. No remaining weight to plan for.</p>
          )
        ) : (
          <p className="ap-calc-sub">Set a target mark when adding the module to see what you need on what's left.</p>
        )}
      </div>

      <div className="ap-header" style={{ marginBottom: 4 }}>
        <p className="ap-section-title" style={{ margin: 0 }}>
          <span className="dot" style={{ background: "var(--dusk)" }} /> Assessments
        </p>
        <button className="ap-iconbtn ghost" onClick={onAdd}>
          <Plus size={16} /> Add
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="ap-empty ap-fade">
          <EmptyIllustration />
          <b>Nothing added yet</b>
          Add assignments, tests, and exams for this module to start tracking them.
        </div>
      ) : (
        sorted.map((a, i) => {
          const urgency = urgencyOf(a);
          return (
            <div
              className="ap-card ap-fade"
              style={{ cursor: "default", animationDelay: `${Math.min(i, 8) * 0.035}s` }}
              key={a.id}
            >
              <div className="ap-card-top">
                <div style={{ flex: 1 }}>
                  <p className="ap-card-title">{a.title}</p>
                  <p className="ap-card-sub">
                    {a.type} · worth {a.weight}%
                  </p>
                </div>
                <span className={`ap-badge ${badgeClassFor(urgency)}`}>
                  {urgency === "done" ? "Marked" : fmtDate(a.dueDate)}
                </span>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 10, flexWrap: "wrap" }}>
                <button
                  className="ap-iconbtn ghost"
                  type="button"
                  onClick={() => onEditAssessment(a)}
                  style={{ padding: "8px 10px", fontSize: 12 }}
                >
                  <Edit size={14} /> Edit
                </button>
                <select
                  className="ap-status-select"
                  value={a.status}
                  onChange={(e) => onUpdate(a.id, { status: e.target.value })}
                >
                  {Object.entries(STATUS).map(([key, val]) => (
                    <option key={key} value={key}>
                      {val}
                    </option>
                  ))}
                </select>
                {a.status === "marked" && (
                  <input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="Mark %"
                    value={a.mark}
                    onChange={(e) => onUpdate(a.id, { mark: e.target.value })}
                    style={{
                      width: 80,
                      padding: "4px 8px",
                      borderRadius: 6,
                      border: "1px solid var(--line)",
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: 12,
                    }}
                  />
                )}
                <button
                  className="ap-trash"
                  onClick={() => onDeleteAssessment(a.id)}
                  title="Delete"
                  style={{ marginLeft: "auto" }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })
      )}

      <div className="ap-header" style={{ marginTop: 28, marginBottom: 4 }}>
        <p className="ap-section-title" style={{ margin: 0 }}>
          <span className="dot" style={{ background: "var(--sage)" }} /> Quizzes
        </p>
        <button
          className="ap-iconbtn ghost"
          onClick={() => setEditingQuiz({ title: "", questions: [newQuizQuestion()] })}
        >
          <Plus size={16} /> Create quiz
        </button>
      </div>

      {quizzes.length === 0 ? (
        <div className="ap-empty ap-fade">
          <b>No quizzes yet</b>
          Create a quiz for {module.name} with your own questions and answers.
        </div>
      ) : (
        quizzes.map((quiz) => (
          <div className="ap-card" key={quiz.id} style={{ cursor: "default" }}>
            <div className="ap-card-top">
              <div>
                <p className="ap-card-title">{quiz.title}</p>
                <p className="ap-card-sub">{quiz.questions.length} multiple-choice question{quiz.questions.length === 1 ? "" : "s"}</p>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
              <button className="ap-iconbtn" onClick={() => setActiveQuiz(quiz)}>
                <Check size={15} /> Take quiz
              </button>
              <button className="ap-iconbtn ghost" onClick={() => setEditingQuiz(quiz)}>
                <Edit size={14} /> Edit
              </button>
              <button className="ap-trash" onClick={() => onDeleteQuiz(quiz.id)} title={`Delete ${quiz.title}`}>
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))
      )}

      {editingQuiz && (
        <QuizBuilderModal
          moduleName={module.name}
          quiz={editingQuiz}
          onClose={() => setEditingQuiz(null)}
          onSave={(quiz) => {
            onSaveQuiz(quiz);
            setEditingQuiz(null);
          }}
        />
      )}
    </div>
  );
}

function QuizBuilderModal({ moduleName, quiz, onClose, onSave }) {
  const [title, setTitle] = useState(quiz.title || "");
  const [questions, setQuestions] = useState(
    () => quiz.questions?.map((question) => ({ ...question, options: [...question.options] })) || [newQuizQuestion()]
  );
  const [error, setError] = useState("");

  function updateQuestion(id, patch) {
    setQuestions((current) => current.map((question) => (question.id === id ? { ...question, ...patch } : question)));
  }

  function updateOption(question, index, value) {
    const options = [...question.options];
    options[index] = value;
    updateQuestion(question.id, { options });
  }

  function submit(event) {
    event.preventDefault();
    const cleanedQuestions = questions.map((question) => ({
      ...question,
      prompt: question.prompt.trim(),
      options: question.options.map((option) => option.trim()),
      explanation: question.explanation.trim(),
    }));
    if (!title.trim()) {
      setError("Give your quiz a title.");
      return;
    }
    if (
      cleanedQuestions.some(
        (question) =>
          !question.prompt ||
          question.options.length !== 4 ||
          question.options.some((option) => !option) ||
          !Number.isInteger(question.correctIndex) ||
          question.correctIndex < 0 ||
          question.correctIndex > 3
      )
    ) {
      setError("Add a question, all four answer choices, and select the correct answer for each question.");
      return;
    }
    onSave({ id: quiz.id, title: title.trim(), questions: cleanedQuestions });
  }

  return (
    <div className="ap-modal-backdrop" onClick={onClose}>
      <div className="ap-modal" onClick={(event) => event.stopPropagation()}>
        <button className="ap-modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <p className="ap-eyebrow">{moduleName}</p>
        <h1 className="ap-title" style={{ fontSize: 21, marginBottom: 14 }}>
          {quiz.id ? "Edit quiz" : "Create a quiz"}
        </h1>
        <form onSubmit={submit}>
          <div className="ap-field">
            <label htmlFor="quiz-title">Quiz title</label>
            <input id="quiz-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Chapter 1 revision" />
          </div>

          {questions.map((question, questionIndex) => (
            <div className="ap-card" key={question.id} style={{ cursor: "default", padding: 12 }}>
              <div className="ap-card-top">
                <p className="ap-card-title">Question {questionIndex + 1}</p>
                <button
                  className="ap-trash"
                  type="button"
                  title="Remove question"
                  aria-label={`Remove question ${questionIndex + 1}`}
                  disabled={questions.length === 1}
                  onClick={() => setQuestions((current) => current.filter((item) => item.id !== question.id))}
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="ap-field">
                <label htmlFor={`quiz-prompt-${question.id}`}>Question</label>
                <textarea
                  id={`quiz-prompt-${question.id}`}
                  value={question.prompt}
                  onChange={(event) => updateQuestion(question.id, { prompt: event.target.value })}
                  placeholder="Write a question"
                  rows={2}
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "0 10px" }}>
                {question.options.map((option, optionIndex) => (
                  <div className="ap-field" key={optionIndex}>
                    <label htmlFor={`quiz-option-${question.id}-${optionIndex}`}>Choice {String.fromCharCode(65 + optionIndex)}</label>
                    <input
                      id={`quiz-option-${question.id}-${optionIndex}`}
                      value={option}
                      onChange={(event) => updateOption(question, optionIndex, event.target.value)}
                      placeholder={`Answer ${String.fromCharCode(65 + optionIndex)}`}
                    />
                  </div>
                ))}
              </div>
              <div className="ap-field" style={{ marginBottom: 0 }}>
                <label htmlFor={`quiz-correct-${question.id}`}>Correct answer</label>
                <select
                  id={`quiz-correct-${question.id}`}
                  value={question.correctIndex}
                  onChange={(event) => updateQuestion(question.id, { correctIndex: Number(event.target.value) })}
                >
                  {question.options.map((_, optionIndex) => (
                    <option key={optionIndex} value={optionIndex}>
                      Choice {String.fromCharCode(65 + optionIndex)}
                    </option>
                  ))}
                </select>
              </div>
              <details style={{ marginTop: 10 }}>
                <summary style={{ color: "var(--dusk)", cursor: "pointer", fontSize: 13 }}>Add an explanation (optional)</summary>
                <div className="ap-field" style={{ marginTop: 10, marginBottom: 0 }}>
                  <label htmlFor={`quiz-explanation-${question.id}`}>Explanation</label>
                  <textarea
                    id={`quiz-explanation-${question.id}`}
                    value={question.explanation}
                    onChange={(event) => updateQuestion(question.id, { explanation: event.target.value })}
                    placeholder="Explain why this answer is correct"
                    rows={2}
                  />
                </div>
              </details>
            </div>
          ))}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            <button
              className="ap-iconbtn ghost"
              type="button"
              onClick={() => setQuestions((current) => [...current, newQuizQuestion()])}
            >
              <Plus size={15} /> Add question
            </button>
            <button className="ap-iconbtn" type="submit">
              <Check size={15} /> Save quiz
            </button>
          </div>
          {error && <p role="alert" style={{ color: "var(--brick)", fontSize: 13, marginTop: 12 }}>{error}</p>}
        </form>
      </div>
    </div>
  );
}

function QuizSession({ quiz, onBack }) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const question = quiz.questions[questionIndex];
  const score = quiz.questions.reduce(
    (total, item) => total + (answers[item.id] === item.correctIndex ? 1 : 0),
    0
  );

  if (submitted) {
    const percent = Math.round((score / quiz.questions.length) * 100);
    return (
      <div>
        <button className="ap-back" onClick={onBack}>
          <ChevronLeft size={18} /> Back to {quiz.title}
        </button>
        <div className="ap-hero ap-fade">
          <div className="ap-hero-inner">
            <div>
              <p className="ap-hero-eyebrow">Quiz complete</p>
              <h1 className="ap-hero-title">{percent}%</h1>
              <span className="ap-hero-belt">{score} of {quiz.questions.length} correct</span>
            </div>
          </div>
        </div>
        {quiz.questions.map((item, index) => {
          const correct = answers[item.id] === item.correctIndex;
          return (
            <div className="ap-card" key={item.id} style={{ cursor: "default" }}>
              <p className="ap-card-title">{index + 1}. {item.prompt}</p>
              <p className="ap-card-sub" style={{ marginTop: 8, color: correct ? "var(--sage)" : "var(--brick)" }}>
                {correct ? "Correct" : `Correct answer: ${item.options[item.correctIndex]}`}
              </p>
              {item.explanation && <p className="ap-card-sub" style={{ marginTop: 6 }}>{item.explanation}</p>}
            </div>
          );
        })}
        <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
          <button
            className="ap-iconbtn"
            onClick={() => {
              setQuestionIndex(0);
              setAnswers({});
              setSubmitted(false);
            }}
          >
            <RotateCcw size={15} /> Try again
          </button>
          <button className="ap-iconbtn ghost" onClick={onBack}>Back to module</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <button className="ap-back" onClick={onBack}>
        <ChevronLeft size={18} /> Back to module
      </button>
      <p className="ap-eyebrow">{quiz.title}</p>
      <h1 className="ap-title" style={{ marginBottom: 12 }}>Question {questionIndex + 1} of {quiz.questions.length}</h1>
      <div className="ap-gauge">
        <div className="ap-gauge-fill" style={{ width: `${((questionIndex + 1) / quiz.questions.length) * 100}%`, background: "var(--dusk)" }} />
      </div>
      <div className="ap-card" style={{ cursor: "default", marginTop: 18 }}>
        <p className="ap-card-title" style={{ fontSize: 17 }}>{question.prompt}</p>
        <div style={{ display: "grid", gap: 8, marginTop: 14 }}>
          {question.options.map((option, optionIndex) => (
            <button
              className={`ap-quiz-answer ${answers[question.id] === optionIndex ? "selected" : ""}`}
              key={optionIndex}
              onClick={() => setAnswers((current) => ({ ...current, [question.id]: optionIndex }))}
            >
              <strong style={{ marginRight: 8 }}>{String.fromCharCode(65 + optionIndex)}.</strong> {option}
            </button>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginTop: 14 }}>
        <button
          className="ap-iconbtn ghost"
          disabled={questionIndex === 0}
          onClick={() => setQuestionIndex((current) => current - 1)}
        >
          <ChevronLeft size={15} /> Previous
        </button>
        {questionIndex < quiz.questions.length - 1 ? (
          <button
            className="ap-iconbtn"
            disabled={answers[question.id] === undefined}
            onClick={() => setQuestionIndex((current) => current + 1)}
          >
            Next <ChevronLeft size={15} style={{ transform: "rotate(180deg)" }} />
          </button>
        ) : (
          <button className="ap-iconbtn" disabled={answers[question.id] === undefined} onClick={() => setSubmitted(true)}>
            Finish quiz <Check size={15} />
          </button>
        )}
      </div>
    </div>
  );
}

// ---------- Library ----------

function formatBytes(bytes) {
  if (!bytes) return "0 KB";
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function fileIconFor(mimeType) {
  if (mimeType?.startsWith("image/")) return ImageIcon;
  if (mimeType === "application/pdf") return FileText;
  return FileIcon;
}

function Library({ modules, onOpenNotebook, onAddNotebook }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    try {
      const all = await getAllFiles();
      all.sort((a, b) => b.uploadedAt - a.uploadedAt);
      setFiles(all);
      setError("");
    } catch {
      setError("Couldn't load your notebooks and sources. Try refreshing the page.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  const sourceCountByModule = useMemo(
    () => files.reduce((counts, file) => {
      counts[file.moduleId] = (counts[file.moduleId] || 0) + 1;
      return counts;
    }, {}),
    [files]
  );

  return (
    <div>
      <div className="ap-hero ap-fade">
        <div className="ap-hero-inner">
          <div>
            <p className="ap-hero-eyebrow">Your study workspace</p>
            <h1 className="ap-hero-title">Bring your course sources together.</h1>
            <p className="ap-calc-sub" style={{ color: "rgba(255,255,255,0.88)", maxWidth: 620 }}>
              Create a notebook for each subject, add your documents, and choose how you want to study them.
            </p>
          </div>
        </div>
      </div>

      <div className="ap-header">
        <div>
          <p className="ap-eyebrow">Organize by subject</p>
          <h1 className="ap-title">Your notebooks</h1>
        </div>
        <button className="ap-iconbtn" onClick={onAddNotebook}>
          <Plus size={16} /> New notebook
        </button>
      </div>

      {error && <p role="alert" style={{ color: "var(--brick)", fontSize: 13 }}>{error}</p>}
      {loading ? (
        <p style={{ fontSize: 13, color: "var(--ink-soft)" }}>Loading your notebooks…</p>
      ) : modules.length === 0 ? (
        <div className="ap-empty ap-fade">
          <FolderIllustration />
          <b>Your first notebook starts with a subject</b>
          Create a notebook, then add lecture notes, readings, and other course documents as sources.
          <div style={{ marginTop: 14 }}>
            <button className="ap-iconbtn" onClick={onAddNotebook}>
              <Plus size={16} /> Create a notebook
            </button>
          </div>
        </div>
      ) : (
        <div className="ap-notebook-grid">
          {modules.map((module, index) => {
            const count = sourceCountByModule[module.id] || 0;
            return (
              <button
                type="button"
                className="ap-notebook-card ap-fade"
                style={{ animationDelay: `${Math.min(index, 8) * 0.035}s` }}
                key={module.id}
                onClick={() => onOpenNotebook(module.id)}
              >
                <BookOpen size={22} color="var(--dusk)" />
                <p className="ap-card-title" style={{ marginTop: 14 }}>{module.name}</p>
                <p className="ap-card-sub">{module.code || "Notebook"} · {count} source{count === 1 ? "" : "s"}</p>
                <p className="ap-card-sub" style={{ marginTop: 12, color: "var(--dusk)" }}>Open notebook →</p>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const STUDY_MODES = [
  { id: "summary", title: "Summary notes", description: "Turn key ideas into concise revision notes.", icon: FileText },
  { id: "infographic", title: "Infographic", description: "Review the main ideas in a visual layout.", icon: ImageIcon },
  { id: "mindmap", title: "Mind map", description: "See how topics and concepts connect.", icon: Network },
  { id: "video", title: "Video overview", description: "Explore a narrated, visual walkthrough.", icon: Video },
  { id: "audio", title: "Audio overview", description: "Listen to a conversational recap.", icon: Headphones },
  { id: "quiz", title: "Quiz", description: "Check what you understand with questions.", icon: CircleHelp },
  { id: "flashcards", title: "Flashcards", description: "Practise concepts with quick recall.", icon: Brain },
];

function NotebookWorkspace({ module, onBack, onEdit, onOpenStudy, onOpenQuiz }) {
  const maxGenerationSourceBytes = 4 * 1024 * 1024;
  const maxGenerationSources = 10;
  const [files, setFiles] = useState([]);
  const [selectedSourceIds, setSelectedSourceIds] = useState([]);
  const [selectedMode, setSelectedMode] = useState("summary");
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const [error, setError] = useState("");
  const [generationError, setGenerationError] = useState("");
  const [focus, setFocus] = useState("");
  const [backendStatus, setBackendStatus] = useState("checking");
  const [generating, setGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState("");
  const [studyResult, setStudyResult] = useState(null);

  useEffect(() => {
    let active = true;
    getStudyBackendStatus()
      .then((status) => {
        if (active) setBackendStatus(status.configured === true ? "ready" : "missing_key");
      })
      .catch(() => {
        if (active) setBackendStatus("unavailable");
      });
    return () => {
      active = false;
    };
  }, []);

  async function refresh() {
    try {
      const sources = await getFilesByModule(module.id);
      sources.sort((a, b) => b.uploadedAt - a.uploadedAt);
      setFiles(sources);
      setSelectedSourceIds(sources.map((source) => source.id));
      setError("");
    } catch {
      setError("Couldn't load this notebook's sources. Try refreshing the page.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, [module.id]);

  async function handleDelete(id) {
    try {
      await deleteFile(id);
      await refresh();
    } catch {
      setError("Couldn't remove this source. Please try again.");
    }
  }

  async function handleGenerate() {
    const selectedFiles = files.filter((file) => selectedSourceIds.includes(file.id));
    if (selectedFiles.length === 0) {
      setGenerationError("Select at least one source before generating study material.");
      return;
    }
    if (selectedFiles.length > maxGenerationSources) {
      setGenerationError(`Choose up to ${maxGenerationSources} sources for one generation. You can still keep more sources in the notebook.`);
      return;
    }
    const totalBytes = selectedFiles.reduce((total, file) => total + file.size, 0);
    if (totalBytes > maxGenerationSourceBytes) {
      setGenerationError("The selected sources are larger than 4 MB total. Choose fewer or smaller files.");
      return;
    }

    setGenerating(true);
    setGenerationError("");
    setStudyResult(null);
    setGenerationStep("Preparing selected sources…");
    try {
      const sources = await Promise.all(selectedFiles.map(async (file) => ({
        name: file.name,
        mimeType: file.mimeType,
        dataUrl: await blobToDataUrl(file.blob),
      })));
      setGenerationStep(
        selectedMode === "audio" || selectedMode === "video"
          ? "Creating your overview and narrated audio…"
          : `Generating ${selectedModeInfo?.title.toLowerCase() || "study material"} from ${sources.length} source${sources.length === 1 ? "" : "s"}…`
      );
      const result = await generateStudyMaterial({
        notebookName: module.name,
        mode: selectedMode,
        instructions: focus.trim(),
        sources,
      });
      setStudyResult(result);
      setGenerationStep("");
    } catch (generationFailure) {
      setGenerationError(generationFailure.message || "Study generation failed. Please try again.");
      setGenerationStep("");
    } finally {
      setGenerating(false);
    }
  }

  const selectedModeInfo = STUDY_MODES.find((mode) => mode.id === selectedMode);
  const selectedFileCount = files.filter((file) => selectedSourceIds.includes(file.id)).length;
  const selectedFileSize = files
    .filter((file) => selectedSourceIds.includes(file.id))
    .reduce((total, file) => total + file.size, 0);

  return (
    <div>
      <button className="ap-back" onClick={onBack}>
        <ChevronLeft size={18} /> All notebooks
      </button>
      <div className="ap-header" style={{ marginTop: 10 }}>
        <div>
          <p className="ap-eyebrow">{module.code || "Study notebook"}</p>
          <h1 className="ap-title">{module.name}</h1>
        </div>
        <button className="ap-iconbtn ghost" onClick={onEdit}>
          <Edit size={15} /> Edit
        </button>
      </div>

      <div className="ap-notebook-layout">
        <section>
          <div className="ap-header">
            <div>
              <p className="ap-eyebrow">Notebook sources</p>
              <h2 className="ap-section-title" style={{ margin: 0 }}>Your documents</h2>
            </div>
            <button className="ap-iconbtn" onClick={() => setShowUpload(true)}>
              <Upload size={15} /> Add sources
            </button>
          </div>
          <p className="ap-card-sub" style={{ margin: "8px 0 12px" }}>
            Select the documents you want to use for a study session. Files are saved on this device.
          </p>

          {loading ? (
            <p style={{ fontSize: 13, color: "var(--ink-soft)" }}>Loading sources…</p>
          ) : files.length === 0 ? (
            <div className="ap-empty">
              <FolderIllustration />
              <b>No sources yet</b>
              Add one or more course documents to start building this notebook.
              <div style={{ marginTop: 14 }}>
                <button className="ap-iconbtn" onClick={() => setShowUpload(true)}>
                  <Upload size={15} /> Upload documents
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 8 }}>
              <label className="ap-source-row" style={{ fontSize: 13, fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={selectedSourceIds.length === files.length}
                  onChange={(event) => setSelectedSourceIds(event.target.checked ? files.map((file) => file.id) : [])}
                />
                Select all {files.length} source{files.length === 1 ? "" : "s"}
              </label>
              {files.map((file) => {
                const Icon = fileIconFor(file.mimeType);
                return (
                  <div className="ap-source-row" key={file.id}>
                    <input
                      type="checkbox"
                      aria-label={`Use ${file.label || file.name} as a study source`}
                      checked={selectedSourceIds.includes(file.id)}
                      onChange={(event) => setSelectedSourceIds((current) =>
                        event.target.checked
                          ? [...current, file.id]
                          : current.filter((sourceId) => sourceId !== file.id)
                      )}
                    />
                    <Icon size={18} color="var(--dusk)" />
                    <button
                      type="button"
                      onClick={() => setPreviewFile(file)}
                      style={{ flex: 1, minWidth: 0, border: 0, background: "none", color: "inherit", textAlign: "left", cursor: "pointer" }}
                    >
                      <span className="ap-filecard-name" style={{ display: "block" }}>{file.label || file.name}</span>
                      <span className="ap-filecard-sub">{formatBytes(file.size)}</span>
                    </button>
                    <button className="ap-trash" onClick={() => handleDelete(file.id)} aria-label={`Remove ${file.name}`}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section style={{ marginTop: 28 }}>
          <div className="ap-header">
            <div>
              <p className="ap-eyebrow">Study your sources</p>
              <h2 className="ap-section-title" style={{ margin: 0 }}>Choose a format</h2>
            </div>
          </div>
          <p className="ap-card-sub" style={{ margin: "8px 0 14px" }}>
            Pick the way you want to learn. You can change formats whenever you like.
          </p>
          <div className="ap-study-mode-grid">
            {STUDY_MODES.map((mode) => {
              const Icon = mode.icon;
              return (
                <button
                  type="button"
                  className={`ap-study-mode ${selectedMode === mode.id ? "selected" : ""}`}
                  key={mode.id}
                  aria-pressed={selectedMode === mode.id}
                  onClick={() => setSelectedMode(mode.id)}
                >
                  <span className="ap-study-mode-top">
                    <Icon size={19} />
                    <span className="ap-kind-badge" style={{ background: "#f0eef7", color: "var(--ink-soft)" }}>
                      {backendStatus === "ready"
                        ? "OpenAI"
                        : backendStatus === "checking"
                          ? "Checking"
                          : backendStatus === "unavailable"
                            ? "Offline"
                            : "Needs key"}
                    </span>
                  </span>
                  <strong>{mode.title}</strong>
                  <span className="ap-card-sub">{mode.description}</span>
                </button>
              );
            })}
          </div>

          <div className="ap-soft-note" style={{ marginTop: 14 }}>
            {backendStatus === "ready"
              ? "Local OpenAI backend ready. Selected source files are sent to OpenAI for this request; usage may incur charges on your API account."
              : backendStatus === "checking"
                ? "Checking the local study backend…"
                : backendStatus === "unavailable"
                  ? "Couldn't reach the local study backend. Start the app with npm run dev and refresh this notebook."
                  : "The local backend can't find OPENAI_API_KEY. Add it to the terminal environment, then restart npm run dev. Never add the key to frontend code."}
          </div>
          <div className="ap-field" style={{ marginTop: 14 }}>
            <label htmlFor="study-focus">What should the material focus on? (optional)</label>
            <textarea
              id="study-focus"
              value={focus}
              maxLength={800}
              onChange={(event) => setFocus(event.target.value)}
              placeholder="e.g. Explain the differences between the three memory models."
              rows={3}
            />
          </div>
          <p className="ap-card-sub" style={{ margin: "0 0 10px" }}>
            Using {selectedFileCount} source{selectedFileCount === 1 ? "" : "s"} · {formatBytes(selectedFileSize)} selected
          </p>
          <button
            className="ap-iconbtn"
            type="button"
            disabled={backendStatus !== "ready" || selectedFileCount === 0 || generating}
            onClick={handleGenerate}
            title={backendStatus === "missing_key" ? "Set OPENAI_API_KEY in the local backend environment." : ""}
          >
            <Sparkles size={15} className={generating ? "ap-spin" : ""} />
            {generating ? "Generating…" : `Generate ${selectedModeInfo?.title || "study material"}`}
          </button>
          {generating && (
            <p className="ap-generation-status" role="status">
              <Sparkles size={15} className="ap-spin" /> {generationStep}
            </p>
          )}
          {generationError && (
            <p role="alert" style={{ color: "var(--brick)", fontSize: 13, marginTop: 10 }}>
              {generationError}
            </p>
          )}
          {studyResult && (
            <StudyMaterialResult result={studyResult} onClose={() => setStudyResult(null)} />
          )}

          <div className="ap-card" style={{ marginTop: 18, cursor: "default" }}>
            <p className="ap-card-title">Use your existing study tools</p>
            <p className="ap-card-sub" style={{ margin: "4px 0 12px" }}>
              Manual flashcards and quizzes remain available alongside generated study materials.
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="ap-iconbtn ghost" onClick={onOpenStudy}>Open flashcards</button>
              <button className="ap-iconbtn ghost" onClick={onOpenQuiz}>Open module quizzes</button>
            </div>
          </div>
        </section>
      </div>

      {error && <p role="alert" style={{ color: "var(--brick)", fontSize: 13, marginTop: 12 }}>{error}</p>}
      {showUpload && (
        <UploadModal
          modules={[module]}
          onClose={() => setShowUpload(false)}
          onUploaded={() => {
            setShowUpload(false);
            refresh();
          }}
        />
      )}
      {previewFile && <FilePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />}
    </div>
  );
}

function StudyMaterialResult({ result, onClose }) {
  const { material, mode } = result;
  const usage = result.usage || {};
  const seconds = Math.max(0.1, (result.durationMs || 0) / 1000).toFixed(1);

  return (
    <section className="ap-generated-result" aria-label="Generated study material">
      <div className="ap-header">
        <div>
          <p className="ap-eyebrow">Generated for {result.notebookName}</p>
          <h2 className="ap-title" style={{ fontSize: 21 }}>{material.title}</h2>
        </div>
        <button className="ap-iconbtn ghost" onClick={onClose}>Close</button>
      </div>
      <p className="ap-card-sub">Based on {result.sourceNames?.length || 0} selected source{result.sourceNames?.length === 1 ? "" : "s"}</p>

      {mode === "summary" && (
        <div>
          {material.sections.map((section, index) => (
            <div key={`${section.heading}-${index}`} style={{ marginTop: 16 }}>
              <h3 className="ap-card-title">{section.heading}</h3>
              <p style={{ color: "var(--ink-soft)", lineHeight: 1.65 }}>{section.body}</p>
            </div>
          ))}
          <ResultBulletList title="Key takeaways" items={material.keyTakeaways} />
        </div>
      )}

      {mode === "infographic" && (
        <div>
          <p className="ap-card-sub" style={{ marginTop: 8 }}>{material.subtitle}</p>
          <div className="ap-infographic-grid">
            {material.facts.map((fact, index) => (
              <article className="ap-infographic-fact" key={`${fact.heading}-${index}`}>
                <span className="ap-eyebrow">0{index + 1}</span>
                <h3 className="ap-card-title" style={{ marginTop: 8 }}>{fact.heading}</h3>
                <p className="ap-card-sub" style={{ lineHeight: 1.55 }}>{fact.description}</p>
              </article>
            ))}
          </div>
          <p className="ap-soft-note"><strong>Remember:</strong> {material.takeaway}</p>
        </div>
      )}

      {mode === "mindmap" && (
        <div>
          <div style={{ margin: "18px auto 0", maxWidth: 360, padding: 14, borderRadius: 999, background: "var(--dusk)", color: "#fff", textAlign: "center", fontWeight: 600 }}>
            {material.topic}
          </div>
          <div className="ap-mindmap-branches">
            {material.branches.map((branch, index) => (
              <article className="ap-mindmap-branch" key={`${branch.name}-${index}`}>
                <h3 className="ap-card-title">{branch.name}</h3>
                <ul style={{ paddingLeft: 18, color: "var(--ink-soft)", lineHeight: 1.6 }}>
                  {branch.ideas.map((idea, ideaIndex) => <li key={`${idea}-${ideaIndex}`}>{idea}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </div>
      )}

      {mode === "video" && <VideoOverviewResult scenes={material.scenes} audioDataUrl={result.audioDataUrl} />}

      {mode === "audio" && (
        <div>
          <p className="ap-card-sub" style={{ margin: "16px 0 8px" }}>AI-generated voice · transcript</p>
          <audio controls src={result.audioDataUrl} style={{ width: "100%" }}>
            Your browser does not support audio playback.
          </audio>
          <p style={{ color: "var(--ink-soft)", lineHeight: 1.7, whiteSpace: "pre-wrap", marginTop: 14 }}>{material.script}</p>
        </div>
      )}

      {mode === "quiz" && <GeneratedQuiz questions={material.questions} />}
      {mode === "flashcards" && <GeneratedFlashcards cards={material.cards} />}

      <p className="ap-result-meta">
        Generated in {seconds}s
        {Number.isFinite(usage.inputTokens) ? ` · ${usage.inputTokens.toLocaleString()} input tokens` : ""}
        {Number.isFinite(usage.outputTokens) ? ` · ${usage.outputTokens.toLocaleString()} output tokens` : ""}
        {mode === "audio" || mode === "video" ? " · AI-generated voice" : ""}
        {" · This preview isn't saved after you leave the notebook."}
      </p>
    </section>
  );
}

function ResultBulletList({ title, items }) {
  if (!items?.length) return null;
  return (
    <div style={{ marginTop: 18 }}>
      <h3 className="ap-card-title">{title}</h3>
      <ul style={{ paddingLeft: 20, color: "var(--ink-soft)", lineHeight: 1.65 }}>
        {items.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
      </ul>
    </div>
  );
}

function VideoOverviewResult({ scenes, audioDataUrl }) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const scene = scenes[sceneIndex];

  return (
    <div>
      <div className="ap-video-stage" aria-live="polite">
        <p className="ap-hero-eyebrow">Scene {sceneIndex + 1} of {scenes.length}</p>
        <h3 style={{ fontFamily: "Fraunces,serif", fontSize: 25, margin: "8px 0" }}>{scene.heading}</h3>
        <p style={{ color: "rgba(255,255,255,.82)", lineHeight: 1.6 }}>{scene.visual}</p>
        <p style={{ fontSize: 14, lineHeight: 1.6 }}>{scene.narration}</p>
      </div>
      <div className="ap-video-controls">
        <button
          className="ap-iconbtn ghost"
          disabled={sceneIndex === 0}
          onClick={() => setSceneIndex((index) => Math.max(0, index - 1))}
        >
          <ChevronLeft size={15} /> Previous
        </button>
        <span className="ap-card-sub">{sceneIndex + 1} / {scenes.length}</span>
        <button
          className="ap-iconbtn"
          disabled={sceneIndex >= scenes.length - 1}
          onClick={() => setSceneIndex((index) => Math.min(scenes.length - 1, index + 1))}
        >
          Next <ChevronLeft size={15} style={{ transform: "rotate(180deg)" }} />
        </button>
      </div>
      <p className="ap-card-sub" style={{ margin: "16px 0 8px" }}>Narrated slide overview · AI-generated voice</p>
      <audio controls src={audioDataUrl} style={{ width: "100%" }}>
        Your browser does not support audio playback.
      </audio>
    </div>
  );
}

function GeneratedQuiz({ questions }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const score = questions.reduce(
    (total, question, index) => total + (answers[index] === question.correctIndex ? 1 : 0),
    0
  );

  return (
    <div style={{ marginTop: 16 }}>
      {submitted && (
        <div className="ap-soft-note" role="status">
          You got {score} of {questions.length} correct ({Math.round((score / questions.length) * 100)}%).
        </div>
      )}
      {questions.map((question, questionIndex) => (
        <div className="ap-card" style={{ cursor: "default", marginTop: 10 }} key={`${question.prompt}-${questionIndex}`}>
          <p className="ap-card-title">{questionIndex + 1}. {question.prompt}</p>
          <div style={{ display: "grid", gap: 7, marginTop: 12 }}>
            {question.options.map((option, optionIndex) => {
              const isSelected = answers[questionIndex] === optionIndex;
              const isCorrect = submitted && question.correctIndex === optionIndex;
              const isWrongSelection = submitted && isSelected && !isCorrect;
              return (
                <button
                  type="button"
                  className={`ap-quiz-answer ${isSelected ? "selected" : ""} ${isCorrect ? "correct" : ""} ${isWrongSelection ? "incorrect" : ""}`}
                  key={`${option}-${optionIndex}`}
                  disabled={submitted}
                  onClick={() => setAnswers((current) => ({ ...current, [questionIndex]: optionIndex }))}
                >
                  {String.fromCharCode(65 + optionIndex)}. {option}
                </button>
              );
            })}
          </div>
          {submitted && <p className="ap-card-sub" style={{ marginTop: 10 }}>{question.explanation}</p>}
        </div>
      ))}
      <button
        className="ap-iconbtn"
        disabled={submitted || Object.keys(answers).length !== questions.length}
        onClick={() => setSubmitted(true)}
      >
        <Check size={15} /> Check answers
      </button>
    </div>
  );
}

function GeneratedFlashcards({ cards }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const card = cards[index];

  function moveTo(nextIndex) {
    setIndex(nextIndex);
    setRevealed(false);
  }

  return (
    <div style={{ marginTop: 16 }}>
      <p className="ap-card-sub">Card {index + 1} of {cards.length}</p>
      <button
        type="button"
        className="ap-generated-flashcard"
        onClick={() => setRevealed((value) => !value)}
        aria-label={revealed ? "Flashcard answer, click to reveal question" : "Flashcard question, click to reveal answer"}
        style={{ width: "100%", color: "var(--ink)", font: "600 18px Fraunces,serif" }}
      >
        {revealed ? card.back : card.front}
      </button>
      <div className="ap-flashcard-controls">
        <button className="ap-iconbtn ghost" disabled={index === 0} onClick={() => moveTo(index - 1)}>
          <ChevronLeft size={15} /> Previous
        </button>
        <button className="ap-iconbtn" disabled={index === cards.length - 1} onClick={() => moveTo(index + 1)}>
          Next <ChevronLeft size={15} style={{ transform: "rotate(180deg)" }} />
        </button>
      </div>
    </div>
  );
}

function UploadModal({ modules, onClose, onUploaded }) {
  const [moduleId, setModuleId] = useState(modules[0]?.id || "");
  const [kind, setKind] = useState("note");
  const [label, setLabel] = useState("");
  const [pendingFiles, setPendingFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState("");

  function pickFiles(fileList) {
    const selected = Array.from(fileList || []);
    setPendingFiles(selected);
    setLabel(selected.length === 1 ? selected[0].name.replace(/\.[^/.]+$/, "") : "");
    setError("");
  }

  async function submit(e) {
    e.preventDefault();
    if (pendingFiles.length === 0 || !moduleId) return;
    setSaving(true);
    try {
      const uploadedAt = Date.now();
      await addFiles(pendingFiles.map((file, index) => ({
        id: uid(),
        moduleId,
        name: file.name,
        kind,
        label: pendingFiles.length === 1
          ? label.trim() || file.name.replace(/\.[^/.]+$/, "")
          : file.name.replace(/\.[^/.]+$/, ""),
        mimeType: file.type || "application/octet-stream",
        size: file.size,
        uploadedAt: uploadedAt + index,
        blob: file,
      })));
      onUploaded();
    } catch {
      setError("Couldn't save these files. Your browser may be low on storage; try fewer or smaller files.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="ap-modal-backdrop" onClick={onClose}>
      <div className="ap-modal" onClick={(e) => e.stopPropagation()}>
        <button className="ap-modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <p className="ap-eyebrow">Upload</p>
        <h1 className="ap-title" style={{ fontSize: 20, marginBottom: 14, clear: "both", paddingTop: 8 }}>
          Add sources
        </h1>
        <form onSubmit={submit}>
          {modules.length > 1 && <select className="ap-select-native" value={moduleId} onChange={(e) => setModuleId(e.target.value)}>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>}

          <div className="ap-row" style={{ marginBottom: 14 }}>
            <div className="ap-field" style={{ margin: 0 }}>
              <label htmlFor="lib-kind">Type</label>
              <select id="lib-kind" value={kind} onChange={(e) => setKind(e.target.value)}>
                <option value="note">Note</option>
                <option value="past-paper">Past paper</option>
              </select>
            </div>
            {pendingFiles.length === 1 && <div className="ap-field" style={{ margin: 0 }}>
              <label htmlFor="lib-label">Label</label>
              <input
                id="lib-label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. 2023 Paper 1"
              />
            </div>}
          </div>

          <label
            className={`ap-dropzone ${dragActive ? "drag" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              pickFiles(e.dataTransfer.files);
            }}
          >
            <Upload size={22} color="var(--dusk-soft)" />
            <p className="ap-dropzone-label">
              {pendingFiles.length > 0 ? (
                <>
                  <b>{pendingFiles.length} file{pendingFiles.length === 1 ? "" : "s"} selected</b>
                  {pendingFiles.length === 1 ? ` · ${pendingFiles[0].name}` : ""}
                </>
              ) : (
                <>
                  <b>Choose documents</b> or drag them here. PDF, image, or Word document
                </>
              )}
            </p>
            <input
              type="file"
              accept=".pdf,image/*,.doc,.docx,.txt,.md"
              multiple
              onChange={(e) => pickFiles(e.target.files)}
            />
          </label>

          <p className="ap-card-sub" style={{ marginTop: 10 }}>
            Add as many sources as your device's available browser storage allows.
          </p>
          {error && <p role="alert" style={{ color: "var(--brick)", fontSize: 13, marginTop: 10 }}>{error}</p>}
          <div style={{ marginTop: 16 }}>
            <button className="ap-iconbtn" type="submit" disabled={pendingFiles.length === 0 || saving}>
              <Check size={16} /> {saving ? "Saving…" : `Add ${pendingFiles.length || ""} source${pendingFiles.length === 1 ? "" : "s"}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FilePreviewModal({ file, onClose }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file.blob);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const isImage = file.mimeType?.startsWith("image/");
  const isPdf = file.mimeType === "application/pdf";

  return (
    <div className="ap-modal-backdrop" onClick={onClose}>
      <div className="ap-modal" onClick={(e) => e.stopPropagation()}>
        <button className="ap-modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <p className="ap-card-title" style={{ clear: "both", paddingTop: 8 }}>
          {file.label || file.name}
        </p>
        <p className="ap-card-sub" style={{ marginBottom: 12 }}>
          {formatBytes(file.size)}
        </p>

        {url && isImage && <img src={url} alt={file.name} />}
        {url && isPdf && <iframe src={url} title={file.name} />}
        {url && !isImage && !isPdf && (
          <p style={{ fontSize: 13, color: "var(--ink-soft)" }}>
            This file type can't be previewed in-app. Download it to open it.
          </p>
        )}

        {url && (
          <div style={{ marginTop: 14 }}>
            <a href={url} download={file.name} className="ap-iconbtn ghost" style={{ display: "inline-flex", textDecoration: "none" }}>
              <Download size={16} /> Download
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

function AppInfoModal({ modules, assessments, flashcards, quizzes, onClose }) {
  const moduleCount = modules.length;
  const assessmentCount = assessments.length;
  const libraryCount = flashcards.length;
  const quizCount = quizzes.length;
  const markedCount = assessments.filter((a) => a.status === "marked").length;
  const overdueCount = assessments.filter((a) => urgencyOf(a) === "overdue").length;

  return (
    <div className="ap-modal-backdrop" onClick={onClose}>
      <div className="ap-modal" onClick={(e) => e.stopPropagation()}>
        <button className="ap-modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <p className="ap-eyebrow">About</p>
        <h1 className="ap-title" style={{ marginBottom: 14 }}>Deadline Dojo</h1>
        <p style={{ marginBottom: 16, color: "var(--ink-soft)", lineHeight: 1.75 }}>
        A student study workspace for organizing course sources, choosing study formats, and keeping assignment deadlines in view.
        </p>
        <div style={{ display: "grid", gap: 10, marginBottom: 18 }}>
          <div className="ap-card" style={{ padding: 12 }}>
            <p className="ap-card-title" style={{ margin: 0, fontSize: 15 }}>Notebooks</p>
            <p className="ap-card-sub">{moduleCount} added</p>
          </div>
          <div className="ap-card" style={{ padding: 12 }}>
            <p className="ap-card-title" style={{ margin: 0, fontSize: 15 }}>Assessments</p>
            <p className="ap-card-sub">{assessmentCount} total • {markedCount} marked • {overdueCount} overdue</p>
          </div>
          <div className="ap-card" style={{ padding: 12 }}>
            <p className="ap-card-title" style={{ margin: 0, fontSize: 15 }}>Flashcards</p>
            <p className="ap-card-sub">{libraryCount} cards in the study deck</p>
          </div>
          <div className="ap-card" style={{ padding: 12 }}>
            <p className="ap-card-title" style={{ margin: 0, fontSize: 15 }}>Quizzes</p>
            <p className="ap-card-sub">{quizCount} custom quiz{quizCount === 1 ? "" : "zes"} across your modules</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="ap-iconbtn ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function DataToolsModal({ modules, assessments, flashcards, quizzes, onClose, onRestore }) {
  const fileInput = useRef(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState(false);

  async function exportBackup() {
    setBusy(true);
    setFeedback("");
    setError(false);
    try {
      const files = await getAllFiles();
      const serializedFiles = await Promise.all(
        files.map(async ({ blob, ...metadata }) => {
          if (!(blob instanceof Blob)) throw new Error(`Couldn't include "${metadata.name}" in the backup.`);
          return { ...metadata, dataUrl: await blobToDataUrl(blob) };
        })
      );
      const backup = {
        format: BACKUP_FORMAT,
        version: BACKUP_VERSION,
        exportedAt: new Date().toISOString(),
        data: { modules, assessments, flashcards, quizzes, files: serializedFiles },
      };
      downloadBlob(
        new Blob([JSON.stringify(backup)], { type: "application/json" }),
        `deadline-dojo-backup-${new Date().toISOString().slice(0, 10)}.json`
      );
      setFeedback(`Backup downloaded with ${modules.length} module${modules.length === 1 ? "" : "s"} and ${files.length} library file${files.length === 1 ? "" : "s"}.`);
    } catch (e) {
      setError(true);
      setFeedback(e.message || "Couldn't create your backup.");
    } finally {
      setBusy(false);
    }
  }

  function exportCalendar() {
    setFeedback("");
    setError(false);
    const count = assessments.filter((item) => item.status !== "marked" && isValidDueDate(item.dueDate)).length;
    if (!count) {
      setError(true);
      setFeedback("Add an unmarked assessment with a due date before exporting your calendar.");
      return;
    }
    downloadBlob(
      new Blob([createCalendarFile(assessments, modules)], { type: "text/calendar;charset=utf-8" }),
      "deadline-dojo-deadlines.ics"
    );
    setFeedback(`Calendar file downloaded with ${count} deadline${count === 1 ? "" : "s"}.`);
  }

  async function importBackup(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setFeedback("");
    setError(false);
    try {
      const data = validateBackup(JSON.parse(await file.text()));
      const restoredFiles = data.files.map(({ dataUrl, ...metadata }) => ({
        id: metadata.id,
        moduleId: metadata.moduleId,
        name: metadata.name,
        kind: metadata.kind,
        label: metadata.label,
        mimeType: metadata.mimeType,
        size: metadata.size,
        uploadedAt: metadata.uploadedAt,
        blob: dataUrlToBlob(dataUrl),
      }));
      const confirmed = window.confirm(
        `Restore ${data.modules.length} module${data.modules.length === 1 ? "" : "s"}, ${data.assessments.length} assessment${data.assessments.length === 1 ? "" : "s"}, ${data.quizzes.length} quiz${data.quizzes.length === 1 ? "" : "zes"}, and ${restoredFiles.length} library file${restoredFiles.length === 1 ? "" : "s"}? This replaces the data on this device.`
      );
      if (!confirmed) return;
      await onRestore({ ...data, files: restoredFiles });
      setFeedback("Backup restored. Your planner is up to date.");
    } catch (e) {
      setError(true);
      setFeedback(e.message || "Couldn't restore this backup.");
    } finally {
      event.target.value = "";
      setBusy(false);
    }
  }

  return (
    <div className="ap-modal-backdrop" onClick={busy ? undefined : onClose}>
      <div className="ap-modal" onClick={(e) => e.stopPropagation()}>
        <button className="ap-modal-close" onClick={onClose} aria-label="Close" disabled={busy}>
          <X size={18} />
        </button>
        <p className="ap-eyebrow">Your data</p>
        <h1 className="ap-title" style={{ marginBottom: 8 }}>Take it with you</h1>
        <p className="ap-card-sub" style={{ lineHeight: 1.6, marginBottom: 18 }}>
        Keep a portable copy of your notebooks and planner, or add your deadlines to another calendar. No account or sync service required.
        </p>

        <div className="ap-card" style={{ padding: 14 }}>
          <p className="ap-card-title" style={{ margin: "0 0 4px" }}>Full backup</p>
          <p className="ap-card-sub" style={{ marginBottom: 12 }}>
            Includes notebooks, assessments, quizzes, flashcards, and uploaded source files.
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="ap-iconbtn" onClick={exportBackup} disabled={busy}>
              <Download size={15} /> Download backup
            </button>
            <button className="ap-iconbtn ghost" onClick={() => fileInput.current?.click()} disabled={busy}>
              <Upload size={15} /> Restore backup
            </button>
            <input
              ref={fileInput}
              type="file"
              accept=".json,application/json"
              onChange={importBackup}
              style={{ display: "none" }}
            />
          </div>
        </div>

        <div className="ap-card" style={{ padding: 14, marginTop: 12 }}>
          <p className="ap-card-title" style={{ margin: "0 0 4px" }}>Calendar</p>
          <p className="ap-card-sub" style={{ marginBottom: 12 }}>
            Export unmarked assessment deadlines for Google, Apple, or Outlook Calendar.
          </p>
          <button className="ap-iconbtn ghost" onClick={exportCalendar} disabled={busy}>
            <CalendarClock size={15} /> Download .ics calendar
          </button>
        </div>

        {feedback && (
          <p role={error ? "alert" : "status"} style={{ color: error ? "var(--brick)" : "var(--sage)", fontSize: 13, marginTop: 14 }}>
            {feedback}
          </p>
        )}
      </div>
    </div>
  );
}

// ---------- Study (flashcards) ----------

const BOX_INTERVAL_DAYS = [0, 1, 3, 7, 14]; // index = box - 1
const DAY_MS = 86400000;

function isDue(card) {
  return !card.nextReview || card.nextReview <= Date.now();
}

function studyHeroStatus({ hasModules, hasCards, dueCount }) {
  if (!hasModules) return { text: "Add a module to start building flashcards.", belt: "No deck yet" };
  if (!hasCards) return { text: "No flashcards yet. Add your first one to start self-testing.", belt: "No deck yet" };
  if (dueCount === 0) return { text: "Nothing due for review right now. All caught up.", belt: "All reviewed" };
  return {
    text: `${dueCount} card${dueCount === 1 ? "" : "s"} due for review.`,
    belt: "Ready to study",
  };
}

function Study({ modules, flashcards, onAdd, onUpdate, onDelete }) {
  const [moduleFilter, setModuleFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [reviewing, setReviewing] = useState(false);

  const moduleMap = useMemo(() => {
    const m = {};
    modules.forEach((mod) => (m[mod.id] = mod));
    return m;
  }, [modules]);

  const visibleCards = moduleFilter === "all" ? flashcards : flashcards.filter((c) => c.moduleId === moduleFilter);
  const dueCards = visibleCards.filter(isDue);
  const status = studyHeroStatus({
    hasModules: modules.length > 0,
    hasCards: flashcards.length > 0,
    dueCount: dueCards.length,
  });

  if (reviewing) {
    return (
      <ReviewSession
        cards={dueCards}
        onUpdate={onUpdate}
        onFinish={() => setReviewing(false)}
      />
    );
  }

  return (
    <div>
      <div className="ap-hero ap-fade">
        <div className="ap-hero-inner">
          <div>
            <p className="ap-hero-eyebrow">Study</p>
            <h1 className="ap-hero-title">{status.text}</h1>
            <span className="ap-hero-belt">📖 {status.belt}</span>
          </div>
        </div>
      </div>

      <div className="ap-header">
        <div>
          <p className="ap-eyebrow">Study</p>
          <h1 className="ap-title">Flashcards</h1>
        </div>
        {modules.length > 0 && (
          <button className="ap-iconbtn" onClick={() => setShowAdd(true)}>
            <Plus size={16} /> Add card
          </button>
        )}
      </div>

      {modules.length === 0 ? (
        <div className="ap-empty ap-fade">
          <EmptyIllustration />
          <b>Add a module first</b>
          Flashcards are organized by module. Head to the Dashboard tab and add one, then come back to build your deck.
        </div>
      ) : (
        <>
          {modules.length > 1 && (
            <select
              className="ap-select-native"
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
            >
              <option value="all">All modules</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          )}

          {dueCards.length > 0 && (
            <button
              className="ap-iconbtn"
              style={{ width: "100%", justifyContent: "center", marginBottom: 16 }}
              onClick={() => setReviewing(true)}
            >
              <Sparkles size={16} /> Start review ({dueCards.length} due)
            </button>
          )}

          {visibleCards.length === 0 ? (
            <div className="ap-empty ap-fade">
              <EmptyIllustration />
              <b>No flashcards yet</b>
              Add key facts, definitions, or past-paper questions as flashcards to self-test with spaced repetition.
              <div style={{ marginTop: 14 }}>
                <button className="ap-iconbtn" onClick={() => setShowAdd(true)}>
                  <Plus size={16} /> Add a flashcard
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="ap-section-title">
                <span className="dot" style={{ background: "var(--dusk)" }} /> Your deck
              </p>
              {visibleCards.map((c, i) => {
                const mod = moduleMap[c.moduleId];
                return (
                  <div className="ap-flashcard-card ap-fade" style={{ animationDelay: `${Math.min(i, 8) * 0.03}s` }} key={c.id}>
                    <div className="ap-card-top">
                      <div style={{ flex: 1, cursor: "pointer" }} onClick={() => setEditingCard(c)}>
                        <p className="ap-flashcard-front">{c.front}</p>
                        <p className="ap-flashcard-back">{c.back}</p>
                        <p className="ap-filecard-sub" style={{ marginTop: 6 }}>
                          {mod ? mod.name : "Unknown module"}
                        </p>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                        <span className="ap-box-badge">
                          {isDue(c) ? "Due now" : `Box ${c.box}`}
                        </span>
                        <button className="ap-trash" onClick={() => onDelete(c.id)} title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </>
      )}

      {showAdd && (
        <FlashcardModal
          modules={modules}
          defaultModuleId={moduleFilter !== "all" ? moduleFilter : modules[0]?.id}
          onClose={() => setShowAdd(false)}
          onSubmit={(card) => {
            onAdd(card);
            setShowAdd(false);
          }}
        />
      )}

      {editingCard && (
        <FlashcardModal
          modules={modules}
          existing={editingCard}
          onClose={() => setEditingCard(null)}
          onSubmit={(patch) => {
            onUpdate(editingCard.id, patch);
            setEditingCard(null);
          }}
        />
      )}
    </div>
  );
}

function FlashcardModal({ modules, defaultModuleId, existing, onClose, onSubmit }) {
  const [moduleId, setModuleId] = useState(existing?.moduleId || defaultModuleId || modules[0]?.id || "");
  const [front, setFront] = useState(existing?.front || "");
  const [back, setBack] = useState(existing?.back || "");

  function submit(e) {
    e.preventDefault();
    if (!front.trim() || !back.trim() || !moduleId) return;
    onSubmit({ moduleId, front: front.trim(), back: back.trim() });
  }

  return (
    <div className="ap-modal-backdrop" onClick={onClose}>
      <div className="ap-modal" onClick={(e) => e.stopPropagation()}>
        <button className="ap-modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <p className="ap-eyebrow">{existing ? "Edit flashcard" : "New flashcard"}</p>
        <h1 className="ap-title" style={{ fontSize: 20, marginBottom: 14, clear: "both", paddingTop: 8 }}>
          {existing ? "Edit flashcard" : "Add a flashcard"}
        </h1>
        <form onSubmit={submit}>
          <select className="ap-select-native" value={moduleId} onChange={(e) => setModuleId(e.target.value)}>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          <div className="ap-field">
            <label htmlFor="fc-front">Front (question / term)</label>
            <input id="fc-front" value={front} onChange={(e) => setFront(e.target.value)} placeholder="e.g. What is Big-O of binary search?" />
          </div>
          <div className="ap-field">
            <label htmlFor="fc-back">Back (answer)</label>
            <input id="fc-back" value={back} onChange={(e) => setBack(e.target.value)} placeholder="e.g. O(log n)" />
          </div>
          <button className="ap-iconbtn" type="submit">
            <Check size={16} /> {existing ? "Save changes" : "Add to deck"}
          </button>
        </form>
      </div>
    </div>
  );
}

function ReviewSession({ cards, onUpdate, onFinish }) {
  const [queue, setQueue] = useState(() => [...cards].sort(() => Math.random() - 0.5));
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [gotItCount, setGotItCount] = useState(0);
  const [againCount, setAgainCount] = useState(0);

  const total = queue.length;
  const current = queue[index];
  const done = index >= total;

  function answer(correct) {
    if (!current) return;
    if (correct) {
      const newBox = Math.min((current.box || 1) + 1, 5);
      onUpdate(current.id, {
        box: newBox,
        nextReview: Date.now() + BOX_INTERVAL_DAYS[newBox - 1] * DAY_MS,
      });
      setGotItCount((n) => n + 1);
    } else {
      onUpdate(current.id, { box: 1, nextReview: Date.now() });
      setAgainCount((n) => n + 1);
    }
    setRevealed(false);
    setIndex((i) => i + 1);
  }

  if (total === 0) {
    onFinish();
    return null;
  }

  if (done) {
    return (
      <div>
        <div className="ap-hero ap-fade">
          <div className="ap-hero-inner">
            <div>
              <p className="ap-hero-eyebrow">Study</p>
              <h1 className="ap-hero-title">Session complete.</h1>
              <span className="ap-hero-belt">🥋 Nicely done</span>
            </div>
          </div>
        </div>
        <div className="ap-stats">
          <div className="ap-stat ap-fade">
            <span className="ap-stat-num">{gotItCount}</span>
            <span className="ap-stat-label">marked as known</span>
          </div>
          <div className="ap-stat ap-fade accent-gold" style={{ animationDelay: "0.05s" }}>
            <span className="ap-stat-num">{againCount}</span>
            <span className="ap-stat-label">need more review</span>
          </div>
        </div>
        <button className="ap-iconbtn" style={{ width: "100%", justifyContent: "center" }} onClick={onFinish}>
          Back to deck
        </button>
      </div>
    );
  }

  return (
    <div>
      <button className="ap-back" onClick={onFinish}>
        <ChevronLeft size={18} /> Exit session
      </button>

      <div className="ap-review-progress">
        <div className="ap-review-progress-fill" style={{ width: `${(index / total) * 100}%` }} />
      </div>
      <p className="ap-filecard-sub" style={{ marginBottom: 4 }}>
        Card {index + 1} of {total}
      </p>

      <div className="ap-review-stage">
        <div className="ap-flip-card ap-fade" key={current.id} onClick={() => setRevealed((r) => !r)}>
          <p className="ap-flip-card-text">{revealed ? current.back : current.front}</p>
        </div>
      </div>
      <p className="ap-flip-hint">{revealed ? "That's the answer" : "Tap the card to reveal the answer"}</p>

      {revealed && (
        <div className="ap-review-actions">
          <button className="ap-review-btn again" onClick={() => answer(false)}>
            <RotateCcw size={16} /> Review again
          </button>
          <button className="ap-review-btn got-it" onClick={() => answer(true)}>
            <Check size={16} /> Got it
          </button>
        </div>
      )}
    </div>
  );
}

// ---------- Study Plan ----------

const PLAN_HORIZON_DAYS = 7;

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function dayLabel(date, isToday, isTomorrow) {
  if (isToday) return "Today";
  if (isTomorrow) return "Tomorrow";
  return date.toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "short" });
}

// Builds a simple, transparent day-by-day plan:
// each day, rank modules by (assessment weight / days until due) for anything not yet marked,
// then fill any remaining focus slots with modules that have flashcards due.
function buildStudyPlan(modules, assessments, flashcards) {
  const today = startOfToday();
  const active = assessments.filter((a) => a.status !== "marked");

  const dueFlashcardsByModule = {};
  flashcards.forEach((c) => {
    if (isDue(c)) {
      dueFlashcardsByModule[c.moduleId] = (dueFlashcardsByModule[c.moduleId] || 0) + 1;
    }
  });

  const days = [];

  for (let i = 0; i < PLAN_HORIZON_DAYS; i++) {
    const day = addDays(today, i);
    const scoreByModule = {};
    const drivingAssessment = {}; // moduleId -> the assessment that produced the top score for it

    active.forEach((a) => {
      const due = new Date(a.dueDate + "T00:00:00");
      const daysUntil = Math.max(1, Math.round((due - day) / DAY_MS));
      // skip assessments too far in the future to matter for this particular day
      if (due - day > 21 * DAY_MS) return;
      const score = Number(a.weight || 0) / daysUntil;
      if (!scoreByModule[a.moduleId] || score > scoreByModule[a.moduleId]) {
        scoreByModule[a.moduleId] = score;
        drivingAssessment[a.moduleId] = a;
      }
    });

    let ranked = Object.entries(scoreByModule)
      .sort((a, b) => b[1] - a[1])
      .map(([moduleId]) => moduleId);

    const items = ranked.slice(0, 2).map((moduleId) => ({
      moduleId,
      assessment: drivingAssessment[moduleId],
      flashcardsDue: dueFlashcardsByModule[moduleId] || 0,
    }));

    // fill remaining slot(s) with modules that just have flashcards due
    if (items.length < 2) {
      const usedIds = new Set(items.map((it) => it.moduleId));
      const flashOnly = Object.entries(dueFlashcardsByModule)
        .filter(([moduleId]) => !usedIds.has(moduleId))
        .sort((a, b) => b[1] - a[1]);
      for (const [moduleId, count] of flashOnly) {
        if (items.length >= 2) break;
        items.push({ moduleId, assessment: null, flashcardsDue: count });
      }
    }

    days.push({ date: day, items });
  }

  return days;
}

function Plan({ modules, assessments, flashcards, moduleMap }) {
  const today = startOfToday();
  const plan = useMemo(() => buildStudyPlan(modules, assessments, flashcards), [modules, assessments, flashcards]);

  const horizonWeight = useMemo(() => {
    const seen = new Set();
    let sum = 0;
    let count = 0;
    assessments
      .filter((a) => a.status !== "marked")
      .forEach((a) => {
        const due = new Date(a.dueDate + "T00:00:00");
        if (due >= today && due - today <= (PLAN_HORIZON_DAYS - 1) * DAY_MS && !seen.has(a.id)) {
          seen.add(a.id);
          sum += Number(a.weight || 0);
          count += 1;
        }
      });
    return { sum, count };
  }, [assessments]);

  const hasAnything = plan.some((d) => d.items.length > 0);

  return (
    <div>
      <div className="ap-hero ap-fade">
        <div className="ap-hero-inner">
          <div>
            <p className="ap-hero-eyebrow">Plan</p>
            <h1 className="ap-hero-title">Your next {PLAN_HORIZON_DAYS} days</h1>
            <span className="ap-hero-belt">
              🗓️ {horizonWeight.count > 0 ? `${horizonWeight.count} assessments · ${horizonWeight.sum}% at stake` : "Nothing pressing"}
            </span>
          </div>
        </div>
      </div>

      {modules.length === 0 ? (
        <div className="ap-empty ap-fade">
          <EmptyIllustration />
          <b>Add a module first</b>
          Your study plan is built from your modules, assessments, and flashcard deck. Add a module on the Dashboard to get started.
        </div>
      ) : !hasAnything ? (
        <div className="ap-empty ap-fade">
          <EmptyIllustration />
          <b>Nothing to plan yet</b>
          Add assessment due dates or a few flashcards, and this page will turn them into an actual day-by-day schedule.
        </div>
      ) : (
        <>
          <p style={{ fontSize: 12, color: "var(--ink-soft)", marginBottom: 14 }}>
            Built from your assessment weights, due dates, and flashcards due for review. No guesswork, just your own data.
          </p>
          {plan.map((d, i) => {
            const isToday = i === 0;
            const isTomorrow = i === 1;
            return (
              <div
                className={`ap-day-card ap-fade ${isToday ? "today" : ""}`}
                style={{ animationDelay: `${i * 0.03}s` }}
                key={d.date.toISOString()}
              >
                <p className="ap-day-label">
                  {dayLabel(d.date, isToday, isTomorrow)}
                  {isToday && <span className="today-chip">Focus today</span>}
                </p>
                {d.items.length === 0 ? (
                  <p className="ap-day-rest">Nothing scheduled. A good day to get ahead or rest.</p>
                ) : (
                  d.items.map((item, idx) => {
                    const mod = moduleMap[item.moduleId];
                    return (
                      <div className="ap-day-item" key={idx}>
                        <span
                          className="ap-day-item-dot"
                          style={{ background: item.assessment ? "var(--brick)" : "var(--sage)" }}
                        />
                        <div>
                          <p className="ap-day-item-title">{mod ? mod.name : "Unknown module"}</p>
                          <p className="ap-day-item-sub">
                            {item.assessment
                              ? `${item.assessment.title} due ${fmtDate(item.assessment.dueDate)} · worth ${item.assessment.weight}%`
                              : `${item.flashcardsDue} flashcard${item.flashcardsDue === 1 ? "" : "s"} due for review`}
                            {item.assessment && item.flashcardsDue > 0
                              ? ` · plus ${item.flashcardsDue} flashcard${item.flashcardsDue === 1 ? "" : "s"} due`
                              : ""}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}
