// Prayer times, Egyptian method (19.5 / 17.5 degrees), Cairo.
function prayers(d){
 const R=Math.PI/180,la=30.044*R,ln=31.236,u=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());
 const j=u/864e5-10957+.0, g=(357.529+.98560028*j)*R,q=280.459+.98564736*j,l=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,e=23.439*R;
 const ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l))/R/15,dc=Math.asin(Math.sin(e)*Math.sin(l));
 let eq=((q/15-ra)%24+24)%24; if(eq>12)eq-=24;
 const noon=12-ln/15-eq, H=a=>Math.acos((-Math.sin(a*R)-Math.sin(la)*Math.sin(dc))/(Math.cos(la)*Math.cos(dc)))/R/15;
 const asr=-Math.atan(1/(1+Math.tan(Math.abs(la-dc))))/R;
 return[['الفجر',noon-H(19.5)],['الظهر',noon],['العصر',noon+H(asr)],['المغرب',noon+H(.833)],['العشا',noon+H(17.5)]].map(([n,h])=>{
  const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(u+h*36e5)).split(':');
  return[n,p[0]*60+ +p[1]]});
}
