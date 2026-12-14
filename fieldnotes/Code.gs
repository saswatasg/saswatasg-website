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
 if(!Number.isFinite(at)||Math.abs(Date.now()-at)>90000||(!test&&env!=='production')||p.kind!=='signup'&&(!['v3.2','v3.3'].includes(p.version)||p.status!=='complete'||p.answers.consent!=='I am 18+ and agree to participate'||p.answers.region==='Outside India')||!/^[-a-f0-9]{36}$/.test(p.id)||p.kind!=='signup'&&!/^\w[\w-]{0,39}$/.test(p.source))return out({ok:false})
 lock.waitLock(9000)
 const minute=Math.floor(Date.now()/60000)
 const state=JSON.parse(props.getProperty('budget')||'{}')
 const count=state.minute===minute?state.count+1:1
 if(count>60)return out({ok:false,code:429})
 props.setProperty('budget',JSON.stringify({minute,count}))
 const cache=CacheService.getScriptCache()
 if(cache.get(nonce))return out({ok:false})
 cache.put(nonce,'1',200)
 if(p.kind==='signup')return saveSignup(SpreadsheetApp.openById(props.getProperty('BOOK')),p,test,nonce)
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
function saveSignup(book,p,test,nonce){
 if(p.consentVersion!=='contact-1'||p.consent!==true||(!p.updates&&!p.sampling)||typeof p.updates!=='boolean'||typeof p.sampling!=='boolean'||typeof p.email!=='string'||typeof p.name!=='string'||p.email.length>254||p.name.length>60||!/^\w[^\s@]*@[^\s@]+\.[^\s@]+$/.test(p.email)||/^[\s=+@-]|[\x00-\x1f]/.test(p.name))return out({ok:false})
 const sh=book.getSheetByName(test?'test_contacts':'contacts')
 if(sh.getRange(1,1,1,8).getValues()[0].join()!=='signup_id,date_utc,email,first_name,project_updates,sampling_invites,consent_version,test_flag')return out({ok:false})
 const n=sh.getLastRow()
 const found=n>1&&sh.getRange(2,1,n-1,1).createTextFinder(p.id).matchEntireCell(true).findNext()
 const fields=[p.email,p.name,p.updates,p.sampling,p.consentVersion,test]
 if(!found){
 const row=sh.getRange(n+1,1,1,8)
 sh.getRange(n+1,3,1,2).setNumberFormat('@')
 row.setValues([[p.id,new Date().toISOString().slice(0,10),...fields]])
 SpreadsheetApp.flush()
 }
 const stored=sh.getRange(found?found.getRow():n+1,1,1,8).getValues()[0]
 if(stored[0]!==p.id||JSON.stringify(stored.slice(2))!==JSON.stringify(fields))return out({ok:false,code:409})
 return out({ok:true,id:p.id,nonce})
}
