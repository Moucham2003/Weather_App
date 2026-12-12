// Open-Meteo: free, no API key needed
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

// Weather codes -> readable text
const WEATHER_CODES = {
  0: "Clear sky", 1: "Mostly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Fog", 48: "Freezing fog",
  51: "Light drizzle", 53: "Drizzle", 55: "Heavy drizzle",
  56: "Freezing drizzle", 57: "Heavy freezing drizzle",
  61: "Light rain", 63: "Rain", 65: "Heavy rain",
  66: "Freezing rain", 67: "Heavy freezing rain",
  71: "Light snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains",
  80: "Light showers", 81: "Showers", 82: "Heavy showers",
  85: "Snow showers", 86: "Heavy snow showers",
  95: "Thunderstorm", 96: "Thunderstorm with hail", 99: "Severe thunderstorm with hail"
};

const $ = selector => document.querySelector(selector);
const symbols = {
  search:'M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  locate:'M2 10L22 2l-8 20-3-9z',
  calendar:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M8 15h1m5 0h1',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',
  thermometer:'M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0M12 9v9',
  drop:'M12 2Q5 11 5 15a7 7 0 1 0 14 0Q19 11 12 2M9 15q0 3 3 3',
  wind:'M2 8h10a3 3 0 1 0-3-3M3 12h16a3 3 0 1 0-3-3M5 16h9a3 3 0 1 1-3 3',
  rain:'M6 15a4 4 0 0 1 0-8 6 6 0 0 1 12 1 4 4 0 0 1 0 7M10 14l-2 5m7-5-3 8m6-4-1 2',
  sunrise:'M2 21h20M2 17h20M6 17a6 6 0 0 1 12 0M3 9l2 2m16-2-2 2M12 8V2m-3 3 3-3 3 3',
  sunset:'M2 21h20M2 17h20M6 17a6 6 0 0 1 12 0M3 9l2 2m16-2-2 2M12 2v6m-3-3 3 3 3-3'
};
function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${symbols[name]}"/></svg>`;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));

function weatherIcon(code,day=true) {
  const sky = day ? '<circle cx="20" cy="20" r="10" fill="#ffb62d"/>'+
    Array.from({length:8},(_,i)=>`<path transform="rotate(${45*i} 20 20)" d="M20 4v3" stroke="#f9a820" stroke-width="2.6" stroke-linecap="round"/>`).join('')
    : '<path fill="#ecb349" d="M22 6a14 14 0 1 0 12 19A14 14 0 0 1 22 6"/>';
  let body=code<3 ? `<g transform="${code===2?'translate(0 -1) scale(.8)':''}">${sky}</g>`:'';
  if(code>=2) {
    body+=`<path fill="${code===2?'#bbd4e4':'#96b4ca'}" stroke="#91b3c9" stroke-width=".7" transform="translate(0 ${code===2?4:-2})" d="M11 29a7 7 0 0 1 0-14 10 10 0 0 1 19 2 6 6 0 0 1 0 12Z"/>`;
    if(code>=95) body+='<path fill="#ffb425" d="M20 21h7l-6 8h5L14 40l4-10h-4z"/>';
    else if(code>=51) body+=[11,20,29].map(x=>(code>=71&&code<=77)||[85,86].includes(code)?
      `<circle fill="#69b8eb" cx="${x}" cy="33" r="2"/>`:
      `<path stroke="#398ad2" stroke-width="3" stroke-linecap="round" d="M${x} 30l-2 5"/>`).join('');
    else if(code>=45) body+='<path stroke="#96b4ca" stroke-width="2" d="M6 31h28M11 35h18"/>';
  }
  return `<svg viewBox="0 0 40 40" role="img" aria-label="${WEATHER_CODES[code]||'Unknown'}">${body}</svg>`;
}
$('#logo').innerHTML=weatherIcon(2);
const initial={name:'Guwahati, India',latitude:26.1844,longitude:91.7458};
const hourly='temperature_2m,weather_code,is_day';
const current=hourly+',relative_humidity_2m,wind_speed_10m,precipitation,apparent_temperature';
const daily='weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset';
let report, controller, fahrenheit=false;
const degrees=n=>Number.isFinite(n)?Math.round(fahrenheit?n*1.8+32:n)+'°':'—';
const clock=t=>new Date(t+'Z').toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'UTC'});
const dateLabel=(t,options)=>new Date(t+'Z').toLocaleDateString('en-US',{...options,timeZone:'UTC'});

