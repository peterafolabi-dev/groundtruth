import {test} from 'node:test';import assert from 'node:assert/strict';import {checkLine,marks} from '../src/checker.js';import {REAL} from '../src/real.js';import {PROJECTS} from '../src/data.js';
test('58 real lines, 40 from Tracka and 18 on water',()=>{assert.equal(REAL.length,58);assert.equal(REAL.filter(r=>r[0]=='T').length,40);assert.equal(REAL.filter(r=>r[0]=='W').length,18)});
test('the checker agrees with a person on 56 of 58',()=>assert.equal(REAL.filter(r=>checkLine(r[1]).checkable==r[3]).length,56));
test('15 of 18 water lines cannot be checked',()=>assert.equal(REAL.filter(r=>r[0]=='W'&&r[3]=='none').length,15));
test('a named bridge can be checked from the sky, a commemoration cannot',()=>{assert.equal(checkLine('Construction of Mayanka Bridge, Zing LGA, Taraba State').checkable,'satellite');assert.equal(checkLine('Commemoration of World Water Day').checkable,'none')});
test('marks never overlap and never leave the line',()=>{for(const r of REAL){let e=0;for(const[a,b]of marks(r[1])){assert.ok(a>=e&&b>a&&b<=r[1].length,r[1]);e=b}}});
test('three plots are empty, and 314 million was released for them',()=>{const n=PROJECTS.filter(p=>p.status=='none');assert.equal(n.length,3);assert.equal(Math.round(n.reduce((a,p)=>a+p.released,0)),314);assert.equal(Math.round(PROJECTS.reduce((a,p)=>a+p.released,0)),662)});
