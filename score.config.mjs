// Wisely: UI score config. Tasks are the brief's main jobs, done the way a user would.
const list = page => page.getByRole('list', { name: /wishlist items/i });
const rows = page => list(page).getByRole('listitem');
const names = async page => (await rows(page).getByRole('heading', { level: 3 }).allInnerTexts()).map(s => s.trim());
const text = async loc => (await loc.innerText()).replace(/\s+/g, ' ');
const expect = (cond, msg) => { if (!cond) throw new Error(msg); };

export default {
  targets: ['desktop', 'tablet', 'mobile'],

  states: {}, // empty | loading | error | worst via ?uiState=<name> (dev only)

  tasks: [
    {
      name: 'see the budget, the allocation order and which items are fully funded',
      run: async page => {
        await rows(page).first().waitFor();
        const n = await names(page);
        expect(n[0] === 'Multi purpose cake scraper' && n[1] === 'Macbook Air 13"', `unexpected order: ${n.join(' | ')}`);
        expect(n.indexOf('Charizard 151 Pokemon card') < n.indexOf('Dune: Imperium board game'), 'same-priority items not sorted by price');
        expect(await page.getByText('$100.00', { exact: true }).first().isVisible(), 'budget not shown');
        const first = await text(rows(page).first());
        expect(/Funded/.test(first) && /\$11\.99 of \$11\.99/.test(first), `first row: ${first}`);
        const second = await text(rows(page).nth(1));
        expect(/\$88\.01 of \$1,099\.00/.test(second) && /8%/.test(second), `second row: ${second}`);
      },
    },
    {
      name: 'set the budget from amount and percentage',
      run: async page => {
        await page.getByRole('button', { name: /edit budget/i }).click();
        const dlg = page.getByRole('dialog', { name: /set your budget/i });
        await dlg.getByLabel('Amount').fill('2000');
        await dlg.getByLabel('Spend').fill('150');
        await dlg.getByRole('button', { name: /save budget/i }).click();
        expect(await dlg.getByText(/whole number from 1 to 100/i).isVisible(), 'no error for 150%');
        await dlg.getByLabel('Spend').fill('60');
        await dlg.getByRole('button', { name: /save budget/i }).click();
        await dlg.waitFor({ state: 'hidden' });
        await page.getByText('$1,200.00', { exact: true }).first().waitFor({ timeout: 2000 });
        const second = await text(rows(page).nth(1));
        expect(/\$1,099\.00 of \$1,099\.00/.test(second), `Macbook should be funded now: ${second}`);
      },
    },
    {
      name: 'add an item (validation, then it lands in allocation order)',
      run: async page => {
        await page.getByRole('button', { name: /^add item$/i }).click();
        const dlg = page.getByRole('dialog', { name: /add an item/i });
        await dlg.getByLabel('Name').fill('Mug');
        await dlg.getByRole('button', { name: /^add item$/i }).click();
        expect(await dlg.getByText(/at least 5 characters/i).isVisible(), 'short name accepted');
        expect(await dlg.getByText(/enter the price/i).isVisible(), 'missing price accepted');
        await dlg.getByLabel('Name').fill('Coffee grinder');
        await dlg.getByLabel('Price').fill('30');
        await dlg.getByLabel('Priority').selectOption({ label: 'High' });
        await dlg.getByLabel(/product link/i).fill('example.com/grinder');
        await dlg.getByRole('button', { name: /^add item$/i }).click();
        await dlg.waitFor({ state: 'hidden' });
        const n = await names(page);
        expect(n[0] === 'Coffee grinder', `new item not first: ${n.join(' | ')}`);
        const href = await rows(page).first().getByRole('link').getAttribute('href');
        expect(href === 'https://example.com/grinder', `link not normalised: ${href}`);
        expect(await rows(page).first().getByRole('link').getAttribute('target') === '_blank', 'link not new tab');
      },
    },
    {
      name: 'edit an item: raising priority re-sorts it',
      run: async page => {
        const row = rows(page).filter({ hasText: 'Black Myth Wukong' });
        const edit = row.getByRole('button', { name: /edit black myth/i });
        if (await edit.isVisible()) await edit.click();
        else { await row.getByRole('button', { name: /more actions/i }).click(); await page.getByRole('menuitem', { name: /edit/i }).click(); }
        const dlg = page.getByRole('dialog', { name: /edit item/i });
        await dlg.getByLabel('Priority').selectOption({ label: 'High' });
        await dlg.getByRole('button', { name: /save changes/i }).click();
        await dlg.waitFor({ state: 'hidden' });
        const n = await names(page);
        expect(n[0] === 'Black Myth Wukong', `edited item not re-sorted: ${n.join(' | ')}`);
      },
    },
    {
      name: 'delete an item, then undo from the toast',
      run: async page => {
        const before = await rows(page).count();
        await rows(page).filter({ hasText: 'Dune: Imperium' }).getByRole('button', { name: /delete dune/i }).click();
        await page.getByText(/deleted “dune/i).waitFor({ timeout: 2000 });
        expect((await rows(page).count()) === before - 1, 'row not removed');
        await page.getByRole('button', { name: /^undo$/i }).click();
        await rows(page).filter({ hasText: 'Dune: Imperium' }).waitFor({ timeout: 2000 });
        expect((await rows(page).count()) === before, 'undo did not restore');
      },
    },
    {
      name: 'mark a fully funded item as bought removes it',
      run: async page => {
        await page.getByRole('button', { name: /mark bought: multi purpose cake scraper/i }).click();
        await page.getByText(/as bought/i).waitFor({ timeout: 2000 });
        const n = await names(page);
        expect(!n.includes('Multi purpose cake scraper'), 'bought item still listed');
        expect(n[0] === 'Macbook Air 13"', 'list did not move up');
      },
    },
  ],
};
