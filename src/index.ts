import {
  map,
  rule,
  writeToProfile,
  withModifier,
  modifierLayer,
  to$,
  ifVar,
  toSetVar,
  toNotificationMessage,
  mapDoubleTap,
  mapSimultaneous,
} from 'karabiner.ts';
// import { getHomeRowMods } from './homerow';

const editor = 'com.microsoft.VSCode';
const codingApp = 'com.jetbrains.intellij';
const terminal = 'com.superlogical.rex';
const vpn = 'com.fortinet.forticlient.vpn';
const zen = 'app.zen-browser.zen';
const chrome = 'com.google.Chrome';
const slack = 'com.tinyspeck.slackmacgap';
const firefox = 'org.mozilla.firefox';

// const homeRowForInternalKeyboard = getHomeRowMods();
// const homeRowForMoonlander = getHomeRowMods(90);

const leaderKey = 'f19';

const aiApplication = 'com.anthropic.claudefordesktop';

const dinkyPull = (bundleId: string) => `~/dotfiles/bin/dinky-pull ${bundleId}`;
// Asks dinky to switch to the app's workspace and focus its window. About
// twice as fast as activating the app and waiting for dinky to follow.
const dinkyFocus = (bundleId: string) => `~/dotfiles/bin/dinky-focus ${bundleId}`;

// Turns the window layer off, as its own keys do after one press.
const endWindowLayer = [
  toSetVar('window-meh', 0),
  toSetVar('__layer', 0),
  toNotificationMessage('layer-window-meh', ''),
];

// Runs a dinky command from Meh+key while the window layer is active.
const windowLayerMehKey = (key: 'c' | 'f', dinkyCommand: string) =>
  map(key, 'Meh')
    .to$(`/opt/homebrew/bin/dinky ${dinkyCommand}`)
    .to(endWindowLayer)
    .condition(ifVar('window-meh', 1));

// Resizes from Shift+key while the window layer is active. The layer stays
// open so presses can repeat, and closes after a second without one, since
// leader mode otherwise ends only on escape.
const windowLayerResizeKey = (key: 'h' | 'j' | 'k' | 'l', resize: string) =>
  windowLayerRepeatKey(map(key, 'shift'), `resize ${resize}`);

// Moves focus from an arrow key, held open the same way as resizing.
const windowLayerFocusKey = (direction: 'left' | 'right' | 'up' | 'down') =>
  windowLayerRepeatKey(map(`${direction}_arrow`), `focus ${direction}`);

function windowLayerRepeatKey(from: ReturnType<typeof map>, dinkyCommand: string) {
  return from
    .to$(`/opt/homebrew/bin/dinky ${dinkyCommand}`)
    .toDelayedAction(endWindowLayer, [])
    .parameters({ 'basic.to_delayed_action_delay_milliseconds': 1000 })
    .condition(ifVar('window-meh', 1));
}

