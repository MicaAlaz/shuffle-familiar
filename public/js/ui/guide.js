/* UI-only guide and palette previews. */
(function(g){
  function mountThemes(select, container, onChange) {
    select.replaceChildren(); container.replaceChildren();
    for (const t of g.MatineThemes) {
      const option = document.createElement('option'); option.value=t.id; option.textContent=t.name+' · '+t.description; select.append(option);
      const button=document.createElement('button'); button.type='button'; button.className='theme-choice'; button.dataset.themeChoice=t.id; button.setAttribute('aria-pressed','false');
      const swatches=document.createElement('span'); swatches.className='theme-swatches'; swatches.setAttribute('aria-hidden','true');
      for(const color of [t.bg,t.panel,t.accent,t.accent2,t.fg]) {const s=document.createElement('span'); s.style.backgroundColor=color; swatches.append(s);}
      const name=document.createElement('span'); name.className='theme-choice-name'; name.textContent=t.name;
      const selected=document.createElement('span'); selected.className='theme-selected'; selected.textContent='Elegida'; selected.hidden=true; name.append(selected);
      const description=document.createElement('span'); description.className='theme-choice-description'; description.textContent=t.description;
      button.append(swatches,name,description); button.addEventListener('click',()=>onChange(t.id)); container.append(button);
    }
  }
  function markTheme(container,id) { for(const button of container.querySelectorAll('[data-theme-choice]')) { const active=button.dataset.themeChoice===id; button.setAttribute('aria-pressed',String(active)); button.querySelector('.theme-selected').hidden=!active; } }
  function selectProfile(id){for(const section of document.querySelectorAll('[data-profile-section]'))section.hidden=section.dataset.profileSection!==id;for(const b of document.querySelectorAll('[data-profile-tab]'))b.setAttribute('aria-pressed',String(b.dataset.profileTab===id));g.MatineVideoclub?.refresh();}
  function revealProfile(target){const section=target?.closest('[data-profile-section]');if(section)selectProfile(section.dataset.profileSection);for(let parent=target?.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;}
  function openTarget(id){const target=document.getElementById(id||'');if(!target)return false;revealProfile(target);if(target.tagName==='DETAILS')target.open=true;
    if(id==='guideFilters'){g.MatineRefinement?.reveal(id);const toggle=document.getElementById('toggleFilters');if(toggle&&toggle.getAttribute('aria-expanded')!=='true')toggle.click();}
    if(id==='guideInstall'){const instructions=document.getElementById('installInstructions');if(instructions?.hidden)document.getElementById('installHelp')?.click();}
    requestAnimationFrame(()=>{target.scrollIntoView({block:'start',behavior:'instant'});target.focus({preventScroll:true});});return true;
  }
  function mountGuide(goView) {
    for(const b of document.querySelectorAll('[data-profile-tab]'))b.addEventListener('click',()=>selectProfile(b.dataset.profileTab));
    for(const link of document.querySelectorAll('[data-guide-view]'))link.addEventListener('click',e=>{e.preventDefault();goView(link.dataset.guideView);openTarget(link.dataset.guideTarget);});
  }
  g.MatineGuide={mountThemes,markTheme,mountGuide,selectProfile,revealProfile,openTarget};
})(globalThis);
