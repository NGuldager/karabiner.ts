import {
  map,
  rule,
  writeToProfile,
  withModifier,
  modifierLayer,
  to$,
  toKey,
  ifVar,
  toSetVar,
  toNotificationMessage,
  mapDoubleTap,
  mapSimultaneous,
} from 'karabiner.ts';
import type { ToEvent } from 'karabiner.ts';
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

const omniwmPull = (bundleId: string) => `~/dotfiles/bin/omniwm-pull ${bundleId}`;
// Activates the app like Cmd-Tab, launching it when needed, from Karabiner
// itself rather than a shell. OmniWM follows the activation to the app's
// workspace, and init.luau reveals a scratchpad app.
const openApp = (bundleId: string): ToEvent => ({
  software_function: { open_application: { bundle_identifier: bundleId } },
});
const omniwmctl = (command: string) => `/opt/homebrew/bin/omniwmctl ${command}`;

// Chords that OmniWM's init.luau binds to Luau functions, which omniwmctl
// can't call.
const omniwmCentre = toKey('return_or_enter', ['left_command', 'left_option']);
const omniwmSendHome = toKey('h', ['left_control', 'left_option', 'left_command']);

// Turns the window layer off, as its own keys do after one press.
const endWindowLayer = [
  toSetVar('window-meh', 0),
  toSetVar('__layer', 0),
  toNotificationMessage('layer-window-meh', ''),
];

// Runs Meh+key's events while the window layer is active, then ends it.
const windowLayerMehKey = (key: 'c' | 'f', ...events: ToEvent[]) =>
  map(key, 'Meh')
    .to(events)
    .to(endWindowLayer)
    .condition(ifVar('window-meh', 1));

// Resizes from Shift+key while the window layer is active. The layer stays
// open so presses can repeat, and closes after a second without one, since
// leader mode otherwise ends only on escape.
const windowLayerResizeKey = (key: 'h' | 'j' | 'k' | 'l', resize: string) =>
  windowLayerRepeatKey(map(key, 'shift'), `command ${resize}`);

// Moves focus from an arrow key, held open the same way as resizing.
const windowLayerFocusKey = (direction: 'left' | 'right' | 'up' | 'down') =>
  windowLayerRepeatKey(map(`${direction}_arrow`), `command focus ${direction}`);

function windowLayerRepeatKey(from: ReturnType<typeof map>, omniwmCommand: string) {
  return from
    .to$(omniwmctl(omniwmCommand))
    .toDelayedAction(endWindowLayer, [])
    .parameters({ 'basic.to_delayed_action_delay_milliseconds': 1000 })
    .condition(ifVar('window-meh', 1));
}

const shared = () => {
  return [
    rule(
      'Change caps_lock to control+option+shift (meh key) - escape if alone',
    ).manipulators([map('caps_lock').toMeh().toIfAlone('escape')]),
    rule('Hyper - OmniWM send home').manipulators([
      withModifier('Hyper')([map('h').to(omniwmSendHome)]),
    ]),
    // Window layer keys the layer itself can't hold. A layer on a modifier
    // rejects modifiers on its own keys, and its own keys end it after one
    // press, so modified keys and the repeating arrows live in a rule ahead
    // of it and end the layer themselves.
    rule('Meh layer - OmniWM windows - modified keys').manipulators([
      windowLayerMehKey('c', omniwmCentre),
      windowLayerMehKey('f', to$(omniwmctl('command toggle-focused-window-floating'))),
      windowLayerResizeKey('h', 'set-container-primary-span -5%'),
      windowLayerResizeKey('l', 'set-container-primary-span +5%'),
      windowLayerResizeKey('j', 'set-window-secondary-span -5%'),
      windowLayerResizeKey('k', 'set-window-secondary-span +5%'),
      windowLayerFocusKey('left'),
      windowLayerFocusKey('right'),
      windowLayerFocusKey('up'),
      windowLayerFocusKey('down'),
    ]),
    // Same letters as the Meh open layer, but pulls the app into the current
    // OmniWM workspace instead of switching to the app's own.
    modifierLayer('Meh', 'w', 'window-meh')
      .leaderMode()
      .description('Meh layer - OmniWM windows')
      .notification()
      .manipulators({
        t: to$(omniwmPull(terminal)),
        c: to$(omniwmPull(codingApp)),
        z: to$(omniwmPull(zen)),
        e: to$(omniwmPull(editor)),
        s: to$(omniwmPull(slack)),
        l: to$(omniwmPull('com.linear')),
        o: to$(omniwmPull('com.microsoft.Outlook')),
        b: to$(omniwmPull(chrome)),
        f: to$(omniwmPull(firefox)),
        h: omniwmSendHome,
        r: to$(omniwmctl('command balance-sizes')),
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
        a: openApp(aiApplication),
        v: openApp(vpn),
        e: openApp(editor),
        c: openApp(codingApp),
        z: openApp(zen),
        b: openApp(chrome),
        s: openApp(slack),
        o: openApp('com.microsoft.Outlook'),
        l: openApp('com.linear'),
        t: openApp(terminal),
        f: openApp(firefox),
        p: openApp('com.usebruno.app'),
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
        map('e').to(openApp(editor)),
        map('v').to(openApp(vpn)),
        map('c').to(openApp(codingApp)),
        map('b').to(openApp(chrome)),
        map('z').to(openApp(zen)),
        map('s').to(openApp(slack)),
        map('t').to(openApp(terminal)),
        map('f').to(openApp(firefox)),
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
