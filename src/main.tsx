import {useLayoutEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {useVirtualizer} from '@tanstack/react-virtual';
import './style.css';

type Row={id:string; height:number};
const loading={id:'loading',height:38};
const makeRows=(start:number,n:number)=>Array.from({length:n},(_,i)=>({id:'msg-'+(start+i),height:52+(start+i)%3*10}));
const starter=[loading,...makeRows(101,48)];
const batch=makeRows(89,12);
type Position={id:string;inset:number};
type Report={before:Position;after:Position;offset:number;screen:number;disappeared:boolean};
function Panel({stable}:{stable:boolean}){
 const [rows,setRows]=useState(starter);
 const [report,setReport]=useState<Report|null>(null);
 const [busy,setBusy]=useState(false);
 const ref=useRef<HTMLDivElement>(null);
 const pending=useRef<{before:Position;offset:number;disappeared:boolean}|null>(null);
 const calc=useVirtualizer({count:rows.length,getScrollElement:()=>ref.current,estimateSize:i=>rows[i].height,getItemKey:i=>rows[i].id,overscan:6});
 function position(data:Row[],offset:number,excludeLoading:boolean):Position{
  let top=0;
  for(const row of data){if(top+row.height>offset && (!excludeLoading||row.id!=='loading'))return {id:row.id,inset:top-offset};top+=row.height}
  return {id:data.at(-1)!.id,inset:0};
 }
 function load(){
   const offset=ref.current!.scrollTop;
   const before=position(rows,offset,true);
   const naïve=position(rows,offset,false);
   pending.current={before,offset,disappeared:naïve.id==='loading'};
   setBusy(true);setRows([...batch,...starter.slice(1)]);
 }
 useLayoutEffect(()=>{
   const rec=pending.current; const el=ref.current;
   if(!rec||!el)return;
   pending.current=null;
   const index=rows.findIndex(r=>r.id===rec.before.id);
   const target=rows.slice(0,index).reduce((sum,r)=>sum+r.height,0)-rec.before.inset;
   // Write after the updated spacer is rendered; browser scroll anchoring is disabled in this fixture.
   el.scrollTop=stable?target:rec.offset;
   const after=stable?{id:rec.before.id,inset:rows.slice(0,index).reduce((sum,r)=>sum+r.height,0)-el.scrollTop}:position(rows,el.scrollTop,true);
   setReport({...rec,after,screen:el.scrollTop});setBusy(false);
 },[rows,stable]);
 function reset(){pending.current=null;setRows(starter);setReport(null);setBusy(false);if(ref.current)ref.current.scrollTop=0;}
 return <section aria-label={stable?'Stable row':'Raw offset'}>
  <div className="top"><div><span className="tag">{stable?'STRATEGY B':'STRATEGY A'}</span><h2>{stable?'Keep the row':'Keep the offset'}</h2></div><button className="secondary" onClick={reset}>Reset</button></div>
  <p>{stable?'Save the first visible message ID and its pixel distance from the viewport top. Older messages may be visible above it.':'Reuse scrollTop. At the top, the temporary loading row disappears when older messages arrive.'}</p>
  <button onClick={load} disabled={busy||!!report}>Prepend 12 older messages</button>
  <div ref={ref} className="viewport" tabIndex={0} role="region" aria-label="Message viewport"><div style={{height:calc.getTotalSize(),position:'relative'}}>
     {calc.getVirtualItems().map(v=>{const row=rows[v.index];return <div key={v.key} data-row-id={row.id} className={'row '+(row.id==='loading'?'loading':'')} style={{height:row.height,transform:'translateY('+v.start+'px)'}}>{row.id==='loading'?<span>◌ &nbsp; Loading row (temporary)</span>:<><span className="dot" aria-hidden="true">●</span><strong>Message {row.id.slice(4)}</strong><small>#{row.id.slice(4)}</small></>}</div>})}
  </div></div>
  <div className="readout" role="status">{report?<><strong>{report.before.id===report.after.id&&report.before.inset===report.after.inset?'Position preserved':'Reading position changed'}</strong><div><code>{report.before.id}</code> at {report.before.inset}px → <code>{report.after.id}</code> at {report.after.inset}px</div><small>scrollTop: {report.offset}px → {report.screen}px{report.disappeared?' · Loading row removed':''}</small></>:<>At the top, Message 101 starts 38px below the viewport edge. Scroll, or run the comparison from here.</>}</div>
 </section>;
}
function App(){return <main><header><span className="tag">FRONTEND LAB / 01</span><h1>Row Anchor Check</h1><p>Prepending older data should not send the reader somewhere else. Try the same operation in both lists and compare the first visible message.</p></header><div className="grid"><Panel stable={false}/><Panel stable/></div><footer>Local fixture with synthetic rows and deterministic mixed heights. This compares two app-level strategies; it does not claim TanStack Virtual is broken.</footer></main>}
createRoot(document.getElementById('root')!).render(<App/>);
