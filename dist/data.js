let BLOCKS=[],EXERCISES=[],STEPS=[],SAFETY='',STOP='',PLAN=null,PLAN_PREFS={};
try{PLAN_PREFS=JSON.parse(localStorage.getItem('yoga27:prefs-'+ACTIVE_ROUTINE_ID))||{}}catch{}
function rebuildRoutine(){PLAN=buildPracticePlan(ROUTINE,PLAN_PREFS,CATALOG.exercises);BLOCKS=PLAN.blocks.map(b=>({id:b.id,name:b.titleRu,sub:b.notesRu,minutes:Math.round(b.budgetSeconds/60*10)/10,notes:b.notesRu}));EXERCISES=PLAN.exercises;STEPS=PLAN.steps;SAFETY=ROUTINE.safety.preStartRu;STOP=ROUTINE.safety.stopRu+' '+ROUTINE.safety.emergencyRu;}
rebuildRoutine();
