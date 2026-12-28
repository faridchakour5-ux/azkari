import {createRequire} from 'module';import {HTML} from './video.mjs';const {chromium}=createRequire('/opt/node-tools/')('playwright');
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});await p.setContent(HTML);await p.evaluate(()=>document.fonts.ready);
await p.addStyleTag({content:'#c0{opacity:1;box-shadow:inset 0 0 0 14px #D9B15C}#c0 h2{font-size:330px;line-height:1.15}#c0 .orn{margin:10px 0!important}#c0 .orn:first-of-type{visibility:hidden;height:20px}#c0 p{font-size:84px;font-weight:700;margin-top:22px}#c0 p.s{font-size:62px;font-weight:400}#c0 .orn s{width:420px}'});
await p.waitForTimeout(300);await p.screenshot({path:'thumb.jpg',type:'jpeg',quality:93});await b.close();
