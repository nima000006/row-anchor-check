import {expect,test} from '@playwright/test';
test('row identity and measured inset survive only with stable strategy',async({page})=>{
 await page.goto('/');
 const raw=page.getByRole('region',{name:'Raw offset',exact:true});
 const stable=page.getByRole('region',{name:'Stable row',exact:true});
 async function inset(panel:typeof raw,id:string){const scroller=panel.getByRole('region',{name:'Message viewport'});return scroller.evaluate((el,id)=>{let item=el.querySelector('[data-row-id="'+id+'"]')!;return Math.round(item.getBoundingClientRect().top-el.getBoundingClientRect().top-el.clientTop)},id)}
 await expect.poll(() => inset(stable,'msg-101')).toBe(38);
 await raw.getByRole('button',{name:/prepend/i}).click();
 await stable.getByRole('button',{name:/prepend/i}).click();
 await expect(raw.getByRole('status')).toContainText('msg-89');
 await expect(stable.getByRole('status')).toContainText('msg-101 at 38px → msg-101 at 38px');
 await expect.poll(() => inset(stable,'msg-101')).toBe(38);
 await stable.getByRole('button',{name:'Reset'}).click();
 await expect(stable.getByText('Loading row (temporary)')).toBeVisible();
 await expect.poll(() => inset(stable,'msg-101')).toBe(38);
});
test('preserves a partially visible row after scrolling',async({page})=>{
 await page.goto('/');
 const panel=page.getByRole('region',{name:'Stable row',exact:true});
 const vp=panel.getByRole('region',{name:'Message viewport'});
 await vp.evaluate(e=>e.scrollTop=100);
 await panel.getByRole('button',{name:/prepend/i}).click();
 await expect(panel.getByRole('status')).toContainText(/msg-10[12] at -?\d+px → msg-10[12]/);
 await expect(panel.getByRole('status')).toContainText('Position preserved');
});
test('fits a 320px viewport and keyboard focus reaches controls',async({page})=>{
 await page.setViewportSize({width:320,height:900});await page.goto('/');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
 await page.keyboard.press('Tab');await expect(page.getByRole('button',{name:'Reset'}).first()).toBeFocused();
 await page.keyboard.press('Tab');await page.keyboard.press('Enter');
 await expect(page.getByRole('status').first()).toContainText('Reading position changed');
});
