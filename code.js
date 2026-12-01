// Jumper — save viewport positions (page + center + zoom) into numbered slots
// and jump between them. Every command runs headless and closes immediately,
// so it can be bound to a hotkey via macOS App Shortcuts (see setup-shortcuts.sh).
//
// Storage: plugin data on the document root, so views live in the file.
// "Jump Back" is stored per user so collaborators don't overwrite each other's.

const VIEWS_KEY = 'views';

function loadViews() {
  try {
    return JSON.parse(figma.root.getPluginData(VIEWS_KEY) || '{}');
  } catch (e) {
    return {};
  }
}

function storeViews(views) {
  figma.root.setPluginData(VIEWS_KEY, JSON.stringify(views));
}

function backKey() {
  const user = figma.currentUser;
  return 'back:' + (user && user.id ? user.id : 'local');
}

function loadBack() {
  try {
    const raw = figma.root.getPluginData(backKey());
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function storeBack(view) {
  figma.root.setPluginData(backKey(), JSON.stringify(view));
}

function currentView() {
  const c = figma.viewport.center;
  return {
    pageId: figma.currentPage.id,
    pageName: figma.currentPage.name,
    x: c.x,
    y: c.y,
    zoom: figma.viewport.zoom,
  };
}

// Returns an error message, or null on success.
async function applyView(view) {
  const page = await figma.getNodeByIdAsync(view.pageId);
  if (!page || page.type !== 'PAGE') {
    return 'Page "' + view.pageName + '" no longer exists';
  }
  if (figma.currentPage.id !== page.id) {
    await figma.setCurrentPageAsync(page);
  }
  figma.viewport.zoom = view.zoom;
  figma.viewport.center = { x: view.x, y: view.y };
  return null;
}

function sameSpot(a, b) {
  return (
    a.pageId === b.pageId &&
    Math.abs(a.x - b.x) < 1 &&
    Math.abs(a.y - b.y) < 1 &&
    Math.abs(a.zoom - b.zoom) < 0.001
  );
}

async function goTo(slot) {
  const view = loadViews()[slot];
  if (!view) return 'View ' + slot + ' is empty — save it first';
  const here = currentView();
  const err = await applyView(view);
  if (err) return err;
  // Only remember where we came from if we actually moved.
  if (!sameSpot(here, view)) storeBack(here);
  return '→ View ' + slot;
}

function save(slot) {
  const views = loadViews();
  views[slot] = currentView();
  storeViews(views);
  return 'Saved View ' + slot + ' (' + views[slot].pageName + ')';
}

async function jumpBack() {
  const back = loadBack();
  if (!back) return 'Nowhere to jump back to yet';
  const here = currentView();
  const err = await applyView(back);
  if (err) return err;
  storeBack(here); // so pressing it again toggles between the two spots
  return '← Back';
}

function list() {
  const views = loadViews();
  const parts = [];
  for (let i = 1; i <= 9; i++) {
    if (views[i]) parts.push(i + ': ' + views[i].pageName + ' @ ' + Math.round(views[i].zoom * 100) + '%');
  }
  return parts.length ? parts.join('   ·   ') : 'No saved views in this file';
}

async function run() {
  const cmd = figma.command || '';
  const m = cmd.match(/^(go|save)-([1-9])$/);
  let message;
  if (m && m[1] === 'go') message = await goTo(m[2]);
  else if (m && m[1] === 'save') message = save(m[2]);
  else if (cmd === 'back') message = await jumpBack();
  else if (cmd === 'list') message = list();
  else message = 'Unknown command';

  figma.notify(message, { timeout: cmd === 'list' ? 5000 : 900 });
  figma.closePlugin();
}

run().catch(function (e) {
  figma.closePlugin('Jumper error: ' + (e && e.message ? e.message : String(e)));
});