function render() {
  const {current:c,hourly:h,daily:d,name}=report;
  const hi=d.temperature_2m_max, lo=d.temperature_2m_min;
  $('main').hidden=false;
  $('#place').textContent=name;
  $('#hero').classList.toggle('sample',!!report.example);
  $('#date').textContent=dateLabel(c.time,{weekday:'long',month:'long',day:'numeric'})+'  ·  '+clock(c.time);
  $('#temperature').textContent=degrees(c.temperature_2m);
  $('#condition').innerHTML=weatherIcon(c.weather_code,c.is_day)+(WEATHER_CODES[c.weather_code]||'Unknown');
  $('#range').textContent='High '+degrees(hi[0])+'   ·   Low '+degrees(lo[0]);
  const start=Math.max(0,h.time.findIndex(t=>t.slice(0,13)===c.time.slice(0,13)));
  $('#hours').innerHTML=h.time.slice(start,start+24).map((t,i)=>
    `<div class="hour"><span>${i?clock(t).replace(':00',''):'Now'}</span>
      ${i?weatherIcon(h.weather_code[start+i],h.is_day[start+i]):weatherIcon(c.weather_code,c.is_day)}
      <strong>${degrees(i?h.temperature_2m[start+i]:c.temperature_2m)}</strong></div>`).join('');
  const min=Math.min(...lo), spread=Math.max(1,Math.max(...hi)-min);
  $('#days').innerHTML=d.time.map((t,i)=>
    `<div class="day">${i?dateLabel(t+'T12:00',{weekday:'short'}):'Today'}
      ${weatherIcon(d.weather_code[i])}<span class="low">${degrees(lo[i])}</span>
      <i><b style="left:${100*(lo[i]-min)/spread}%;width:${100*(hi[i]-lo[i])/spread}%"></b></i>
      <span>${degrees(hi[i])}</span></div>`).join('');
  const metrics=[
    ['thermometer','Feels like',degrees(c.apparent_temperature)],
    ['drop','Humidity',c.relative_humidity_2m+'%'],
    ['wind','Wind speed',c.wind_speed_10m+' km/h'],
    ['rain','Precipitation',c.precipitation+' mm'],
    ['sunrise','Sunrise',clock(d.sunrise[0])],
    ['sunset','Sunset',clock(d.sunset[0])]
  ];
  $('#details').innerHTML=metrics.map(([symbol,label,value])=>
    `<dl><dt>${icon(symbol)}${label}</dt><dd>${value}</dd></dl>`).join('');
  landscape(c.weather_code,c.is_day);
  updateArrows();
}

const hours=$('#hours');
const [back,forward]=document.querySelectorAll('#hourly button');
function updateArrows() {
  back.disabled=hours.scrollLeft<2;
  forward.disabled=hours.scrollLeft+hours.clientWidth>=hours.scrollWidth-2;
}
hours.onscroll=updateArrows;
new ResizeObserver(updateArrows).observe(hours);
[back,forward].forEach((button,i)=>button.onclick=()=>hours.scrollBy({
  left:(i?1:-1)*hours.clientWidth,
  behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
}));
document.querySelectorAll('#units button').forEach((button,i)=>button.onclick=()=>{
  $('#units [aria-pressed=true]').setAttribute('aria-pressed',false);
  button.setAttribute('aria-pressed',true);
  fahrenheit=!!i;
  if(report) render();
});

// Keep an explicitly labelled example available on first-load network failure.
function example() {
  const time=Array.from({length:48},(_,i)=>new Date(Date.UTC(2026,11,12,i)).toISOString().slice(0,16));
  return {name:initial.name,example:true,
    current:{time:time[15],temperature_2m:24,weather_code:2,is_day:1,apparent_temperature:25,relative_humidity_2m:62,wind_speed_10m:9,precipitation:0},
    hourly:{time,temperature_2m:time.map((_,i)=>20+6*Math.cos((i-13)*Math.PI/12)),
      weather_code:time.map((_,i)=>[0,1,2,2,0,0,2,3][i%8]),is_day:time.map((_,i)=>i%24>=6&&i%24<17)},
    daily:{time:Array.from({length:7},(_,i)=>'2026-12-'+(12+i)),weather_code:[2,0,3,61,80,2,0],
      temperature_2m_min:[15,16,15,14,13,15,16],temperature_2m_max:[26,28,25,22,23,26,27],
      sunrise:['2026-12-12T06:00'],sunset:['2026-12-12T16:35']}};
}
const message=$('#message');
async function request(url,params,signal) {
  const response=await fetch(url+'?'+new URLSearchParams(params),{signal});
  if(!response.ok) throw Error();
  return response.json();
}
async function load(target) {
  controller?.abort();
  const task=controller=new AbortController();
  const timer=setTimeout(()=>task.abort(),12000);
  message.textContent='Loading weather…';
  try {
    let place=target;
    if(typeof target==='string') {
      const data=await request(GEO_URL,{name:target,count:1},task.signal);
      const city=data.results?.[0];
      if(!city) throw Error('unknown');
      place={...city,name:[city.name,city.country].filter(Boolean).join(', ')};
    }
    const {latitude,longitude,name}=place;
    const data=await request(WEATHER_URL,{latitude,longitude,current,hourly,daily,timezone:'auto',forecast_days:7},task.signal);
    if(controller!==task) return;
    if(!data.current?.time||!data.hourly?.time?.length||data.daily?.time?.length!==7) throw Error();
    report={...data,name};
    message.textContent='';
    hours.scrollLeft=0;
    render();
  } catch(error) {
    if(controller!==task) return;
    if(!report) {report=example();render()}
    message.textContent=error.message==='unknown'?'City not found. Check the spelling.':'Weather unavailable. Check your connection.';
    if(error.message!=='unknown') {
      const retry=document.createElement('button');
      retry.textContent='Retry';
      retry.onclick=()=>load(target);
      message.append(retry);
    }
  } finally {clearTimeout(timer)}
}
$('form').onsubmit=e=>{
  e.preventDefault();
  const city=$('input').value.trim();
  if(city) { $("input").blur(); load(city); }
  else message.textContent='Enter a city name.';
};
$('#locate').onclick=()=>{
  const failed=()=>message.textContent='Location unavailable. Search for a city instead.';
  if(!navigator.geolocation) return failed();
  navigator.geolocation.getCurrentPosition(({coords})=>load({
    name:'My location',latitude:coords.latitude,longitude:coords.longitude
  }),failed,{timeout:10000});
};
load(initial);
