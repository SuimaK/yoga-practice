const fs=require('fs');for(const file of ['mars-archive.schema.json','gym-pack.schema.json','yoga-pack.schema.json'])fs.copyFileSync('assets/'+file,'dist/'+file);
