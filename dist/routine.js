/* Personal routines are loaded only from local data. */
const YOGA_PACKS=typeof MarsStorage!=='undefined'?MarsStorage.get('yogaPacks',[]):[];
const loadedYoga=yogaContent(Array.isArray(YOGA_PACKS)?YOGA_PACKS:[]);
const CATALOG={schemaVersion:'3.0.0',version:'local-content',common:YOGA_BASE,exercises:loadedYoga.exercises,assets:loadedYoga.assets,programs:{},blocks:{}};
const ROUTINES=loadedYoga.routines;
const LEGACY_STEPS=Object.assign({},...YOGA_PACKS.filter(p=>p.legacySteps).map(p=>p.legacySteps));
if(typeof MarsStorage!=='undefined')for(const [key,s]of MarsStorage.entries())if(key.startsWith('session-')&&s?.routineSnapshot&&!ROUTINES[s.routineId]&&validYogaRoutine(s.routineSnapshot))ROUTINES[s.routineId]={...s.routineSnapshot,snapshotOnly:true};
let ACTIVE_ROUTINE_ID=typeof MarsStorage!=='undefined'?MarsStorage.get('activeRoutine',''):'';
if(!ROUTINES[ACTIVE_ROUTINE_ID])ACTIVE_ROUTINE_ID=Object.keys(ROUTINES)[0]||'';
let ROUTINE=ROUTINES[ACTIVE_ROUTINE_ID]||YOGA_BASE;
