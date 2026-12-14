function initialize() {
 const props=PropertiesService.getScriptProperties()
 const ss=SpreadsheetApp.getActiveSpreadsheet()
 if(!props.getProperty('SURVEY_SECRET'))props.setProperties({BOOK:ss.getId(),SURVEY_SECRET:Utilities.getUuid()+Utilities.getUuid()})
 const sh=ss.getSheetByName('responses')
 if(!ss.getSheetByName('test_responses')){
 const t=ss.insertSheet('test_responses')
 t.getRange(1,1,1,8).setValues(sh.getRange(1,1,1,8).getValues())
 t.setFrozenRows(1)
 }
}
function out(x){return ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON)}
function doPost(e){
 const lock=LockService.getScriptLock()
 try{
 const props=PropertiesService.getScriptProperties(),key=props.getProperty('SURVEY_SECRET')
 if(!key||e.postData.contents.length>16000)return out({ok:false})
 const {data,mac}=JSON.parse(e.postData.contents)
 const expected=Utilities.base64Encode(Utilities.computeHmacSha256Signature(data,key,Utilities.Charset.UTF_8))
 if(typeof mac!=='string'||mac.length!==expected.length)return out({ok:false})
 let diff=0
 for(let i=0;i<mac.length;i++)diff|=mac.charCodeAt(i)^expected.charCodeAt(i)
 if(diff)return out({ok:false})
 const {payload,at,nonce,env,test}=JSON.parse(data),p=JSON.parse(payload)
 if(!Number.isFinite(at)||Math.abs(Date.now()-at)>90000||(!test&&env!=='production')||p.version!=='v3.2'||p.status!=='complete'||p.answers.consent!=='I am 18+ and agree to participate'||p.answers.region==='Outside India'||!/^[-a-f0-9]{36}$/.test(p.id)||!/^\w[\w-]{0,39}$/.test(p.source))return out({ok:false})
 lock.waitLock(9000)
 const minute=Math.floor(Date.now()/60000)
 const state=JSON.parse(props.getProperty('budget')||'{}')
 const count=state.minute===minute?state.count+1:1
 if(count>60)return out({ok:false,code:429})
 props.setProperty('budget',JSON.stringify({minute,count}))
 const cache=CacheService.getScriptCache()
 if(cache.get(nonce))return out({ok:false})
 cache.put(nonce,'1',200)
 const sh=SpreadsheetApp.openById(props.getProperty('BOOK')).getSheetByName(test?'test_responses':'responses')
 if(sh.getRange(1,1,1,8).getValues()[0].join()!=='response_id,received_at_utc,version,module,status,source,duration_seconds,payload_json')return out({ok:false})
 const json=JSON.stringify({environment:env,test_flag:test,...p})
 const n=sh.getLastRow()
 const found=n>1&&sh.getRange(2,1,n-1,1).createTextFinder(p.id).matchEntireCell(true).findNext()
 if(found){
 if(sh.getRange(found.getRow(),8).getValue()!==json)return out({ok:false,code:409})
 }else{
 sh.appendRow([p.id,new Date().toISOString(),p.version,p.module,p.status,p.source,Math.round((p.completed-p.started)/1000),json])
 SpreadsheetApp.flush()
 if(sh.getRange(n+1,8).getValue()!==json)return out({ok:false})
 }
 return out({ok:true,id:p.id,nonce})
 }catch(err){return out({ok:false})}finally{if(lock.hasLock())lock.releaseLock()}
}
