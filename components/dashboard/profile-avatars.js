import { addAvatarEffect, removeAvatarEffect } from './profile-effects.js';

const profiles = new Map([
  ['joi_boi', ['33-no-face']],
  ['sleepyhead', ['39-nezuko', 'butterflies']],
  ['priyanshu', ['59-ufo', 'orbit']],
  ['chaibiscuit', ['55-dumpling']],
  ['iamparca', ['43-little-knight', 'crown']],
  ['girish', ['03-cloud-dreamer']],
  ['fightmode', ['31-luffy', 'orbit']],
  ['sarah.k', ['14-leaf-spirit']],
  ['rishav', ['48-bison']],
  ['notagain', ['01-moon-cat', 'crown']],
  ['admin_fokasu', ['09-ember-sprite']],
]);

function makeAvatar(name) {
  const username = name.trim().replace(/^@/, '').toLowerCase();
  const [portrait, effect] = profiles.get(username === 'you' ? 'joi_boi' : username) ?? ['01-moon-cat'];
  const avatar = document.createElement('span');
  avatar.className = 'preview-profile-avatar';
  avatar.setAttribute('aria-hidden', 'true');
  const image = document.createElement('img');
  image.src = new URL(`./profile-assets/${portrait}.png`, import.meta.url).href;
  image.alt = '';
  image.width = image.height = 192;
  image.loading = 'lazy';
  image.decoding = 'async';
  avatar.append(image);
  if (effect) addAvatarEffect(avatar, effect);
  return avatar;
}

const placements = [
  ['.dash-account > svg:first-child', () => 'joi_boi', 'replaceWith'],
  ['.dash-social-card:not(.dash-room-card) .dash-social-avatar',
    node => node.closest('.dash-social-card').querySelector('.dash-social-user').textContent, 'replaceWith'],
  ['.friends-demo-avatar', node => node.nextElementSibling.querySelector('.friends-demo-name').textContent, 'replaceWith'],
  ['.community-demo-avatar', node => node.nextElementSibling.textContent, 'replaceWith'],
  ['.user-summary-avatar', node => node.nextElementSibling.textContent, 'replaceWith'],
  ['.glass-leaderboard .leaderboard-podium-name', node => node.textContent, 'prepend'],
  ['.glass-leaderboard .leaderboard-rank', node => node.nextElementSibling.textContent, 'replaceChildren'],
  ['.leaderboard-podium-info:not(.glass-leaderboard *)', node => node.querySelector('.leaderboard-podium-name').textContent, 'prepend'],
  ['.leaderboard-table tbody th:not(.glass-leaderboard *)', node => node.textContent, 'prepend'],
  ['.clan-demo-members tbody th', node => node.firstElementChild.textContent, 'prepend'],
  ['.clan-chat-message > div > strong', node => node.textContent, 'before'],
];
const selectors = placements.map(([selector]) => selector).join(', ');
const decorated = new WeakSet();

function decorate(node) {
  if (decorated.has(node)) return;
  const [, readName, insert] = placements.find(([selector]) => node.matches(selector));
  decorated.add(node);
  node[insert](makeAvatar(readName(node)));
}

function decoratePreviews(root) {
  if (!(root instanceof Element)) return;
  if (root.matches(selectors)) decorate(root);
  root.querySelectorAll(selectors).forEach(decorate);
}

const main = document.querySelector('main');
decoratePreviews(main);
new MutationObserver(records => {
  for (const { addedNodes, removedNodes } of records) {
    for (const node of addedNodes) decoratePreviews(node);
    for (const node of removedNodes) {
      if (!(node instanceof Element) || node.isConnected) continue;
      node.querySelectorAll('.preview-profile-effect').forEach(removeAvatarEffect);
    }
  }
}).observe(main, { childList: true, subtree: true });