const shared = () => {
  return [
    rule(
      'Change caps_lock to control+option+shift (meh key) - escape if alone',
    ).manipulators([map('caps_lock').toMeh().toIfAlone('escape')]),
    rule('Hyper - dinky home and promote').manipulators([
      withModifier('Hyper')([
        map('h').to$('~/dotfiles/bin/dinky-home'),
        map('n').to$('~/dotfiles/bin/dinky-promote'),
      ]),
    ]),
    // Window layer keys the layer itself can't hold. A layer on a modifier
    // rejects modifiers on its own keys, and its own keys end it after one
    // press, so modified keys and the repeating arrows live in a rule ahead
    // of it and end the layer themselves. Centring runs through dinky so the script uses
    // dinky's Accessibility grant.
    rule('Meh layer - dinky windows - modified keys').manipulators([
      windowLayerMehKey('c', 'exec-and-forget ~/dotfiles/bin/dinky-center'),
      windowLayerMehKey('f', 'layout floating tiling'),
      windowLayerResizeKey('h', 'width -100'),
      windowLayerResizeKey('l', 'width +100'),
      windowLayerResizeKey('j', 'height -100'),
      windowLayerResizeKey('k', 'height +100'),
      windowLayerFocusKey('left'),
      windowLayerFocusKey('right'),
      windowLayerFocusKey('up'),
      windowLayerFocusKey('down'),
    ]),
    // Same letters as the Meh open layer, but pulls the app into the current
    // dinky workspace instead of switching to the app's own.
    modifierLayer('Meh', 'w', 'window-meh')
      .leaderMode()
      .description('Meh layer - dinky windows')
      .notification()
      .manipulators({
        t: to$(dinkyPull(terminal)),
        c: to$(dinkyPull(codingApp)),
        z: to$(dinkyPull(zen)),
        e: to$(dinkyPull(editor)),
        s: to$(dinkyPull(slack)),
        l: to$(dinkyPull('com.linear')),
        o: to$(dinkyPull('com.microsoft.Outlook')),
        b: to$(dinkyPull(chrome)),
        f: to$(dinkyPull(firefox)),
        h: to$('~/dotfiles/bin/dinky-home'),
        n: to$('~/dotfiles/bin/dinky-promote'),
        r: to$('/opt/homebrew/bin/dinky balance-sizes'),
      }),
    rule('Leader key setup').manipulators([
      // mapDoubleTap('left_command', 300).to(leaderKey),
      mapDoubleTap('right_option', 300).to(leaderKey),
      mapSimultaneous(['left_command', 'right_command']).to(leaderKey),
    ]),
    modifierLayer('Meh', 'a', 'open-meh')
      .leaderMode()
      .description('Meh layer - Open apps')
      .notification()
      .manipulators({
        a: to$(dinkyFocus(aiApplication)),
        v: to$(dinkyFocus(vpn)),
        e: to$(dinkyFocus(editor)),
        c: to$(dinkyFocus(codingApp)),
        z: to$(dinkyFocus(zen)),
        b: to$(dinkyFocus(chrome)),
        s: to$(dinkyFocus(slack)),
        o: to$(dinkyFocus('com.microsoft.Outlook')),
        l: to$(dinkyFocus('com.linear')),
        t: to$(dinkyFocus(terminal)),
        f: to$(dinkyFocus(firefox)),
        p: to$(dinkyFocus('com.usebruno.app')),
      }),
    rule('Symbols').manipulators([
      withModifier('Meh')([
        map('j').to('8', ['left_shift']),
        map('k').to('9', ['left_shift']),
        map('h').to('8', ['left_shift', 'left_option']),
        map('l').to('9', ['left_shift', 'left_option']),
        map('u').to('8', ['left_option']),
        map('i').to('9', ['left_option']),
        map('m').to('grave_accent_and_tilde'),
        map('comma').to('grave_accent_and_tilde', ['left_shift']),
        map('y').to('slash', ['left_shift']),
        map('o').to('non_us_backslash'),
        map('e').to$(dinkyFocus(editor)),
        map('v').to$(dinkyFocus(vpn)),
        map('c').to$(dinkyFocus(codingApp)),
        map('b').to$(dinkyFocus(chrome)),
        map('z').to$(dinkyFocus(zen)),
        map('s').to$(dinkyFocus(slack)),
        map('t').to$(dinkyFocus(terminal)),
        map('f').to$(dinkyFocus(firefox)),
      ]),
      withModifier('Hyper')([map('a').to$(dinkyFocus(aiApplication))]),
    ]),
  ];
};

// writeToProfile('Internal', shared().concat(homeRowForInternalKeyboard.rules), {
//   ...homeRowForInternalKeyboard.options,
// });

// writeToProfile('Moonlander', shared().concat(homeRowForMoonlander.rules), {
//   ...homeRowForMoonlander.options,
// });

writeToProfile('Simple', shared());

// writeToProfile('Clean', [])
