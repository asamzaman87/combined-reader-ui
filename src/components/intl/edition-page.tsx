import voiceExamples from "@/data/expansion/ai-voices.json";
import Workshop from "./workshop";
import labels from "@/data/i18n/direct.json";
import pages from "@/data/i18n/editions.json";
import { localizedPath, LOCALE_TAGS } from "@/lib/i18n/locales";
import { AI_LANGUAGES as languages, AI_LANG_TAGS as tags } from "@/data/expansion/all-languages";
import { LANGUAGE_VOICES as voiceMap } from "@/data/expansion/language-voices";
import { VOICE_BY_ID } from "@/lib/server-voice/voice-catalog";
import Player from "@/components/expansion/language-speech-preview";
import {Copy,Index} from "./widgets";
import { EXTENSIONS as stores } from "@/data/extensions";
import "./direct.css";

const gpt=false;
const brand=gpt?"GPT Reader & Transcriber":"AI Readers";
const hub=gpt?"/chatgpt-read-aloud-languages":"/languages";
const prefix=gpt?"/chatgpt-read-aloud/":"/language/";
type Edition=keyof typeof labels;
const defaults:Record<Edition,string>={hi:"hindi",ja:"japanese",ko:"korean",th:"thai",vi:"vietnamese","zh-cn":"chinese","zh-tw":"chinese"};
type Guide={clips?:string[];provider?:string;style?:string;title:string;body:string;example?:string;topic?:string;tip?:string;partner?:string;kind?:string};
function info(locale:Edition,path:string){
  const t=labels[locale];
  const tag=LOCALE_TAGS[locale];
  const display=new Intl.DisplayNames(tag,{type:"language"});
  function name(slug:string){return display.of(tags[slug])||slug;}
  const language=path.startsWith(prefix)?languages.find(x=>prefix+x.slug===path):undefined;
  const guides=pages[locale] as Record<string,Guide>;
  const guide=guides[path];
  const basics:Record<string,[string,string]>={
    "/":[gpt?t.gHome:t.aHome,gpt?t.gIntro:t.aIntro],
    "/help":[t.help,t.fix],"/install":[t.setup,t.install],
    "/blog":[gpt?t.gBlog:t.aBlog,t.topics],
    [hub]:[t.languages,t.other]
  };
  const topic=language?name(language.slug):"";
  const [title,description]=language?[topic+" · "+(gpt?t.reply:t.tts),topic+" — "+(gpt?t.promptHow:t.aListen)]:
    guide?[guide.title,guide.body]:basics[path]||["",""];
  return {t,tag,name,language,guides,guide,title,description};
}
export function editionMeta(locale:Edition,path:string){
  const {title,description}=info(locale,path);
  return {title:title+" | "+brand,description:title+" — "+description};
}
export default function EditionPage({locale,path}:{locale:Edition;path:string}){
  const {t,tag,name,language,guides,guide,title,description}=info(locale,path);
  const url=(target:string)=>localizedPath(locale,target);
  const items=path===hub?languages.map(x=>({title:name(x.slug)+" · "+(x.nativeName||new Intl.DisplayNames(tags[x.slug],{type:"language"}).of(tags[x.slug])),url:url(prefix+x.slug)})).sort((a,b)=>a.title.localeCompare(b.title,tag)):[];
  const speech=language||languages.find(x=>x.slug===defaults[locale])!;
  const voices=(voiceMap[speech.slug]||[]).flatMap(id=>{
    const v=VOICE_BY_ID.get(id);
    return v?[{id,label:[v.name,new Intl.DisplayNames(tag,{type:"language"}).of(v.locale) || v.locale,v.gender==="Male"?t.male:t.female].join(" · "),locale:v.locale}]:[];
  });
  const sample=language?language.samples[0].text:guide&&path.startsWith("/blog/")?guide.body+" "+guide.example:t.sample;
  const speechTag=tags[speech.slug];
  const speechProps={lang:speechTag,dir:"auto" as const};
  const preview=<section className="panel"><h2>{t.listen} · {name(speech.slug)}</h2>
    <Player key={speech.slug} initialText={sample} voices={voices} direction={speech.direction==="rtl"?"rtl":"ltr"} lang={speechTag}
     languageName={name(speech.slug)} filename={speech.slug+"-preview"} textLabel={t.text} labels={t}/></section>;
  const blog=Object.entries(guides).filter(([p])=>p.startsWith("/blog/"));
  const index=blog.findIndex(([p])=>p===path);
  const peers=blog.filter(([,g])=>g.topic===guide?.topic);
  const pos=peers.findIndex(([p])=>p===path);
  const related=index>=0?[...peers.slice(pos+1),...peers.slice(0,pos)].slice(0,2):[];
  const install=<section><h2>{t.choose}</h2>{stores.filter(store=>!guide?.provider||("slug" in store&&store.slug===guide.provider)).map(store=><div key={store.name}><strong>{store.name}</strong><div className="actions">
    {(["chrome","firefox","edge"] as const).map(browser=>store[browser]?<a key={browser} href={store[browser]}>{browser[0].toUpperCase()+browser.slice(1)}</a>:null)}
  </div></div>)}</section>;
  const example=guide?.style?voiceExamples.find(v=>v.slug===guide.style):null;
  const workbench=/pdf|word|epub|audiobook|dialogue|voice-over|character|script|time|length|calculator|text-to-mp3|to-subtitles|long-text|cast-audio|two-voice|narration|read-webpages/.test(path);
  const exercise=guide?.kind==="notes"||path.includes("transcri")||path.includes("dictat")||path.includes("voice-typing");
  const origin="https://www.ai-readers.com";
  const schema={"@context":"https://schema.org","@type":index>=0?"Article":"WebPage",name:title,headline:title,description,inLanguage:tag,url:origin+url(path)};
  return <div className="reader-local">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
    <nav aria-label={t.menu}><a href={url("/")}>{brand}</a><a href={url(hub)}>{t.languages}</a><a href={url("/blog")}>{t.blog}</a><a href={url("/help")}>{t.help}</a><a href={url("/install")}>{t.setup}</a></nav>
    <main>
      {path!=="/"&&<p><a href={url("/")}>{t.home}</a> / {language?<a href={url(hub)}>{t.languages}</a>:index>=0?<a href={url("/blog")}>{t.blog}</a>:title}</p>}
      <h1>{title}</h1>
      <p className="intro">{description}</p>
      {path==="/"&&<><div className="actions"><a href={url("/install")}>{t.setup}</a><a href={url(hub)}>{t.other}</a></div>{preview}<h2>{t.topics}</h2>
      <Index label={t.search} lang={tag} items={Object.entries(guides).filter(([p])=>!p.startsWith("/blog/")).map(([p,g])=>({title:g.title,url:url(p)}))}/></>}
      {path==="/install"&&install}
      {path==="/help"&&<><p>{t.unavailable}</p><p>{t.stale}</p>{preview}</>}
      {path===hub&&<Index label={t.search} lang={tag} items={items}/>}
      {path==="/blog"&&<Index label={t.search} lang={tag} items={blog.map(([p,g])=>({title:g.title,url:url(p),topic:g.topic}))}/>}
      {language&&<>
        <h2>{t.example}</h2>{language.samples.map((sample,i)=><p key={i} className="sample" {...speechProps}>{sample.text}</p>)}
        {preview}
        <h2>{t.pronunciation}</h2><p>{t.compare}</p>
        <strong>{t.original}</strong><p className="sample" {...speechProps}>{language.edgeCase.text}</p>
        <strong>{t.rewrite}</strong><p className="sample" {...speechProps}>{language.edgeCase.rewritten}</p>
        <p>{t.speedTip}</p><a href={url(hub)}>{t.other}</a>
      </>}
      {guide&&<article>
        <strong>{t.condensed}</strong>
        {example&&<section><h2>{t.example}</h2><p className="sample" lang="en">{example.script}</p></section>}
        {guide.clips?.length?<section><h2>{t.clips}</h2><div className="samples">{guide.clips.map(file=>{
          const name=file.split("/").pop()!.replace(/\.\w+$/,"").replace(/--/g," · ").replace(/-/g," ");
          const provider=file.split("/")[2];
          const label=(provider==="chatgpt-native"?"ChatGPT":provider==="styles"?"Microsoft":provider.replace("-reader",""))+" · "+name;
          return <div key={file}><p>{label}</p><audio controls preload="none" src={file} aria-label={label}/></div>;
        })}</div></section>:null}
        {guide.provider&&install}
        {guide.example&&<section className="panel"><h2>{t.tryIt}</h2><p>{guide.example}</p>{guide.tip&&<p>{guide.tip}</p>}</section>}
        {workbench?<Workshop t={t} voices={voices} lang={tag} path={path} initialText={sample}/>:((guide.kind==="voice"||index>=0&&!exercise)&&preview)}
        {!workbench&&(exercise||index>=0)&&<section className="panel"><h2>{t.workshop}</h2><label>{t.draft}<textarea rows={5} maxLength={5000} dir="auto" /></label></section>}
        {guide.partner&&<div className="actions"><a href={url(guide.partner)}>{guides[guide.partner]?.title||info(locale,guide.partner).title}</a></div>}
        {related.length>0&&<><h2>{t.more}</h2><ul>{related.map(([p,g])=><li key={p}><a href={url(p)}>{g.title}</a></li>)}</ul></>}
        <a href={path} hrefLang="en">{t.details}</a>
      </article>}
      {(language||path==="/"||path==="/help"||guide?.kind==="voice")&&<><h2>{t.faq}</h2>
      <details><summary>{t.sameVoice}</summary><p>{t.depends}</p></details>
      <details><summary>{t.question}</summary><p>{t.answer}</p></details>
      <details><summary>{t.silent}</summary><p>{t.fix}</p></details></>}
      {path!=="/install"&&<div className="actions"><a href={url("/install")}>{t.setup} · {brand}</a></div>}
    </main>
    <footer><a href={path} hrefLang="en">{t.english}</a><a href="/privacy-policy" hrefLang="en">{t.privacy} (English)</a><a href={gpt?"/terms-of-service":"/terms-of-use"} hrefLang="en">{t.terms} (English)</a></footer>
  </div>;
}
