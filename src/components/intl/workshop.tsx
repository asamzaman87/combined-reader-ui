"use client";

import {useMemo,useState,useRef} from "react";
import Player, {type PreviewVoice} from "@/components/expansion/language-speech-preview";
import {buildDocx,saveBlob} from "@/components/expansion/docx-download";

async function readDocument(file:File) {
  if (/\.pdf$/i.test(file.name)) {
    const {extractPdf}=await import("@/components/documents/pdf-extract");
    return (await extractPdf(file)).pages.map(page=>page.text).join("\n\n");
  }
  if (/\.epub$/i.test(file.name)){
    const {extractEpub}=await import("@/components/documents/epub-extract");
    return (await extractEpub(file)).chapters.map(part=>part.text).join("\n\n");
  }
  if (/\.docx$/i.test(file.name)){
    const {extractDocx,sectionAsSpeech}=await import("@/components/documents/docx-extract");
    return (await extractDocx(file)).sections.map(part=>sectionAsSpeech(part,{tables:true,tableHeaders:true,footnotes:null})).join("\n\n");
  }
  if(!/\.txt$/i.test(file.name)||file.size>2_000_000)throw new Error();
  return file.text();
}

export default function Workshop({t,voices,lang,path,initialText}:{t:Record<string,string>;voices:PreviewVoice[];lang:string;path:string;initialText:string}){
  const [text,change]=useState(initialText);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState(false);
  const [part,select]=useState(0);
  const [wpm,speed]=useState(150);
  const [seconds,time]=useState(60);
  const [bitrate,setBitrate]=useState(128);
  const request=useRef(0);
  const dialogue=/dialogue|character|cast-audiobook|two-voice/.test(path);
  const count=useMemo(()=>{
    if(typeof Intl.Segmenter!=="function")return text.trim().split(/\s+/).filter(Boolean).length;
    let n=0;
    const it=new Intl.Segmenter(lang,{granularity:"word"}).segment(text)[Symbol.iterator]();
    for(let part=it.next();!part.done;part=it.next()) if(part.value.isWordLike)n++;
    return n;
  },[lang,text]);
  const parts=useMemo(()=>text.split(dialogue?/\n/:/\n\s*\n/).flatMap(p=>{
    const list:string[]=[];
    let rest=p.trim();
    while(rest.length>4800){
      const boundary=rest.lastIndexOf(" ",4800);
      const end=boundary>3200?boundary:4800;
      list.push(rest.slice(0,end));rest=rest.slice(end);
    }
    if(rest) list.push(rest);
    return list;
  }),[dialogue,text]);
  const active=parts[part]||"";
  const [chosen,setChosen]=useState<Record<number,string>>({});
  const voice=chosen[part]||voices[dialogue?part%Math.max(voices.length,1):0]?.id;
  return <section className="panel">
    <h2>{t.workshop}</h2>
    <p>{t.fileTip}</p>
    <label>{t.file} · PDF, EPUB, DOCX, TXT
      <input type="file" accept=".txt,.pdf,.docx,.epub" onChange={async e=>{
        const file=e.target.files?.[0]; if(!file)return;
        e.target.value="";
        const id=++request.current;
        setLoading(true);setError(false);
        try{
          const result=(await readDocument(file)).trim();
          if(!result||result.length>500000)throw new Error();
          if(id===request.current){change(result);select(0);setChosen({});}
        }catch{if(id===request.current)setError(true);}
        finally{if(id===request.current)setLoading(false);}
      }}/>
    </label>
    {loading&&<p role="status">{t.wait}</p>}
    {error&&<p role="alert">{t.invalid}</p>}
    <label>{dialogue?t.lines:t.split}<textarea dir="auto" rows={6} value={text} disabled={loading} onChange={e=>{change(e.target.value);select(0);}}/></label>
    <div className="actions">
      <button disabled={!text.trim()} onClick={()=>saveBlob(new Blob([text],{type:"text/plain;charset=utf-8"}),"reader.txt")}>{t.saveText}</button>
      <button disabled={!text.trim()} onClick={()=>saveBlob(buildDocx(text.split("\n").map(value=>({kind:"paragraph",text:value})),t.workshop),"reader.docx")}>DOCX ↓</button>
      <button disabled={!text.trim()} onClick={()=>window.print()}>{t.printPdf}</button>
    </div>
    <div className="printCopy" dir="auto">{text}</div>
    <label>{t.perMinute} <input type="number" value={wpm||""} min="1" max="999" onChange={e=>speed(Number(e.target.value))}/></label>
    <output> {t.duration} · {wpm>0?Math.ceil(60*count/wpm):"—"} {t.seconds}</output>
    {path.includes("mp3")&&<div className="actions">
      <label>{t.seconds} <input type="number" min="0" value={seconds} onChange={e=>time(Math.max(0,Number(e.target.value)))}/></label>
      <label>kbps <select value={bitrate} onChange={e=>setBitrate(Number(e.target.value))}>{[64,96,128,192,256,320].map(v=><option key={v}>{v}</option>)}</select></label>
      <output>≈ {(seconds*bitrate/8000).toFixed(2)} MB</output>
    </div>}
    {parts.length>0&&<><div className="actions">
      <label>{t.part} <select value={part} onChange={e=>select(Number(e.target.value))}>{parts.map((_,i)=><option key={i} value={i}>{i+1} / {parts.length}</option>)}</select></label>
    </div><p>{t.partTip}</p>
    <Player key={part} initialText={active} initialVoice={voice} onVoice={id=>setChosen(m=>({...m,[part]:id}))} voices={voices} direction="ltr" lang={lang} languageName={lang} filename={"reader-"+String(part+1).padStart(3,"0")} textLabel={t.text} labels={t}/></>}
  </section>;
}
