// Wisely: UI score config. Tasks are the brief's main jobs, done the way a user would.
const list = page => page.getByRole('list', { name: /wishlist items/i });
const rows = page => list(page).getByRole('listitem');
const names = async page => (await rows(page).getByRole('heading', { level: 3 }).allInnerTexts()).map(s => s.trim());
const text = async loc => (await loc.innerText()).replace(/\s+/g, ' ');
const expect = (cond, msg) => { if (!cond) throw new Error(msg); };
// Score with the signed-in preview as the default page: http://127.0.0.1:3104/?uiState=signedIn
const open = (page, state) => { const u = new URL(process.env.SCORE_URL); u.searchParams.set('uiState', state); return page.goto(u.href); };
const accountMenu = page => page.getByRole('button', { name: /account menu/i });
const addItem = async (page, name, price) => {
  await page.getByRole('button', { name: /^add item$/i }).click();
  const dlg = page.getByRole('dialog', { name: /add an item/i });
  await dlg.getByLabel('Name').fill(name);
  await dlg.getByLabel('Price').fill(price);
  await dlg.getByRole('button', { name: /^add item$/i }).click();
  await dlg.waitFor({ state: 'hidden' });
};

export default {
  targets: ['desktop', 'tablet', 'mobile'],

  font: 'Inter',

  states: {}, // empty | loading | error | worst via ?uiState=<name> (dev only)

  shots: [
    { name: 'signed-out', setup: page => open(page, 'signedOut') },
    { name: 'account-menu', setup: async page => { await rows(page).first().waitFor(); await accountMenu(page).click(); await page.getByRole('menu').waitFor(); } },
    { name: 'session-expired', setup: async page => {
      await open(page, 'sessionExpired'); await rows(page).first().waitFor();
      await addItem(page, 'Espresso machine', '250');
      await page.getByText('Your sign-in expired').waitFor();
    } },
    { name: 'unsaved-notice', setup: async page => { await open(page, 'unsaved'); await page.getByRole('heading', { name: /weren’t saved/i }).waitFor(); } },
    { name: 'wrong-account', setup: async page => { await open(page, 'forbidden'); await page.getByRole('heading', { name: /can’t open this wishlist/i }).waitFor(); } },
    { name: 'add-item-errors', setup: async page => {
      await page.getByRole('button', { name: /^add item$/i }).click();
      await page.getByRole('dialog', { name: /add an item/i }).getByRole('button', { name: /^add item$/i }).click();
    } },
    { name: 'budget-errors', setup: async page => {
      await page.getByRole('button', { name: /edit budget/i }).click();
      const dlg = page.getByRole('dialog', { name: /set your budget/i });
      await dlg.getByLabel('Spend').fill('150');
      await dlg.getByRole('button', { name: /save budget/i }).click();
    } },
  ],

  tasks: [
    {
      name: 'sign in from the signed-out screen',
      run: async page => {
        await open(page, 'signedOut');
        expect(await page.getByRole('heading', { name: /sign in to see your wishlist/i }).isVisible(), 'no sign-in heading');
        expect(!(await page.getByRole('list', { name: /wishlist items/i }).count()), 'list shown while signed out');
        await page.getByRole('button', { name: /^sign in$/i }).click();
        await rows(page).first().waitFor({ timeout: 5000 });
        expect(await accountMenu(page).isVisible(), 'no account menu after signing in');
      },
    },
    {
      name: 'sign out from the account menu',
      run: async page => {
        await rows(page).first().waitFor();
        await accountMenu(page).click();
        const menu = page.getByRole('menu');
        expect(await menu.getByText('patrick@example.com').isVisible(), 'account email not shown in the menu');
        expect(await menu.getByRole('menuitem', { name: /export list/i }).isVisible(), 'backup actions missing from the account menu');
        await menu.getByRole('menuitem', { name: /sign out/i }).click();
        await page.getByRole('button', { name: /^sign in$/i }).waitFor({ timeout: 5000 });
      },
    },
    {
      name: 'sign-in expires mid-edit: the change is kept, then saved after signing in again',
      run: async page => {
        await open(page, 'sessionExpired');
        await rows(page).first().waitFor();
        await addItem(page, 'Espresso machine', '250');
        await page.getByText('Your sign-in expired').waitFor({ timeout: 3000 });
        expect((await names(page)).includes('Espresso machine'), 'unsaved change dropped from the list');
        await page.getByRole('button', { name: /sign in again/i }).filter({ visible: true }).first().click();
        await page.getByText('Your changes are saved').waitFor({ timeout: 5000 });
        expect((await names(page)).includes('Espresso machine'), 'change lost after signing in again');
        expect(!(await page.getByRole('button', { name: /sign in again/i }).filter({ visible: true }).count()), 'still asking to sign in');
      },
    },
    {
      name: 'restore changes kept from an earlier visit',
      run: async page => {
        await open(page, 'unsaved');
        await rows(page).first().waitFor();
        expect(!(await names(page)).includes('Pour-over coffee kettle'), 'kept change applied without asking');
        await page.getByRole('button', { name: /restore changes/i }).click();
        await page.getByText('Restored your unsaved changes').waitFor({ timeout: 3000 });
        expect((await names(page)).includes('Pour-over coffee kettle'), 'restored item not listed');
        expect(!(await page.getByRole('heading', { name: /weren’t saved/i }).count()), 'notice still shown after restoring');
      },
    },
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
        const row = rows(page).filter({ hasText: 'Dune: Imperium' });
        const del = row.getByRole('button', { name: /delete dune/i });
        // Phones keep Delete in the row's "More actions" menu.
        if (await del.isVisible()) await del.click();
        else { await row.getByRole('button', { name: /more actions/i }).click(); await page.getByRole('menuitem', { name: /delete/i }).click(); }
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
