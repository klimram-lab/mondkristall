// ── Deutsche Fachnamen. Intern bleiben die englischen Namen, sie stecken in gespeicherten Presets. ──
const Namen=(()=>{
const EN=k=>DATA[k].map(s=>s.n);
const PLAT=['Tetraeder','Würfel (Hexaeder)','Oktaeder','Dodekaeder','Ikosaeder'];
const ARCH=['Tetraederstumpf','Hexaederstumpf','Oktaederstumpf','Dodekaederstumpf','Ikosaederstumpf','Kuboktaeder','Kuboktaederstumpf','Rhombenkuboktaeder','Abgeschrägtes Hexaeder','Ikosidodekaeder','Ikosidodekaederstumpf','Rhombenikosidodekaeder','Abgeschrägtes Dodekaeder'];
// duale Körper in derselben Reihenfolge wie die archimedischen
const CAT=['Triakistetraeder','Triakisoktaeder','Tetrakishexaeder','Triakisikosaeder','Pentakisdodekaeder','Rhombendodekaeder','Disdyakisdodekaeder','Deltoidalikositetraeder','Pentagonikositetraeder','Rhombentriakontaeder','Disdyakistriakontaeder','Deltoidalhexekontaeder','Pentagonhexekontaeder'];
const JOHNSON=`Quadratpyramide
Fünfeckpyramide
Dreieckskuppel
Viereckskuppel
Fünfeckskuppel
Fünfecksrotunde
Verlängerte Dreieckspyramide
Verlängerte Quadratpyramide
Verlängerte Fünfeckpyramide
Verdreht verlängerte Quadratpyramide
Verdreht verlängerte Fünfeckpyramide
Dreiecksdoppelpyramide
Fünfecksdoppelpyramide
Verlängerte Dreiecksdoppelpyramide
Verlängerte Quadratdoppelpyramide
Verlängerte Fünfecksdoppelpyramide
Verdreht verlängerte Quadratdoppelpyramide
Verlängerte Dreieckskuppel
Verlängerte Viereckskuppel
Verlängerte Fünfeckskuppel
Verlängerte Fünfecksrotunde
Verdreht verlängerte Dreieckskuppel
Verdreht verlängerte Viereckskuppel
Verdreht verlängerte Fünfeckskuppel
Verdreht verlängerte Fünfecksrotunde
Verdrehtes Doppelkeildach (Gyrobifastigium)
Dreiecks-Orthodoppelkuppel
Quadrat-Orthodoppelkuppel
Quadrat-Gyrodoppelkuppel
Fünfecks-Orthodoppelkuppel
Fünfecks-Gyrodoppelkuppel
Fünfecks-Orthokuppelrotunde
Fünfecks-Gyrokuppelrotunde
Fünfecks-Orthodoppelrotunde
Verlängerte Dreiecks-Orthodoppelkuppel
Verlängerte Dreiecks-Gyrodoppelkuppel
Verlängerte Quadrat-Gyrodoppelkuppel (Pseudorhombenkuboktaeder)
Verlängerte Fünfecks-Orthodoppelkuppel
Verlängerte Fünfecks-Gyrodoppelkuppel
Verlängerte Fünfecks-Orthokuppelrotunde
Verlängerte Fünfecks-Gyrokuppelrotunde
Verlängerte Fünfecks-Orthodoppelrotunde
Verlängerte Fünfecks-Gyrodoppelrotunde
Verdreht verlängerte Dreiecksdoppelkuppel
Verdreht verlängerte Quadratdoppelkuppel
Verdreht verlängerte Fünfecksdoppelkuppel
Verdreht verlängerte Fünfeckskuppelrotunde
Verdreht verlängerte Fünfecksdoppelrotunde
Erweitertes Dreiecksprisma
Zweifach erweitertes Dreiecksprisma
Dreifach erweitertes Dreiecksprisma
Erweitertes Fünfecksprisma
Zweifach erweitertes Fünfecksprisma
Erweitertes Sechsecksprisma
Para-zweifach erweitertes Sechsecksprisma
Meta-zweifach erweitertes Sechsecksprisma
Dreifach erweitertes Sechsecksprisma
Erweitertes Dodekaeder
Para-zweifach erweitertes Dodekaeder
Meta-zweifach erweitertes Dodekaeder
Dreifach erweitertes Dodekaeder
Meta-zweifach beschnittenes Ikosaeder
Dreifach beschnittenes Ikosaeder
Erweitertes dreifach beschnittenes Ikosaeder
Erweiterter Tetraederstumpf
Erweiterter Hexaederstumpf
Zweifach erweiterter Hexaederstumpf
Erweiterter Dodekaederstumpf
Para-zweifach erweiterter Dodekaederstumpf
Meta-zweifach erweiterter Dodekaederstumpf
Dreifach erweiterter Dodekaederstumpf
Verdrehtes Rhombenikosidodekaeder
Para-zweifach verdrehtes Rhombenikosidodekaeder
Meta-zweifach verdrehtes Rhombenikosidodekaeder
Dreifach verdrehtes Rhombenikosidodekaeder
Beschnittenes Rhombenikosidodekaeder
Para-verdrehtes beschnittenes Rhombenikosidodekaeder
Meta-verdrehtes beschnittenes Rhombenikosidodekaeder
Zweifach verdrehtes beschnittenes Rhombenikosidodekaeder
Para-zweifach beschnittenes Rhombenikosidodekaeder
Meta-zweifach beschnittenes Rhombenikosidodekaeder
Verdrehtes zweifach beschnittenes Rhombenikosidodekaeder
Dreifach beschnittenes Rhombenikosidodekaeder
Trigondodekaeder (abgeschrägtes Disphenoid)
Abgeschrägtes Quadratantiprisma
Sphenocorona
Erweiterte Sphenocorona
Sphenomegacorona
Hebesphenomegacorona
Disphenocingulum
Bilunabirotunde
Dreieckige Hebesphenorotunde`.split('\n');
const map=new Map();
EN('platonisch').forEach((n,i)=>map.set(n,PLAT[i]));
EN('archimedisch').forEach((n,i)=>{map.set(n,ARCH[i]);map.set('Dual: '+n,CAT[i])});
EN('johnson').forEach((n,i)=>map.set(n,`${JOHNSON[i]} (J${i+1})`));
const one=n=>map.get(n)||n.replace(/^(\d+)-seitiges (Anti)?[Pp]risma$/,(m,k,a)=>`${k}-seitiges ${a?'Antiprisma':'Prisma'}`);
// auch angedockte Gebilde „A + B“
return n=>String(n).split(' + ').map(one).join(' + ')})();
