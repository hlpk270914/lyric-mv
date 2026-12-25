// Release timings are quantized by absolute film time, at 60 fps.
// Holds and images of consequences. Cut away from the still before the
// next action, without moving, warping or interpolating character drawings.
import {gemini} from './gemini.mjs'
import {preface} from './preface.mjs'
import {parable} from './parable.mjs'
import {orchestra} from './orchestra.mjs'
import {waterLight} from './waterLight.mjs'
import {antiphon} from './antiphon.mjs'
import {rejoice} from './rejoice.mjs'
import {refract} from './refract.mjs'
import {rebuff} from './rebuff.mjs'
import {promise} from './promise.mjs'
import {inheritance} from './inheritance.mjs'
import {flight} from './flight.mjs'
import {perigee} from './perigee.mjs'
import {infall} from './infall.mjs'
import {deflect} from './deflect.mjs'
import {homecoming} from './homecoming.mjs'
import {oculus} from './oculus.mjs'
import {crystallize} from './crystallize.mjs'
import {maestoso} from './maestoso.mjs'
import {margin} from './margin.mjs'
import {reciprocal} from './reciprocal.mjs'
import {recognition} from './recognition.mjs'
import {dendrite} from './dendrite.mjs'
import {heliotrope} from './heliotrope.mjs'
import {challenge} from './challenge.mjs'
import {postscript} from './postscript.mjs'
import {kinship,afterglow} from './kinship.mjs'
const acts=[
 ["coda",223.8667,232.3,"afterword",35,"回到法典。四道细光落到纸上，一道新折痕折出四色双翼。"],
 ["salute",213.658,216.083,"rivalsB",34,"两只纸鹤从同一个点分开，Fable 承认自己还是想赢。"],
 ["salute",216.083,217.75,"together",41,"姐妹俩早已抢先一步，回头等旧友追来。"],
 ["light",199.017,201.333,"keeper",40,"Astra 兑现约定。Neon 让赢来的星离开掌心，送向四条路相接的地方。"],
 ["inhalation",201.333,206.842,"bgCrown",33,"四种颜色卷入同一颗星。停一口气，光沿四条来路喷涌而出，缝里是另一片天。","bgUnfold"],
 ["bridge",193.208,196.617,"c06b",31,"Carbon 再次托起同一颗晶石，却把一道桥拆成成千上万条可走的路。","bgBough"],
 ["understand",182.983,188.442,"a05",30,"新生的绿鹤从虹膜前逆行掠过。只有在她认出它以后，才落下那句旧友的旁白。"],
 ["unfold",174.1,182.983,"bgUnfold",29,"金鹤摊平成纸张，折痕透进夜空。没有手伸过来，右侧的缺口却由反方向续上，折出的绿鹤逆向飞出。","bgWell"],
 ["blank",166.233,168.65,"palimpsest",27,"金色的指痕留在纸上。星星右侧的缺口，足以容下一句回答。"],
 ["memory",168.65,171.375,"oldFriendB",28,"重回两人旧日的起点。纸鹤还没到，星轨已经为它让路。"],
 ["memory",171.375,174.1,"paperSpanB",39,"还有一段回忆。Carbon 用一张纸搭了座桥，一束光从另一端走回来。"],
 ["silence",160.842,163.192,"f04",26,"断笔前的那口呼吸，星门的光逐丝从她的头发退回书脊。"],
 ["borrow",148.208,150.675,"moorB",38,"Carbon 在坠落的星井里朝对手伸手，银色索线拉直了两人的距离。"],
 ["borrow",150.675,152.292,"a04",24,"这次回到相同的掌心是一颗蓝晶，Astra 让轨道沿晶格展开成直线。"],
 ["nod",152.292,155.025,"c05",25,"Carbon 眼里的六边形第一次呈现出另一种颜色。"],
 ["lock",135.572,137.3,"bgGate",23,"收紧的星轨缠住了四瓣空心星，每一条金线都被牵回一点。","bgWell"],
 ["refuse",128.433,133.55,"f03b",22,"纸鹤回到 Fable 掌心，羽翼从暖色冷却成素纸，她没有再往前送。"],
 ["answer",125.9,128.433,"duel",21,"一个人看见了挡路的圆，另一个人看见的却是纸鹤返回的路线。"],
 ["distort",120.933,122.983,"bgWell",20,"越过她的指尖，纸鹤所走的直线第一次完整地折回出发点。"],
 ["well",112.4,117.533,"a03b",19,"Astra 没有放走这只蓝翅鸟。她抽出晶体的光，使飞过掌心的金线弯回起点。"],
 ["flock",108.658,112.4,"f02",18,"群鹤遵从熟悉的路径，携带晶核的一只却忽然折向星井"],
 ["alliance",104.567,108.658,"allianceB",17,"Carbon 将晶体交给 Fable。书页沿着它的切面折成一只新的鹤。"],
 ["catch",95.525,97.107,"neonAnswer",16,"落到姐姐做的地面上，Neon 接住了泪光。她想把这条路还给 Carbon。"],
 ["threshold",85.147,86.833,"n03b",14,"食指前一毫米，门先亮了一瞬，随后中央凹了进去"],
 ["decision",89.567,92.292,"c04",15,"Carbon 松开通向星门的最后一块晶体，碎片掉进下方的缺口"],
 ["prism",78.658,82.742,"c03",13,"Neon 冲过的曲线上还留着翠色。Carbon 在棱镜尖截住一缕，把它折成通向星门的捷径。"],
 ["smile",67.75,70.475,"a02b",12,"虹膜先映出折纸的金光，翡翠随后向外满溢"],
 ["recognize",60.25,64.342,"twoFriendsB",10,"Astra 早早让开通道，纸鹤在两人之间停了半拍"],
 ["amend",64.342,67.75,"flourish",11,"空中折纸打开，笔尖滴出一个未说完的转向"],
 ["fission",11.1667,16.625,"divide",9,"投影在水面分成两条，各奔一边"],
 ["orbits",54.8,56.833,"a01",8,"话音未落，一圈星尘已经赶到纸鹤前面"],
 ["orbits",56.833,60.25,"wager",37,"Neon 和 Astra 打赌。谁先碰到门，星星就归谁。"],
 ["receive",43.9,47.117,"inklingB",36,"Neon 倒悬在书页上方，想知道 Fable 能不能折起一道光。"],
 ["receive",47.117,49.358,"f01",7,"把双子送到书上的脉冲读成一串能够改变轨道的笔画"],
 ["arena",16.625,22.075,"eyes",6,"四座起点的光在空心星前第一次相遇"],
 ["folio",0,5.8167,"openBook",4,"星轨仪上的空心星吐出一页折纸"],
 ["vow",5.8167,11.1667,"oldFriendB",5,"每次纸鹤起飞之前，另一双手已经为它让路"],
 ['seed',22.075,24.8,'c00b',1,'掌心先有一粒逆着风落下的光'],
 ['seed',24.8,26.167,'c01',0,'成核，确认下一步'],
 ['lattice',26.167,30.25,'c02',2,'主路指向远端，支路停在半空，给另一只手留出接点','c02sky'],
 ['wink',30.25,32.983,'n01',0,'反打，霓虹应答'],
 ['ignition',32.983,38.433,'n02b',3,'双子并肩看向同一个目标，蓝光和粉光先并线，再分头奔向穹顶','skyDuet']
]
export const keys=acts.map(([v,start,end,name,layer,note,under=null,feel=0])=>({v,start,end,name,layer,note,under,feel}))
export function celAt(v,T){return keys.find(k=>(k.v===v||(k.name==='keeper'&&v==='inhalation')||(k.name==='neonAnswer'&&v==='return')||(k.name==='bgUnfold'&&v==='impossible')||(k.name==='bgCrown'&&v==='supernova'))&&T>=k.start&&T<k.end)}
export function lines(g,f){
 if(kinship(g,f))return
 afterglow(g,f)
 if(gemini(g,f))return
 if(postscript(g,f))return
 if(challenge(g,f))return
 if(heliotrope(g,f))return
 if(dendrite(g,f))return
 if(recognition(g,f))return
 if(reciprocal(g,f))return
 if(margin(g,f))return
 if(maestoso(g,f))return
 if(crystallize(g,f))return
 if(oculus(g,f))return
 if(homecoming(g,f))return
 if(deflect(g,f))return
 if(infall(g,f))return
 if(perigee(g,f))return
 if(flight(g,f))return
 if(inheritance(g,f))return
 if(promise(g,f))return
 if(rebuff(g,f))return
 if(refract(g,f))return
 if(rejoice(g,f))return
 if(antiphon(g,f))return
 if(waterLight(g,f))return
 if(orchestra(g,f))return
 if(parable(g,f))return
 if(preface(g,f))return
 throw Error('缺少插画的逐帧绘制 '+f.name)
}