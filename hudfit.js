/* 화면 자리: 메뉴 세로 배치, 경험치 두께, 임무 창 간격 */
{const s=document.createElement('style');s.textContent=`/* ── 메뉴 단추: 햄버거부터 아래로 한 줄. 화면이 낮으면 두 줄 ── */
#menu{display:grid!important;grid-template-columns:46px;gap:5px!important;direction:rtl;right:7px!important}#menu>button{direction:ltr}#more-b{order:-9!important}#more.fz{right:62px!important;top:176px!important;margin-top:0!important}
@media(max-height:760px),(max-height:860px) and (max-width:699px){#menu{grid-template-columns:46px 46px}#more.fz{right:8px!important;top:334px!important}}
@media(max-height:720px) and (max-width:699px){#menu{grid-template-columns:repeat(6,44px);gap:4px!important}#menu>button{width:44px!important;height:44px!important}#more.fz{top:230px!important}}
@media(max-width:699px) and (min-height:861px){#more.fz{width:min(300px,calc(100vw - 76px))!important}}
@media(max-height:560px) and (min-width:560px){#menu{right:114px!important;gap:4px!important}#more.fz{right:218px!important;top:6px!important}#war{top:7px!important;left:50%!important;right:auto!important;transform:translateX(-62%);white-space:nowrap}#war br{display:none}}
/* ── 경험치: 맨 아래에 붙는 두툼한 금빛 물길 ── */
#exp{height:calc(17px + env(safe-area-inset-bottom,0px))!important;background:linear-gradient(#0b0d16,#04050a)!important;box-shadow:0 -1px 0 #ffe2a0,0 -3px 0 #a87428,0 -4px 0 #3a2208,0 -5px 0 #d9a84e,0 -8px 12px #000b!important}
.xq{inset:0 0 auto 0!important;height:17px!important}.xq::after{content:'';position:absolute;inset:0;background:linear-gradient(#ffffff5c 0,#ffffff14 30%,#0000 46%,#0000 66%,#00000066)}
.xk{top:0!important;height:17px!important;width:2px!important;margin-left:-1px!important;background:linear-gradient(#ffe9ae,#8a5a1c)!important;opacity:.8;box-shadow:0 0 3px #000!important}
#exp::before{height:17px!important;font:800 13px/17px var(--go)!important;color:#fff6d8!important;text-shadow:0 1px 2px #000,0 0 4px #000,0 0 4px #000!important}
/* ── 용 꼬리 아래로 임무 창과 그 자리의 창들을 내림 ── */
:root{--q0:143px}@media(max-width:409px){:root{--q0:134px}}@media(max-width:388px){:root{--q0:126px}}@media(max-width:368px){:root{--q0:120px}}@media(max-width:350px){:root{--q0:107px}}
#quest,#sgh,#rinfo,#hud.rd #rinfo:not([hidden]){top:var(--q0)!important}#qre{top:calc(var(--q0) + 4px)!important}#hud #twi{top:calc(var(--q0) + 4px)!important}
/* 연속 처치는 메뉴 단추 왼쪽에 */
#hud #combo{right:60px!important;top:204px!important;padding:7px 14px 8px 34px!important;z-index:5!important;background:linear-gradient(90deg,#090c1200,#090c12c8 34%,#090c12c8 76%,#090c1200)!important}
@media(max-height:760px),(max-height:860px) and (max-width:699px){#hud #combo{right:108px!important}}
@media(max-height:720px) and (max-width:699px){#hud #combo{right:4px!important;top:236px!important;font-size:44px!important}}
@media(max-height:560px) and (min-width:560px){#hud #combo{right:226px!important;top:52px!important;font-size:40px!important}}
/* 아래 단추와 채팅은 경험치 위로 */
@media(max-width:699px){#cht{bottom:calc(24px + env(safe-area-inset-bottom,0px))!important}#hud.hc{bottom:calc(65px + env(safe-area-inset-bottom,0px))!important}}
@media(min-width:700px){#cht{bottom:calc(27px + env(safe-area-inset-bottom,0px))!important}#hud.hc{bottom:calc(13px + env(safe-area-inset-bottom,0px))!important}}
#hud:not(.hc){bottom:calc(13px + env(safe-area-inset-bottom,0px))!important}`;document.head.append(s)}
