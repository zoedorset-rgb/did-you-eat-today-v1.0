const DATA_URL='data/food_catalog.json';
let data=null, selectedMeal=null, selectedCategory=null, lastFood=null, currentCharacter='sebastian';
const $=id=>document.getElementById(id);
async function init(){
 const [catalog,registry,profile,comments]=await Promise.all([
  fetch(DATA_URL).then(r=>r.json()),
  fetch('characters/registry.json').then(r=>r.json()),
  fetch('characters/sebastian/profile.json').then(r=>r.json()),
  fetch('characters/sebastian/comments.json').then(r=>r.json())
 ]);
 data=catalog; $('characterName').textContent=profile.full_name;
 $('characterNote').textContent=`${profile.nationality} · ${profile.food_corner_style}`;
 renderMeals(); renderCategories();
}
function renderMeals(){
 $('mealButtons').innerHTML=data.meals.map(m=>`<button class="choice ${selectedMeal===m.id?'active':''}" data-meal="${m.id}">${m.name}</button>`).join('');
 document.querySelectorAll('[data-meal]').forEach(b=>b.onclick=()=>{selectedMeal=b.dataset.meal;selectedCategory=null;lastFood=null;renderMeals();renderCategories();resetResult();});
}
function availableCategories(){
 return data.categories.filter(c=>c.meals.includes(selectedMeal)&&(!c.character_only||c.character_only===currentCharacter)&&data.foods.some(f=>f.category===c.id&&f.enabled));
}
function renderCategories(){
 const wrap=$('categoryButtons');
 if(!selectedMeal){wrap.innerHTML='<p class="muted">请先选择用餐时间。</p>';$('kruegerPick').disabled=true;return;}
 const cats=availableCategories();
 wrap.innerHTML=cats.length?cats.map(c=>`<button class="choice ${selectedCategory===c.id?'active':''}" data-cat="${c.id}">${c.name}</button>`).join(''):'<p class="muted">这个餐次暂时没有可抽取的类别。</p>';
 document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{selectedCategory=b.dataset.cat;lastFood=null;renderCategories();$('drawButton').disabled=false;$('redrawButton').disabled=true;$('kruegerPick').disabled=false;$('resultCategory').textContent='已选类别：'+data.categories.find(c=>c.id===selectedCategory).name;});
 $('kruegerPick').disabled=!cats.length;
}
function pool(catId){return data.foods.filter(f=>f.enabled&&f.category===catId);}
function draw(catId){
 const choices=pool(catId);if(!choices.length)return;
 let candidates=choices;
 if(choices.length>1&&lastFood)candidates=choices.filter(x=>x.name!==lastFood.name);
 const picked=candidates[Math.floor(Math.random()*candidates.length)];
 lastFood=picked;
 const cat=data.categories.find(c=>c.id===catId);
 $('foodResult').textContent=picked.name;$('resultCategory').textContent=cat.name;
 $('drawButton').disabled=false;$('redrawButton').disabled=false;
 $('commentText').textContent='Krueger 的专属评论待你提供台词后加入。';
}
$('kruegerPick').onclick=()=>{
 const cats=availableCategories();if(!cats.length)return;
 const weighted=cats.filter(c=>pool(c.id).length);
 if(!weighted.length)return;
 const cat=weighted[Math.floor(Math.random()*weighted.length)];
 selectedCategory=cat.id;renderCategories();draw(cat.id);
};
$('drawButton').onclick=()=>{if(selectedCategory)draw(selectedCategory);};
$('redrawButton').onclick=()=>{if(selectedCategory)draw(selectedCategory);};
function resetResult(){$('foodResult').textContent='等待抽取';$('resultCategory').textContent='选择餐次与类别后开始';$('drawButton').disabled=true;$('redrawButton').disabled=true;$('commentText').textContent='角色评论将在你提供并审核台词后加入。';$('kruegerPick').disabled=!selectedMeal;}
init().catch(err=>{console.error(err);$('foodResult').textContent='菜单加载失败，请检查文件是否完整上传。';});
