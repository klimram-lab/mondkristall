// Platzhalter: In dieser Fassung gibt es nur den Kristall und den Flug.
const Shut={mode:false,win:false,any:()=>false,has:P=>!!solid.part&&Paint.get(solid.part[solid.P.indexOf(P)])===Paint.DARK};
for(const k of['tap','window','setMode','setCord','all','build','restart','follow','uniforms'])Shut[k]=()=>{};
const Pick={on:false,compound:false,flight:false,moving:()=>false};
for(const k of['start','stop','reset','step','drag','push','tap','toggle','build','cam','fly','halt','land','round'])Pick[k]=()=>{};
const Chrono={cross(){},reset(){},hold:()=>false};
