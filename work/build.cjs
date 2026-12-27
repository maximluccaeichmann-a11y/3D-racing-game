const fs=require('fs'),read=n=>fs.readFileSync('work/'+n,'utf8');
fs.writeFileSync('outputs/Nightshift.html',read('base.html').replace('__PILOT__',()=>fs.readFileSync('work/pilot.png').toString('base64')).replace('/*THREE*/',()=>read('three.js')).replace('/*GAME*/',()=>read('game.js')))


