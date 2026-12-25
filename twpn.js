/* 실사 무기: 스캔 느낌의 모델과 재질을 등급에 맞춰 쥐어 줌. 다 받기 전에는 예전 모습을 보여 주고, 칼끝·칼날 자리는 예전 값을 그대로 써서 효과가 어긋나지 않음 */
{const TWM={ // 직업: [전설, 신화, 천명] = 파일, 코등이 높이(모델 0~1), 뒤집힘
 0:[['tw_dragon',.715,1],['tw_dragon',.715,1],['tw_heaven',.70,1,.062,.93]]},MT={};
 const mat=(n,gr)=>{const k=n+gr;if(MT[k])return MT[k];const m=new T.MeshStandardMaterial({map:tex(n+'_a.webp',1),normalMap:tex(n+'_n.webp'),metalnessMap:tex(n+'_r.webp'),roughness:.82,metalness:1,envMapIntensity:gr>1?1.9:1.6});m.roughnessMap=m.metalnessMap;return MT[k]=m};
 const w0=weapon;weapon=(cls,n,r,en=0,th)=>{const g=w0(cls,n,r,en,th),c=LG.wcOf([cls,n,r,en,th]),S_=c&&TWM[cls];if(!S_)return g;const gr=LG.tcOf(c).gr||0,[f,gy,fl,up=0,sz=1]=S_[gr],U=g.userData,L=U.path[7].y-.085;
  const put=G=>{let q=null;G.scene.traverse(o=>{if(o.isMesh)q=o});if(!q)return;for(const o of[...g.children])if(!o.userData.keep)g.remove(o);U.fl.length=0;U.tas=null;const m=new T.Mesh(q.geometry,mat(f,gr)),k=L/gy*sz,p=new T.Group();q.updateWorldMatrix(true,false);m.applyMatrix4(q.matrixWorld);m.castShadow=true;p.add(m);p.scale.set(k*1.05,k,k*1.05);if(fl){p.rotation.z=Math.PI;p.position.y=.066+up+gy*k}else p.position.y=.066-gy*k;g.add(p)};
  mat(f,gr);LOADS.push(loadG(f).then(put).catch(()=>{}));return g}}
