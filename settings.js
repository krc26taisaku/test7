
window.KenteiSettings=(()=>{
  const $=id=>document.getElementById(id);

  function getState(){
    return window.KenteiWord ? KenteiWord.getState() : null;
  }

  function visibility(){
    const state=getState();
    return {
      home:state?.settings?.homeVisibility||{},
      menu:state?.settings?.menuVisibility||{}
    };
  }

  function setVisible(element,visible){
    if(!element)return;
    element.classList.toggle('setting-hidden',!visible);
    element.setAttribute('aria-hidden',visible?'false':'true');
  }

  function refreshHomeGrids(){
    ['homeStatsGrid','homeQuickGrid'].forEach(id=>{
      const grid=$(id);
      if(!grid)return;
      const hasVisible=[...grid.children].some(child=>!child.classList.contains('setting-hidden'));
      grid.classList.toggle('setting-hidden',!hasVisible);
    });
  }

  function applyHome(){
    const {home}=visibility();
    document.querySelectorAll('[data-home-item]').forEach(element=>{
      const key=element.dataset.homeItem;
      setVisible(element,home[key]!==false);
    });
    refreshHomeGrids();
  }

  function applyMenu(){
    const {menu}=visibility();
    document.querySelectorAll('[data-menu-item]').forEach(element=>{
      const key=element.dataset.menuItem;
      setVisible(element,menu[key]!==false);
    });
  }

  function apply(){
    applyHome();
    applyMenu();
  }

  function render(){
    const state=getState();
    if(!state)return;

    const home=state.settings?.homeVisibility||{};
    document.querySelectorAll('[data-home-setting]').forEach(input=>{
      input.checked=home[input.dataset.homeSetting]!==false;
    });

    const menu=state.settings?.menuVisibility||{};
    document.querySelectorAll('[data-menu-setting]').forEach(input=>{
      input.checked=menu[input.dataset.menuSetting]!==false;
    });

    const status=$('displaySettingsStatus');
    if(status)status.textContent='';
  }

  function collect(){
    const homeVisibility={};
    document.querySelectorAll('[data-home-setting]').forEach(input=>{
      homeVisibility[input.dataset.homeSetting]=input.checked;
    });

    const menuVisibility={};
    document.querySelectorAll('[data-menu-setting]').forEach(input=>{
      menuVisibility[input.dataset.menuSetting]=input.checked;
    });

    return{homeVisibility,menuVisibility};
  }

  function save(){
    const state=getState();
    if(!state)return;
    const values=collect();

    state.settings=state.settings||{};
    state.settings.homeVisibility=values.homeVisibility;
    state.settings.menuVisibility=values.menuVisibility;
    KenteiWord.save();
    apply();

    const status=$('displaySettingsStatus');
    if(status)status.textContent='保存しました。ホームとメニューへ反映済みです。';
    if(typeof showToast==='function')showToast('表示設定を反映しました');
  }

  function reset(){
    const ok=confirm('ホームとメニューの表示設定を初期状態に戻しますか？');
    if(!ok)return;

    const state=getState();
    state.settings=state.settings||{};
    state.settings.homeVisibility={
      recommended:true,
      progress:true,
      examCountdown:true,
      streak:true,
      todayWrong:true,
      favorites:true,
      modes:true
    };
    state.settings.menuVisibility={
      home:true,
      wordList:true,
      history:true,
      ranking:true,
      examDate:true,
      settings:true
    };

    KenteiWord.save();
    render();
    apply();

    const status=$('displaySettingsStatus');
    if(status)status.textContent='初期設定に戻して反映しました。';
    if(typeof showToast==='function')showToast('初期設定に戻しました');
  }

  function init(){
    $('saveDisplaySettingsButton')?.addEventListener('click',save);
    $('resetDisplaySettingsButton')?.addEventListener('click',reset);

    document.addEventListener('kentei:route',event=>{
      if(event.detail==='settings')render();
      if(event.detail==='home')applyHome();
    });

    apply();
  }

  return{init,render,save,reset,apply,applyHome,applyMenu};
})();
