"use client";

import {useState} from "react";

export function Copy({text, label, done}: {text:string; label:string; done:string}) {
  const [copied,setCopied]=useState(false);
  return <button type="button" onClick={async()=>{
    try {await navigator.clipboard.writeText(text);setCopied(true);window.setTimeout(()=>setCopied(false),2500);}
    catch { window.prompt(label,text); }
  }}>{copied?done:label}</button>
}

export function Index({items,label,lang}:{items:{title:string;url:string;topic?:string}[];label:string;lang:string}){
  const [query,change]=useState("");
  const normalize=(s:string)=>s.normalize("NFKC").toLocaleLowerCase(lang);
  const matches=items.filter(i=>normalize([i.topic,i.title].join(" ")).includes(normalize(query.trim())));
  return <section><label>{label} <input type="search" value={query} onChange={ev=>change(ev.target.value)}/></label>
    <output aria-live="polite"> {matches.length} / {items.length}</output>
    {Array.from(new Set(matches.map(i=>i.topic))).map(topic=>
      <div key={topic||"all"}>
        {topic&&<h2>{topic}</h2>}
        <ul className="directory">{matches.filter(i=>i.topic===topic).map(i=>
          <li key={i.url}><a href={i.url}>{i.title}</a></li>)}</ul>
      </div>)}</section>;
}
