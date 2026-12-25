/* 금룡 계기판과 둥근 용틀 창: 용이 감싼 체력 막대, 얇은 경험치 줄, 묵직한 메뉴 그림 */
{const s=document.createElement('style');s.textContent=`
:root{--epW:url(ep_w_k.webp);--epc:#4d8dff}:root[data-fr=c]{--epW:url(ep_w_c.webp);--epc:#ff5a30}:root[data-fr=j]{--epW:url(ep_w_j.webp);--epc:#b062ff}
/* ── 체력·기력 ── */
#hud #me{width:292px;height:112px;transform-origin:0 0}
@media(max-width:409px){#hud #me{transform:scale(.93)}}@media(max-width:388px){#hud #me{transform:scale(.87)}}@media(max-width:368px){#hud #me{transform:scale(.82)}}@media(max-width:350px){#hud #me{transform:scale(.72)}}
#me::before{display:none!important}
#me::after{left:-6.5px;top:-3.3px;width:301px;height:138.3px}
#face{left:22.300px!important;top:37.800px!important;width:61px!important;height:61px!important;padding:0!important}
#lv{left:31px!important;top:91px!important;width:44px!important;height:19px!important;font:900 14.5px/19px var(--se)!important;z-index:4!important;background:linear-gradient(#ffe9ae,#8a5a1c 45%,#f1cd7c)!important;clip-path:polygon(14% 0,86% 0,100% 50%,86% 100%,14% 100%,0 50%)!important;isolation:isolate;color:#ffefc2!important}
#lv::before{content:'';position:absolute;z-index:-1;inset:1.5px 3px;clip-path:inherit;background:linear-gradient(#3a0f0a,#160504)}
#bars #hn{left:94px!important;top:27px!important;right:0;margin:0!important;padding:0!important;font-size:15.500px;letter-spacing:.02em}
#bars .bar{left:82px!important;width:176px!important;top:49.500px!important;height:20.500px!important}#bars .bar+.bar{left:82px!important;width:162px!important;top:73.200px!important;height:14.800px!important}
.lx{border-radius:0 9px 9px 0!important;background:linear-gradient(#020204,#12151f)!important}
.lx>b::before{width:432px!important;background-size:216px 100%!important;animation:epF 9s linear infinite!important}.lx.m>b::before{animation-duration:12s!important}@keyframes epF{to{transform:translateX(-216px)}}
.lx>b::after{width:14px!important}
#bars .bar em{left:12px!important;font:800 13.500px/20.500px var(--go)!important}#bars .bar+.bar em{line-height:14.800px!important;font-size:11.500px!important}
#gold{left:91px!important;top:92px!important;gap:4px!important;font-size:12.500px!important;line-height:18px!important;z-index:3}#gold span{background-color:#080b11b8;padding-right:8px!important;border-radius:9px!important}
/* ── 경험치: 얇은 금빛 한 줄 ── */
#exp{height:calc(11px + env(safe-area-inset-bottom,0px))!important;background:#07080d!important;box-shadow:0 -1px 0 #b98a3c,0 -2px 0 #1a0f04,0 -4px 8px #0009!important}
.xq{inset:0 0 auto 0!important;height:11px}.xq>b::before{background-size:180px 100%!important;right:-200px!important;animation:epX 9s linear infinite!important}@keyframes epX{to{transform:translateX(-180px)}}.xq>b::after{width:26px!important}
.xr,.xc{display:none!important}.xk{top:0!important;width:1px!important;height:11px!important;margin:0!important;background:#000000a0!important;box-shadow:1px 0 #ffe9a830}
#exp::before{height:11px!important;font:800 10.500px/11.500px var(--go)!important;color:#fff!important;letter-spacing:.01em}
@media(max-width:699px){#cht{bottom:calc(env(safe-area-inset-bottom,0px) + 14px)!important}}
/* ── 창: 네 귀퉁이를 용이 감싼 둥근 틀 ── */
.fz:is(.fzw,.fzp){border-image:none!important}
#sheet{padding-top:calc(env(safe-area-inset-top,0px) + 16px)!important;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 14px)!important}
.fz:is(.fzw,.fzp)::after{content:''!important;display:block!important;position:absolute!important;z-index:4!important;inset:-12px!important;pointer-events:none;border:1px solid transparent;border-image:var(--epW) 173 142 167 141/69px 57px 67px 56px/0 round;filter:drop-shadow(0 3px 5px #000b)}
.fz.fzp::after{inset:-10px!important;border-image-width:52px 43px 50px 42px}
.fz:is(.fzw,.fzp)::before{content:''!important;display:block!important;position:absolute!important;z-index:-2!important;inset:-2px!important;margin:0!important;transform:none!important;border:0!important;border-radius:30px;pointer-events:none;background:var(--zk);box-shadow:0 0 34px 2px color-mix(in srgb,var(--epc) 42%,#0000),0 16px 44px #000e}
#inf.fz{border-image:var(--epW) 173 142 167 141/52px 43px 50px 42px/9px round!important;border-radius:26px!important;background:var(--zk) border-box!important}#inf.fz::after,#inf.fz::before{display:none!important}
.ppc,.ppn{display:none!important}
#sheet>div>.ppb{inset:-2px!important;border-radius:30px!important;background-position:center top!important}
#sheet>div>.ppb::after{background:linear-gradient(#0000003a,color-mix(in srgb,var(--zk) 84%,#0000) 132px,color-mix(in srgb,var(--zk) 90%,#000) 260px),radial-gradient(90% 200px at 50% 0,color-mix(in srgb,var(--epc) 30%,#0000),#0000)!important}
:is(.pvb.fz,#lbx>form,#upd,#more)>.ppb{inset:-2px!important;border-radius:24px!important}
:is(.pvb.fz,#lbx>form,#upd)>.ppb::after,#more>.ppb::after{background:linear-gradient(color-mix(in srgb,var(--zk) 70%,#0000),color-mix(in srgb,var(--zk) 94%,#000) 90px)!important}
.fz.fzp::before{border-radius:24px}
:root{--zo:16px!important;--zpt:16px!important;--zpx:18px!important;--zpb:20px!important;--zs1:14px!important}
#sheet header>.pps{filter:drop-shadow(0 0 12px color-mix(in srgb,var(--epc) 70%,#0000)) drop-shadow(0 4px 6px #000)}
/* ── 메뉴: 금테 두른 검은 옥판 위의 그림 ── */
#more.fz{width:min(316px,calc(100vw - 30px));grid-template-columns:repeat(3,1fr)!important;gap:9px 8px!important;padding:24px 18px 20px!important;margin-top:16px!important;right:14px!important}
#more .orb{position:relative;min-height:0!important;width:auto!important;height:92px!important;padding:5px 0 0!important;border-radius:16px!important;isolation:isolate;--h:#d8a24a;background:radial-gradient(75% 62% at 50% 40%,color-mix(in srgb,var(--h) 46%,#0000),#0000 100%),linear-gradient(160deg,#2a2d38,#0b0c12 62%)!important;box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #b98d45,inset 0 0 0 3px #1a1006,inset 0 2px 0 3px #ffffff1c,0 3px 7px #000a!important;overflow:visible}
#more .orb::before{z-index:3}#more .orb>.pps{--pps:62px!important;filter:drop-shadow(0 3px 4px #000d);transition:transform .16s cubic-bezier(.2,1.6,.4,1)}#more .orb:active{transform:scale(.95)!important;filter:brightness(1.25)}#more .orb:active>.pps{transform:scale(1.12)}
#more button::after{font:800 13.500px/20px var(--se)!important;color:#ffe9b8!important;letter-spacing:.02em}
#m-sink{--h:#ffb02e!important}#m-siege{--h:#ff6a26!important}#m-pvp{--h:#e8b45a!important}#m-raid{--h:#ff2a1c!important}#m-party{--h:#d83a3a!important}#m-rebirth{--h:#ff8a1e!important}#m-rank{--h:#ffc83a!important}#m-chat{--h:#c89a4a!important}#m-map{--h:#3c8cff!important}#m-shop{--h:#ffcf4a!important}#m-set{--h:#3fd07a!important}
#more .orb.epin{animation:epM .3s cubic-bezier(.2,1.4,.4,1) backwards}@keyframes epM{from{opacity:0;transform:translateY(12px) scale(.8)}}
@media(max-height:760px){#more .orb{height:80px!important}#more .orb>.pps{--pps:52px!important}}
@media(max-height:560px){#more.fz{width:min(430px,60vw);grid-template-columns:repeat(6,1fr)!important;gap:6px!important;padding:18px 16px 16px!important;right:112px!important}#more .orb{height:66px!important;padding-top:3px!important}#more .orb>.pps{--pps:42px!important}#more button::after{font-size:12px!important;line-height:16px!important}.fz.fzw::after{border-image-width:46px 38px 45px 37px;inset:-8px!important}}
@media(max-height:560px) and (min-width:560px){#hud:not(.pv) #view{left:308px}#hud:not(.pv) #vpop{left:308px}}
@media(prefers-reduced-motion:reduce){#more .orb.epin,.lx>b::before,.xq>b::before{animation:none!important}}`;document.head.append(s);
 for(const n of'kcj')new Image().src=`ep_w_${n}.webp`;
 // 메뉴를 열 때 차례로 떠오름
 const M=$('more');if(M)new MutationObserver(()=>{if(M.hidden)return;[...M.querySelectorAll('.orb')].forEach((b,i)=>{b.classList.remove('epin');void b.offsetWidth;b.style.animationDelay=i*22+'ms';b.classList.add('epin')})}).observe(M,{attributes:true,attributeFilter:['hidden']})}
