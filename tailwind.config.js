const c=n=>`rgb(var(--${n}) / <alpha-value>)`;
module.exports={content:["./app/**/*.js","./components/**/*.js"],
theme:{extend:{colors:{bg:c("bg"),fg:c("fg"),card:c("card"),line:c("line"),mute:c("mute"),soft:c("soft"),accent:c("accent"),accent2:c("accent")},fontFamily:{sans:["var(--font-inter)","sans-serif"]}}},plugins:[]};
