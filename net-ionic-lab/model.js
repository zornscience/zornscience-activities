(function () {
  "use strict";
// Net Ionic Reactions Lab model: the reagent library and the ten mixtures, one copy for lab.js, labcheck.js and the
// tests. reagents: key -> [name, formula, concentration, solution color]. trials: [first, second, solid, liquid
// color, observation after mixing, net ionic equation, explanation], in the order of the Select a mixture list.
const reagents={nacl:['Sodium chloride','NaCl','1 M','#e2f3f5'],cu:['Copper(II) sulfate','CuSO₄','0.1 M','#309ed6'],pb:['Lead(II) nitrate','Pb(NO₃)₂','0.1 M','#e2f3f5'],ag:['Silver nitrate','AgNO₃','0.1 M','#e2f3f5'],ca:['Calcium chloride','CaCl₂','0.1 M','#e2f3f5'],fe:['Iron(III) nitrate','Fe(NO₃)₃','0.1 M','#e4bd56'],oh:['Sodium hydroxide','NaOH','1 M','#e2f3f5'],zn:['Zinc','Zn','solid','#a4adb5']};
const trials=[
['nacl','cu',null,'#65b9df','The mixture stays transparent and blue, paler than the original copper(II) sulfate solution. No precipitate appears.','No net ionic reaction.','The ions remain dissolved. The blue solution is diluted when mixed with colorless sodium chloride.'],
['zn','pb','metal','#e2f3f5','A dark gray, crystalline lead coating grows on the zinc. Some zinc dissolves; the solution remains colorless.','Zn(s) + Pb²⁺(aq) → Zn²⁺(aq) + Pb(s)','Zinc transfers electrons to lead(II) ions. Lead metal deposits on the zinc surface; no gas is expected.'],
['ag','nacl','white','#e2f3f5','A white, curdy cloud appears immediately. Silver chloride particles gather and settle, leaving a clearer liquid above.','Ag⁺(aq) + Cl⁻(aq) → AgCl(s)','Silver chloride has very low solubility. Sodium and nitrate ions remain in solution.'],
['ca','fe',null,'#e8cf88','The mixture remains transparent and pale yellow. No solid or gas appears.','No net ionic reaction.','The salts remain soluble. The iron(III) solution becomes paler through dilution.'],
['fe','oh','brown','#e2f3f5','A rust-brown, gelatinous precipitate forms and slowly settles into loose clumps.','Fe³⁺(aq) + 3 OH⁻(aq) → Fe(OH)₃(s)','Iron(III) hydroxide is insoluble. Hydroxide is in excess at these solution concentrations.'],
['nacl','fe',null,'#e8cf88','The mixture stays transparent and pale yellow. No precipitate appears.','No net ionic reaction.','The ions remain dissolved under these conditions. Dilution can change the intensity of the yellow color.'],
['cu','fe',null,'#83bfa5','The two transparent solutions combine into a blue-green mixture. No solid forms.','No net ionic reaction.','The combined blue and yellow colors do not by themselves indicate a chemical reaction. These salts remain dissolved.'],
['pb','cu','white','#65b9df','A fine white lead(II) sulfate precipitate forms in a pale blue solution. The blue liquid remains above the settling solid.','Pb²⁺(aq) + SO₄²⁻(aq) → PbSO₄(s)','Lead(II) sulfate is sparingly soluble. Copper(II) ions remain dissolved and give the liquid its blue color.'],
['pb','nacl','white','#e2f3f5','A white crystalline precipitate forms and settles. The liquid above it remains colorless.','Pb²⁺(aq) + 2 Cl⁻(aq) → PbCl₂(s)','At room temperature and these concentrations, lead(II) chloride precipitates. Its appearance differs from the curdy silver chloride solid.'],
['cu','oh','blue','#e2f3f5','A light blue, gelatinous precipitate forms. Fluffy clumps gradually collect beneath the clearer liquid.','Cu²⁺(aq) + 2 OH⁻(aq) → Cu(OH)₂(s)','Copper(II) hydroxide is insoluble. Hydroxide is in excess at these solution concentrations.']
];
const api={
 reagents,trials,
 names:i=>reagents[trials[i][0]][0]+' + '+reagents[trials[i][1]][0],   // the button and heading text
 observation:i=>trials[i][4],   // #observation-text after mixing
 equation:i=>trials[i][5],      // #equation inside Reveal the chemistry
 explanation:i=>trials[i][6]    // #explanation inside Reveal the chemistry
};
if(typeof module==='object' && module.exports)module.exports=api;
if(typeof document!=='undefined')document.querySelector('[data-zsa-activity="net-ionic-lab"]').addEventListener('net-ionic-lab-model',event=>event.detail.receive(api));
}());
