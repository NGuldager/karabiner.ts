import {
  map,
  rule,
  writeToProfile,
  withModifier,
  modifierLayer,
  ToEvent,
  to$,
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

// Karabiner opens the app itself. toApp spawns a shell running `open -a`,
// which adds a noticeable delay before dinky can switch Space.
const openApp = (bundleId: string): ToEvent => ({
  software_function: { open_application: { bundle_identifier: bundleId } },
});

const dinkyPull = (bundleId: string) => `~/dotfiles/bin/dinky-pull ${bundleId}`;
// Asks dinky to switch to the app's workspace and focus its window. About
// twice as fast as activating the app and waiting for dinky to follow.
const dinkyFocus = (bundleId: string) => `~/dotfiles/bin/dinky-focus ${bundleId}`;

const shared = () => {
  return [
    rule(
      'Change caps_lock to control+option+shift (meh key) - escape if alone',
    ).manipulators([map('caps_lock').toMeh().toIfAlone('escape')]),
    // Same letters as the Meh open layer. Hyper pulls the app into the current
    // dinky workspace instead of switching to the app's own.
    rule('Hyper - dinky workspaces').manipulators([
      withModifier('Hyper')([
        map('t').to$(dinkyPull(terminal)),
        map('c').to$(dinkyPull(codingApp)),
        map('z').to$(dinkyPull(zen)),
        map('e').to$(dinkyPull(editor)),
        map('s').to$(dinkyPull(slack)),
        map('l').to$(dinkyPull('com.linear')),
        map('o').to$(dinkyPull('com.microsoft.Outlook')),
        map('b').to$(dinkyPull(chrome)),
        map('f').to$(dinkyPull(firefox)),
        map('h').to$('~/dotfiles/bin/dinky-home'),
        map('n').to$('~/dotfiles/bin/dinky-promote'),
      ]),
    ]),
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
        a: openApp(aiApplication),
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
      withModifier('Hyper')([map('a').to(openApp(aiApplication))]),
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
