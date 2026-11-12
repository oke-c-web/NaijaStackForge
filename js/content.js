/* ===== CONTENT: one shape for anything the site shows with a picture =====
   Every content item (states, events, the landing hero, anything added later)
   can carry the same fields. Nothing is guessed: an empty field means "needs
   source", never a made-up credit. */

const CONTENT_STATUSES=["verified","unverified","needs source"];

// House rules for photos on this site (see README > Pictures):
// JPG or WebP, at most 1600 px wide, under 400 KB, file names lowercase-with-hyphens,
// and only your own pictures, licensed ones, or ones you have written permission to use.
const IMAGE_RULES={formats:["jpg","jpeg","webp"],maxWidth:1600,maxKB:400,fileName:"lowercase-with-hyphens"};

const blankContent=()=>({image:"",alt:"",credit:"",licence:"",status:"needs source",source:"",lastChecked:""});

// Fill in the shape and keep the status honest: a picture with no credit, licence or
// source cannot be called verified, so it drops back to "needs source".
const withContent=item=>{
  const c=Object.assign(blankContent(),item||{});
  if(CONTENT_STATUSES.indexOf(c.status)<0)c.status="needs source";
  if(!c.image||!c.credit||!c.licence||!c.source)c.status="needs source";
  if(c.lastChecked&&!/^\d{4}-\d{2}-\d{2}$/.test(c.lastChecked))c.lastChecked="";
  return c;
};

// A small label for anything that is not verified yet. Nothing is shown for verified items.
const contentBadge=(c,extra)=>{
  const it=withContent(c);if(it.status=="verified")return "";
  const label=it.status=="needs source"?"needs source":"unverified";
  return `<span class="cstatus${it.status=="unverified"?" u":""}"${extra?` ${extra}`:""}>${label}</span>`};

// The photo behind the landing hero. Drop your own file at this exact path:
// assets/images/hero/landing-hero.jpg (1920x1080, under 600 KB). No photo here means
// the hero keeps its blue gradient, and no credit line is shown.
const HERO=withContent({
  image:"assets/images/hero/landing-hero.jpg",
  alt:"",              // one line describing your photo, read out by screen readers
  credit:"",           // photographer or place you got it from
  licence:"",          // e.g. "My own photo", "CC BY 4.0", "Used with permission"
  status:"needs source",
  source:""            // link or note showing where it came from
});

// State pictures use the same shape. Example:
// STATE_MEDIA.Lagos={image:"assets/images/states/lagos.jpg",alt:"…",credit:"…",
//                    licence:"…",status:"verified",source:"…",lastChecked:"2026-11-12"};
const STATE_MEDIA={};
const stateContent=name=>withContent(STATE_MEDIA[name]);
