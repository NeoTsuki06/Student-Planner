"use strict";
const key = "student-planner-v1";
const defaults = [
  {id:"demo-1",title:"Подготовить доклад",subject:"Информатика",due:"2026-12-19",status:"В работе"},
  {id:"demo-2",title:"Решить задачи",subject:"Математика",due:"2026-12-21",status:"Запланировано"},
  {id:"demo-3",title:"Сдать лабораторную",subject:"Автоматика",due:"2026-12-23",status:"Запланировано"}
];
let tasks;
try { const data=localStorage.getItem(key); tasks=data===null?defaults:JSON.parse(data); if(!Array.isArray(tasks))tasks=defaults; }
catch {tasks=defaults;}
const $=id=>document.getElementById(id);
const form=$("form"), dialog=$("editor");
let editId=null;
function save(){try{localStorage.setItem(key,JSON.stringify(tasks));}catch{alert("Не удалось сохранить данные в браузере.");}render();}
function element(tag,txt,cls){const node=document.createElement(tag);node.textContent=txt;if(cls)node.className=cls;return node;}
function action(text,fn){const b=element("button",text);b.type="button";b.onclick=fn;return b;}
function formatDate(s){return s.split("-").reverse().join(".");}
function render(){
  const selection=$("subject").value;
  $("subject").replaceChildren(new Option("Все предметы",""),...Array.from(new Set(tasks.map(t=>t.subject))).sort().map(v=>new Option(v,v)));
  if(Array.from($("subject").options).some(o=>o.value===selection))$("subject").value=selection;
  const shown=tasks.filter(t=>(!$("subject").value||t.subject===$("subject").value)&&(!$("filter").value||t.status===$("filter").value)).sort((a,b)=>a.due.localeCompare(b.due));
  $("stats").textContent="Всего: "+tasks.length+" • Выполнено: "+tasks.filter(t=>t.status==="Выполнено").length+" • Показано: "+shown.length;
  $("tasks").replaceChildren();
  if(!shown.length)$("tasks").append(element("p","Нет задач по выбранным фильтрам.","empty"));
  for(const t of shown){
    const row=element("article","","task");
    const info=document.createElement("div");info.append(element("strong",t.title),element("small",t.subject));
    const actions=element("div","","actions");
    actions.append(action(t.status==="Выполнено"?"Вернуть":"Готово",()=>{t.status=t.status==="Выполнено"?"Запланировано":"Выполнено";save();}),action("Изменить",()=>openEditor(t)),action("Удалить",()=>{if(confirm("Удалить задачу?")){tasks=tasks.filter(x=>x.id!==t.id);save();}}));
    row.append(info,element("time",formatDate(t.due)),element("span",t.status,"status"),actions);$("tasks").append(row);
  }
}
function openEditor(t){
  editId=t?t.id:null;form.reset();$("editor-title").textContent=t?"Редактирование задачи":"Новая задача";
  if(t)for(const k of ["title","subject","due","status"])form.elements[k].value=t[k];
  dialog.showModal();
}
$("add").onclick=()=>openEditor(null);
$("cancel").onclick=()=>dialog.close();
$("subject").onchange=$("filter").onchange=render;
form.addEventListener("submit",e=>{
  e.preventDefault();const title=form.elements.title.value.trim(),subject=form.elements.subject.value.trim();
  if(!title||!subject){alert("Заполните название и предмет.");return;}
  const t={id:editId||((globalThis.crypto?.randomUUID?.())??String(Date.now())),title,subject,due:form.elements.due.value,status:form.elements.status.value};
  if(editId)tasks=tasks.map(x=>x.id===editId?t:x);else tasks.push(t);
  dialog.close();save();
});
render();
