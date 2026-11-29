'use strict';

// PUDDING-FORK[F018] Keyboard geometry for the 64 / 87 / 96 / 108 layouts. The keycap look,
// case size and materials stay identical to the original 15U keyboard; wider layouts use a
// smaller key pitch so they still fit the fixed Pudding window.
K.keyboardLayouts = {
  "64": {
    "id": "64",
    "name": "64 键",
    "totalUnits": 15,
    "totalRows": 5,
    "keys": [
      {
        "code": "Escape",
        "label": "esc",
        "accent": "orange",
        "row": 0,
        "rowY": 0,
        "uStart": 0,
        "uWidth": 1
      },
      {
        "code": "Digit1",
        "label": "1",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 1,
        "uWidth": 1
      },
      {
        "code": "Digit2",
        "label": "2",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 2,
        "uWidth": 1
      },
      {
        "code": "Digit3",
        "label": "3",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 3,
        "uWidth": 1
      },
      {
        "code": "Digit4",
        "label": "4",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 4,
        "uWidth": 1
      },
      {
        "code": "Digit5",
        "label": "5",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 5,
        "uWidth": 1
      },
      {
        "code": "Digit6",
        "label": "6",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 6,
        "uWidth": 1
      },
      {
        "code": "Digit7",
        "label": "7",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 7,
        "uWidth": 1
      },
      {
        "code": "Digit8",
        "label": "8",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 8,
        "uWidth": 1
      },
      {
        "code": "Digit9",
        "label": "9",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 9,
        "uWidth": 1
      },
      {
        "code": "Digit0",
        "label": "0",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 10,
        "uWidth": 1
      },
      {
        "code": "Minus",
        "label": "-",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 11,
        "uWidth": 1
      },
      {
        "code": "Equal",
        "label": "=",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 12,
        "uWidth": 1
      },
      {
        "code": "Backspace",
        "label": "⌫",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 13,
        "uWidth": 2
      },
      {
        "code": "Tab",
        "label": "⇥",
        "accent": "mod",
        "row": 1,
        "rowY": 1,
        "uStart": 0,
        "uWidth": 1.5
      },
      {
        "code": "KeyQ",
        "label": "Q",
        "accent": "base",
        "row": 1,
        "rowY": 1,
        "uStart": 1.5,
        "uWidth": 1
      },
      {
        "code": "KeyW",
        "label": "W",
        "accent": "base",
        "row": 1,
        "rowY": 1,
        "uStart": 2.5,
        "uWidth": 1
      },
      {
        "code": "KeyE",
        "label": "E",
        "accent": "base",
        "row": 1,
        "rowY": 1,
        "uStart": 3.5,
        "uWidth": 1
      },
      {
        "code": "KeyR",
        "label": "R",
        "accent": "base",
        "row": 1,
        "rowY": 1,
        "uStart": 4.5,
        "uWidth": 1
      },
      {
        "code": "KeyT",
        "label": "T",
        "accent": "base",
        "row": 1,
        "rowY": 1,
        "uStart": 5.5,
        "uWidth": 1
      },
      {
        "code": "KeyY",
        "label": "Y",
        "accent": "base",
        "row": 1,
        "rowY": 1,
        "uStart": 6.5,
        "uWidth": 1
      },
      {
        "code": "KeyU",
        "label": "U",
        "accent": "base",
        "row": 1,
        "rowY": 1,
        "uStart": 7.5,
        "uWidth": 1
      },
      {
        "code": "KeyI",
        "label": "I",
        "accent": "base",
        "row": 1,
        "rowY": 1,
        "uStart": 8.5,
        "uWidth": 1
      },
      {
        "code": "KeyO",
        "label": "O",
        "accent": "base",
        "row": 1,
        "rowY": 1,
        "uStart": 9.5,
        "uWidth": 1
      },
      {
        "code": "KeyP",
        "label": "P",
        "accent": "base",
        "row": 1,
        "rowY": 1,
        "uStart": 10.5,
        "uWidth": 1
      },
      {
        "code": "BracketLeft",
        "label": "[",
        "accent": "base",
        "row": 1,
        "rowY": 1,
        "uStart": 11.5,
        "uWidth": 1
      },
      {
        "code": "BracketRight",
        "label": "]",
        "accent": "base",
        "row": 1,
        "rowY": 1,
        "uStart": 12.5,
        "uWidth": 1
      },
      {
        "code": "Backslash",
        "label": "\\",
        "accent": "mod",
        "row": 1,
        "rowY": 1,
        "uStart": 13.5,
        "uWidth": 1.5
      },
      {
        "code": "CapsLock",
        "label": "⇪",
        "accent": "mod",
        "row": 2,
        "rowY": 2,
        "uStart": 0,
        "uWidth": 1.75
      },
      {
        "code": "KeyA",
        "label": "A",
        "accent": "base",
        "row": 2,
        "rowY": 2,
        "uStart": 1.75,
        "uWidth": 1
      },
      {
        "code": "KeyS",
        "label": "S",
        "accent": "base",
        "row": 2,
        "rowY": 2,
        "uStart": 2.75,
        "uWidth": 1
      },
      {
        "code": "KeyD",
        "label": "D",
        "accent": "base",
        "row": 2,
        "rowY": 2,
        "uStart": 3.75,
        "uWidth": 1
      },
      {
        "code": "KeyF",
        "label": "F",
        "accent": "base",
        "row": 2,
        "rowY": 2,
        "uStart": 4.75,
        "uWidth": 1
      },
      {
        "code": "KeyG",
        "label": "G",
        "accent": "base",
        "row": 2,
        "rowY": 2,
        "uStart": 5.75,
        "uWidth": 1
      },
      {
        "code": "KeyH",
        "label": "H",
        "accent": "base",
        "row": 2,
        "rowY": 2,
        "uStart": 6.75,
        "uWidth": 1
      },
      {
        "code": "KeyJ",
        "label": "J",
        "accent": "base",
        "row": 2,
        "rowY": 2,
        "uStart": 7.75,
        "uWidth": 1
      },
      {
        "code": "KeyK",
        "label": "K",
        "accent": "base",
        "row": 2,
        "rowY": 2,
        "uStart": 8.75,
        "uWidth": 1
      },
      {
        "code": "KeyL",
        "label": "L",
        "accent": "base",
        "row": 2,
        "rowY": 2,
        "uStart": 9.75,
        "uWidth": 1
      },
      {
        "code": "Semicolon",
        "label": ";",
        "accent": "base",
        "row": 2,
        "rowY": 2,
        "uStart": 10.75,
        "uWidth": 1
      },
      {
        "code": "Quote",
        "label": "'",
        "accent": "base",
        "row": 2,
        "rowY": 2,
        "uStart": 11.75,
        "uWidth": 1
      },
      {
        "code": "Enter",
        "label": "⏎",
        "accent": "orange",
        "row": 2,
        "rowY": 2,
        "uStart": 12.75,
        "uWidth": 2.25
      },
      {
        "code": "ShiftLeft",
        "label": "⇧",
        "accent": "mod",
        "row": 3,
        "rowY": 3,
        "uStart": 0,
        "uWidth": 2.25
      },
      {
        "code": "KeyZ",
        "label": "Z",
        "accent": "base",
        "row": 3,
        "rowY": 3,
        "uStart": 2.25,
        "uWidth": 1
      },
      {
        "code": "KeyX",
        "label": "X",
        "accent": "base",
        "row": 3,
        "rowY": 3,
        "uStart": 3.25,
        "uWidth": 1
      },
      {
        "code": "KeyC",
        "label": "C",
        "accent": "base",
        "row": 3,
        "rowY": 3,
        "uStart": 4.25,
        "uWidth": 1
      },
      {
        "code": "KeyV",
        "label": "V",
        "accent": "base",
        "row": 3,
        "rowY": 3,
        "uStart": 5.25,
        "uWidth": 1
      },
      {
        "code": "KeyB",
        "label": "B",
        "accent": "base",
        "row": 3,
        "rowY": 3,
        "uStart": 6.25,
        "uWidth": 1
      },
      {
        "code": "KeyN",
        "label": "N",
        "accent": "base",
        "row": 3,
        "rowY": 3,
        "uStart": 7.25,
        "uWidth": 1
      },
      {
        "code": "KeyM",
        "label": "M",
        "accent": "base",
        "row": 3,
        "rowY": 3,
        "uStart": 8.25,
        "uWidth": 1
      },
      {
        "code": "Comma",
        "label": ",",
        "accent": "base",
        "row": 3,
        "rowY": 3,
        "uStart": 9.25,
        "uWidth": 1
      },
      {
        "code": "Period",
        "label": ".",
        "accent": "base",
        "row": 3,
        "rowY": 3,
        "uStart": 10.25,
        "uWidth": 1
      },
      {
        "code": "Slash",
        "label": "/",
        "accent": "base",
        "row": 3,
        "rowY": 3,
        "uStart": 11.25,
        "uWidth": 1
      },
      {
        "code": "ShiftRight",
        "label": "⇧",
        "accent": "mod",
        "row": 3,
        "rowY": 3,
        "uStart": 12.25,
        "uWidth": 1.75
      },
      {
        "code": "ArrowUp",
        "label": "↑",
        "accent": "mod",
        "row": 3,
        "rowY": 3,
        "uStart": 14,
        "uWidth": 1
      },
      {
        "code": "ControlLeft",
        "label": "⌃",
        "accent": "mod",
        "row": 4,
        "rowY": 4,
        "uStart": 0,
        "uWidth": 1.25
      },
      {
        "code": "AltLeft",
        "label": "⌥",
        "accent": "mod",
        "row": 4,
        "rowY": 4,
        "uStart": 1.25,
        "uWidth": 1.25
      },
      {
        "code": "MetaLeft",
        "label": "⌘",
        "accent": "mod",
        "row": 4,
        "rowY": 4,
        "uStart": 2.5,
        "uWidth": 1.25
      },
      {
        "code": "Space",
        "label": "space",
        "accent": "base",
        "row": 4,
        "rowY": 4,
        "uStart": 3.75,
        "uWidth": 6.25
      },
      {
        "code": "MetaRight",
        "label": "⌘",
        "accent": "mod",
        "row": 4,
        "rowY": 4,
        "uStart": 10,
        "uWidth": 1
      },
      {
        "code": "ArrowLeft",
        "label": "←",
        "accent": "mod",
        "row": 4,
        "rowY": 4,
        "uStart": 11,
        "uWidth": 1
      },
      {
        "code": "ArrowDown",
        "label": "↓",
        "accent": "mod",
        "row": 4,
        "rowY": 4,
        "uStart": 12,
        "uWidth": 1
      },
      {
        "code": "ArrowRight",
        "label": "→",
        "accent": "mod",
        "row": 4,
        "rowY": 4,
        "uStart": 13,
        "uWidth": 1
      }
    ]
  },
  "87": {
    "id": "87",
    "name": "87 键",
    "totalUnits": 18.35,
    "totalRows": 6.25,
    "keys": [
      {
        "code": "Escape",
        "label": "esc",
        "accent": "orange",
        "row": 0,
        "rowY": 0,
        "uStart": 0,
        "uWidth": 1
      },
      {
        "code": "F1",
        "label": "F1",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 2,
        "uWidth": 1
      },
      {
        "code": "F2",
        "label": "F2",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 3,
        "uWidth": 1
      },
      {
        "code": "F3",
        "label": "F3",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 4,
        "uWidth": 1
      },
      {
        "code": "F4",
        "label": "F4",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 5,
        "uWidth": 1
      },
      {
        "code": "F5",
        "label": "F5",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 6.5,
        "uWidth": 1
      },
      {
        "code": "F6",
        "label": "F6",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 7.5,
        "uWidth": 1
      },
      {
        "code": "F7",
        "label": "F7",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 8.5,
        "uWidth": 1
      },
      {
        "code": "F8",
        "label": "F8",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 9.5,
        "uWidth": 1
      },
      {
        "code": "F9",
        "label": "F9",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 11,
        "uWidth": 1
      },
      {
        "code": "F10",
        "label": "F10",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 12,
        "uWidth": 1
      },
      {
        "code": "F11",
        "label": "F11",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 13,
        "uWidth": 1
      },
      {
        "code": "F12",
        "label": "F12",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 14,
        "uWidth": 1
      },
      {
        "code": "PrintScreen",
        "label": "prt",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 15.35,
        "uWidth": 1
      },
      {
        "code": "ScrollLock",
        "label": "scr",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 16.35,
        "uWidth": 1
      },
      {
        "code": "Pause",
        "label": "pau",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 17.35,
        "uWidth": 1
      },
      {
        "code": "Backquote",
        "label": "`",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 0,
        "uWidth": 1
      },
      {
        "code": "Digit1",
        "label": "1",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 1,
        "uWidth": 1
      },
      {
        "code": "Digit2",
        "label": "2",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 2,
        "uWidth": 1
      },
      {
        "code": "Digit3",
        "label": "3",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 3,
        "uWidth": 1
      },
      {
        "code": "Digit4",
        "label": "4",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 4,
        "uWidth": 1
      },
      {
        "code": "Digit5",
        "label": "5",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 5,
        "uWidth": 1
      },
      {
        "code": "Digit6",
        "label": "6",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 6,
        "uWidth": 1
      },
      {
        "code": "Digit7",
        "label": "7",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 7,
        "uWidth": 1
      },
      {
        "code": "Digit8",
        "label": "8",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 8,
        "uWidth": 1
      },
      {
        "code": "Digit9",
        "label": "9",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 9,
        "uWidth": 1
      },
      {
        "code": "Digit0",
        "label": "0",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 10,
        "uWidth": 1
      },
      {
        "code": "Minus",
        "label": "-",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 11,
        "uWidth": 1
      },
      {
        "code": "Equal",
        "label": "=",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 12,
        "uWidth": 1
      },
      {
        "code": "Backspace",
        "label": "⌫",
        "accent": "mod",
        "row": 1,
        "rowY": 1.25,
        "uStart": 13,
        "uWidth": 2
      },
      {
        "code": "Insert",
        "label": "ins",
        "accent": "mod",
        "row": 1,
        "rowY": 1.25,
        "uStart": 15.35,
        "uWidth": 1
      },
      {
        "code": "Home",
        "label": "home",
        "accent": "mod",
        "row": 1,
        "rowY": 1.25,
        "uStart": 16.35,
        "uWidth": 1
      },
      {
        "code": "PageUp",
        "label": "pg↑",
        "accent": "mod",
        "row": 1,
        "rowY": 1.25,
        "uStart": 17.35,
        "uWidth": 1
      },
      {
        "code": "Tab",
        "label": "⇥",
        "accent": "mod",
        "row": 2,
        "rowY": 2.25,
        "uStart": 0,
        "uWidth": 1.5
      },
      {
        "code": "KeyQ",
        "label": "Q",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 1.5,
        "uWidth": 1
      },
      {
        "code": "KeyW",
        "label": "W",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 2.5,
        "uWidth": 1
      },
      {
        "code": "KeyE",
        "label": "E",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 3.5,
        "uWidth": 1
      },
      {
        "code": "KeyR",
        "label": "R",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 4.5,
        "uWidth": 1
      },
      {
        "code": "KeyT",
        "label": "T",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 5.5,
        "uWidth": 1
      },
      {
        "code": "KeyY",
        "label": "Y",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 6.5,
        "uWidth": 1
      },
      {
        "code": "KeyU",
        "label": "U",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 7.5,
        "uWidth": 1
      },
      {
        "code": "KeyI",
        "label": "I",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 8.5,
        "uWidth": 1
      },
      {
        "code": "KeyO",
        "label": "O",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 9.5,
        "uWidth": 1
      },
      {
        "code": "KeyP",
        "label": "P",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 10.5,
        "uWidth": 1
      },
      {
        "code": "BracketLeft",
        "label": "[",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 11.5,
        "uWidth": 1
      },
      {
        "code": "BracketRight",
        "label": "]",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 12.5,
        "uWidth": 1
      },
      {
        "code": "Backslash",
        "label": "\\",
        "accent": "mod",
        "row": 2,
        "rowY": 2.25,
        "uStart": 13.5,
        "uWidth": 1.5
      },
      {
        "code": "Delete",
        "label": "del",
        "accent": "mod",
        "row": 2,
        "rowY": 2.25,
        "uStart": 15.35,
        "uWidth": 1
      },
      {
        "code": "End",
        "label": "end",
        "accent": "mod",
        "row": 2,
        "rowY": 2.25,
        "uStart": 16.35,
        "uWidth": 1
      },
      {
        "code": "PageDown",
        "label": "pg↓",
        "accent": "mod",
        "row": 2,
        "rowY": 2.25,
        "uStart": 17.35,
        "uWidth": 1
      },
      {
        "code": "CapsLock",
        "label": "⇪",
        "accent": "mod",
        "row": 3,
        "rowY": 3.25,
        "uStart": 0,
        "uWidth": 1.75
      },
      {
        "code": "KeyA",
        "label": "A",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 1.75,
        "uWidth": 1
      },
      {
        "code": "KeyS",
        "label": "S",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 2.75,
        "uWidth": 1
      },
      {
        "code": "KeyD",
        "label": "D",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 3.75,
        "uWidth": 1
      },
      {
        "code": "KeyF",
        "label": "F",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 4.75,
        "uWidth": 1
      },
      {
        "code": "KeyG",
        "label": "G",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 5.75,
        "uWidth": 1
      },
      {
        "code": "KeyH",
        "label": "H",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 6.75,
        "uWidth": 1
      },
      {
        "code": "KeyJ",
        "label": "J",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 7.75,
        "uWidth": 1
      },
      {
        "code": "KeyK",
        "label": "K",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 8.75,
        "uWidth": 1
      },
      {
        "code": "KeyL",
        "label": "L",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 9.75,
        "uWidth": 1
      },
      {
        "code": "Semicolon",
        "label": ";",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 10.75,
        "uWidth": 1
      },
      {
        "code": "Quote",
        "label": "'",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 11.75,
        "uWidth": 1
      },
      {
        "code": "Enter",
        "label": "⏎",
        "accent": "orange",
        "row": 3,
        "rowY": 3.25,
        "uStart": 12.75,
        "uWidth": 2.25
      },
      {
        "code": "ShiftLeft",
        "label": "⇧",
        "accent": "mod",
        "row": 4,
        "rowY": 4.25,
        "uStart": 0,
        "uWidth": 2.25
      },
      {
        "code": "KeyZ",
        "label": "Z",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 2.25,
        "uWidth": 1
      },
      {
        "code": "KeyX",
        "label": "X",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 3.25,
        "uWidth": 1
      },
      {
        "code": "KeyC",
        "label": "C",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 4.25,
        "uWidth": 1
      },
      {
        "code": "KeyV",
        "label": "V",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 5.25,
        "uWidth": 1
      },
      {
        "code": "KeyB",
        "label": "B",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 6.25,
        "uWidth": 1
      },
      {
        "code": "KeyN",
        "label": "N",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 7.25,
        "uWidth": 1
      },
      {
        "code": "KeyM",
        "label": "M",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 8.25,
        "uWidth": 1
      },
      {
        "code": "Comma",
        "label": ",",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 9.25,
        "uWidth": 1
      },
      {
        "code": "Period",
        "label": ".",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 10.25,
        "uWidth": 1
      },
      {
        "code": "Slash",
        "label": "/",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 11.25,
        "uWidth": 1
      },
      {
        "code": "ShiftRight",
        "label": "⇧",
        "accent": "mod",
        "row": 4,
        "rowY": 4.25,
        "uStart": 12.25,
        "uWidth": 2.75
      },
      {
        "code": "ArrowUp",
        "label": "↑",
        "accent": "mod",
        "row": 4,
        "rowY": 4.25,
        "uStart": 16.35,
        "uWidth": 1
      },
      {
        "code": "ControlLeft",
        "label": "⌃",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 0,
        "uWidth": 1.25
      },
      {
        "code": "MetaLeft",
        "label": "⌘",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 1.25,
        "uWidth": 1.25
      },
      {
        "code": "AltLeft",
        "label": "⌥",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 2.5,
        "uWidth": 1.25
      },
      {
        "code": "Space",
        "label": "space",
        "accent": "base",
        "row": 5,
        "rowY": 5.25,
        "uStart": 3.75,
        "uWidth": 6.25
      },
      {
        "code": "AltRight",
        "label": "⌥",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 10,
        "uWidth": 1.25
      },
      {
        "code": "MetaRight",
        "label": "⌘",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 11.25,
        "uWidth": 1.25
      },
      {
        "code": "ContextMenu",
        "label": "▤",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 12.5,
        "uWidth": 1.25
      },
      {
        "code": "ControlRight",
        "label": "⌃",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 13.75,
        "uWidth": 1.25
      },
      {
        "code": "ArrowLeft",
        "label": "←",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 15.35,
        "uWidth": 1
      },
      {
        "code": "ArrowDown",
        "label": "↓",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 16.35,
        "uWidth": 1
      },
      {
        "code": "ArrowRight",
        "label": "→",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 17.35,
        "uWidth": 1
      }
    ]
  },
  "96": {
    "id": "96",
    "name": "96 键",
    "totalUnits": 19.5,
    "totalRows": 6.25,
    "keys": [
      {
        "code": "Escape",
        "label": "esc",
        "accent": "orange",
        "row": 0,
        "rowY": 0,
        "uStart": 0,
        "uWidth": 1
      },
      {
        "code": "F1",
        "label": "F1",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 2,
        "uWidth": 1
      },
      {
        "code": "F2",
        "label": "F2",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 3,
        "uWidth": 1
      },
      {
        "code": "F3",
        "label": "F3",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 4,
        "uWidth": 1
      },
      {
        "code": "F4",
        "label": "F4",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 5,
        "uWidth": 1
      },
      {
        "code": "F5",
        "label": "F5",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 6.5,
        "uWidth": 1
      },
      {
        "code": "F6",
        "label": "F6",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 7.5,
        "uWidth": 1
      },
      {
        "code": "F7",
        "label": "F7",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 8.5,
        "uWidth": 1
      },
      {
        "code": "F8",
        "label": "F8",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 9.5,
        "uWidth": 1
      },
      {
        "code": "F9",
        "label": "F9",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 11,
        "uWidth": 1
      },
      {
        "code": "F10",
        "label": "F10",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 12,
        "uWidth": 1
      },
      {
        "code": "F11",
        "label": "F11",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 13,
        "uWidth": 1
      },
      {
        "code": "F12",
        "label": "F12",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 14,
        "uWidth": 1
      },
      {
        "code": "Insert",
        "label": "ins",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 15.5,
        "uWidth": 1
      },
      {
        "code": "Delete",
        "label": "del",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 16.5,
        "uWidth": 1
      },
      {
        "code": "PageUp",
        "label": "pg↑",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 17.5,
        "uWidth": 1
      },
      {
        "code": "PageDown",
        "label": "pg↓",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 18.5,
        "uWidth": 1
      },
      {
        "code": "Backquote",
        "label": "`",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 0,
        "uWidth": 1
      },
      {
        "code": "Digit1",
        "label": "1",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 1,
        "uWidth": 1
      },
      {
        "code": "Digit2",
        "label": "2",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 2,
        "uWidth": 1
      },
      {
        "code": "Digit3",
        "label": "3",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 3,
        "uWidth": 1
      },
      {
        "code": "Digit4",
        "label": "4",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 4,
        "uWidth": 1
      },
      {
        "code": "Digit5",
        "label": "5",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 5,
        "uWidth": 1
      },
      {
        "code": "Digit6",
        "label": "6",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 6,
        "uWidth": 1
      },
      {
        "code": "Digit7",
        "label": "7",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 7,
        "uWidth": 1
      },
      {
        "code": "Digit8",
        "label": "8",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 8,
        "uWidth": 1
      },
      {
        "code": "Digit9",
        "label": "9",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 9,
        "uWidth": 1
      },
      {
        "code": "Digit0",
        "label": "0",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 10,
        "uWidth": 1
      },
      {
        "code": "Minus",
        "label": "-",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 11,
        "uWidth": 1
      },
      {
        "code": "Equal",
        "label": "=",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 12,
        "uWidth": 1
      },
      {
        "code": "Backspace",
        "label": "⌫",
        "accent": "mod",
        "row": 1,
        "rowY": 1.25,
        "uStart": 13,
        "uWidth": 2
      },
      {
        "code": "NumLock",
        "label": "num",
        "accent": "mod",
        "row": 1,
        "rowY": 1.25,
        "uStart": 15.5,
        "uWidth": 1
      },
      {
        "code": "NumpadDivide",
        "label": "/",
        "accent": "mod",
        "row": 1,
        "rowY": 1.25,
        "uStart": 16.5,
        "uWidth": 1
      },
      {
        "code": "NumpadMultiply",
        "label": "*",
        "accent": "mod",
        "row": 1,
        "rowY": 1.25,
        "uStart": 17.5,
        "uWidth": 1
      },
      {
        "code": "NumpadSubtract",
        "label": "-",
        "accent": "mod",
        "row": 1,
        "rowY": 1.25,
        "uStart": 18.5,
        "uWidth": 1
      },
      {
        "code": "Tab",
        "label": "⇥",
        "accent": "mod",
        "row": 2,
        "rowY": 2.25,
        "uStart": 0,
        "uWidth": 1.5
      },
      {
        "code": "KeyQ",
        "label": "Q",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 1.5,
        "uWidth": 1
      },
      {
        "code": "KeyW",
        "label": "W",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 2.5,
        "uWidth": 1
      },
      {
        "code": "KeyE",
        "label": "E",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 3.5,
        "uWidth": 1
      },
      {
        "code": "KeyR",
        "label": "R",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 4.5,
        "uWidth": 1
      },
      {
        "code": "KeyT",
        "label": "T",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 5.5,
        "uWidth": 1
      },
      {
        "code": "KeyY",
        "label": "Y",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 6.5,
        "uWidth": 1
      },
      {
        "code": "KeyU",
        "label": "U",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 7.5,
        "uWidth": 1
      },
      {
        "code": "KeyI",
        "label": "I",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 8.5,
        "uWidth": 1
      },
      {
        "code": "KeyO",
        "label": "O",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 9.5,
        "uWidth": 1
      },
      {
        "code": "KeyP",
        "label": "P",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 10.5,
        "uWidth": 1
      },
      {
        "code": "BracketLeft",
        "label": "[",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 11.5,
        "uWidth": 1
      },
      {
        "code": "BracketRight",
        "label": "]",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 12.5,
        "uWidth": 1
      },
      {
        "code": "Backslash",
        "label": "\\",
        "accent": "mod",
        "row": 2,
        "rowY": 2.25,
        "uStart": 13.5,
        "uWidth": 1.5
      },
      {
        "code": "Numpad7",
        "label": "7",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 15.5,
        "uWidth": 1
      },
      {
        "code": "Numpad8",
        "label": "8",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 16.5,
        "uWidth": 1
      },
      {
        "code": "Numpad9",
        "label": "9",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 17.5,
        "uWidth": 1
      },
      {
        "code": "NumpadAdd",
        "label": "+",
        "accent": "mod",
        "row": 2,
        "rowY": 2.25,
        "uStart": 18.5,
        "uWidth": 1,
        "rowSpan": 2
      },
      {
        "code": "CapsLock",
        "label": "⇪",
        "accent": "mod",
        "row": 3,
        "rowY": 3.25,
        "uStart": 0,
        "uWidth": 1.75
      },
      {
        "code": "KeyA",
        "label": "A",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 1.75,
        "uWidth": 1
      },
      {
        "code": "KeyS",
        "label": "S",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 2.75,
        "uWidth": 1
      },
      {
        "code": "KeyD",
        "label": "D",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 3.75,
        "uWidth": 1
      },
      {
        "code": "KeyF",
        "label": "F",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 4.75,
        "uWidth": 1
      },
      {
        "code": "KeyG",
        "label": "G",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 5.75,
        "uWidth": 1
      },
      {
        "code": "KeyH",
        "label": "H",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 6.75,
        "uWidth": 1
      },
      {
        "code": "KeyJ",
        "label": "J",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 7.75,
        "uWidth": 1
      },
      {
        "code": "KeyK",
        "label": "K",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 8.75,
        "uWidth": 1
      },
      {
        "code": "KeyL",
        "label": "L",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 9.75,
        "uWidth": 1
      },
      {
        "code": "Semicolon",
        "label": ";",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 10.75,
        "uWidth": 1
      },
      {
        "code": "Quote",
        "label": "'",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 11.75,
        "uWidth": 1
      },
      {
        "code": "Enter",
        "label": "⏎",
        "accent": "orange",
        "row": 3,
        "rowY": 3.25,
        "uStart": 12.75,
        "uWidth": 2.25
      },
      {
        "code": "Numpad4",
        "label": "4",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 15.5,
        "uWidth": 1
      },
      {
        "code": "Numpad5",
        "label": "5",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 16.5,
        "uWidth": 1
      },
      {
        "code": "Numpad6",
        "label": "6",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 17.5,
        "uWidth": 1
      },
      {
        "code": "ShiftLeft",
        "label": "⇧",
        "accent": "mod",
        "row": 4,
        "rowY": 4.25,
        "uStart": 0,
        "uWidth": 2.25
      },
      {
        "code": "KeyZ",
        "label": "Z",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 2.25,
        "uWidth": 1
      },
      {
        "code": "KeyX",
        "label": "X",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 3.25,
        "uWidth": 1
      },
      {
        "code": "KeyC",
        "label": "C",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 4.25,
        "uWidth": 1
      },
      {
        "code": "KeyV",
        "label": "V",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 5.25,
        "uWidth": 1
      },
      {
        "code": "KeyB",
        "label": "B",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 6.25,
        "uWidth": 1
      },
      {
        "code": "KeyN",
        "label": "N",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 7.25,
        "uWidth": 1
      },
      {
        "code": "KeyM",
        "label": "M",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 8.25,
        "uWidth": 1
      },
      {
        "code": "Comma",
        "label": ",",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 9.25,
        "uWidth": 1
      },
      {
        "code": "Period",
        "label": ".",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 10.25,
        "uWidth": 1
      },
      {
        "code": "Slash",
        "label": "/",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 11.25,
        "uWidth": 1
      },
      {
        "code": "ShiftRight",
        "label": "⇧",
        "accent": "mod",
        "row": 4,
        "rowY": 4.25,
        "uStart": 12.25,
        "uWidth": 1.75
      },
      {
        "code": "ArrowUp",
        "label": "↑",
        "accent": "mod",
        "row": 4,
        "rowY": 4.25,
        "uStart": 14.25,
        "uWidth": 1
      },
      {
        "code": "Numpad1",
        "label": "1",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 15.5,
        "uWidth": 1
      },
      {
        "code": "Numpad2",
        "label": "2",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 16.5,
        "uWidth": 1
      },
      {
        "code": "Numpad3",
        "label": "3",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 17.5,
        "uWidth": 1
      },
      {
        "code": "NumpadEnter",
        "label": "⏎",
        "accent": "orange",
        "row": 4,
        "rowY": 4.25,
        "uStart": 18.5,
        "uWidth": 1,
        "rowSpan": 2
      },
      {
        "code": "ControlLeft",
        "label": "⌃",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 0,
        "uWidth": 1.25
      },
      {
        "code": "MetaLeft",
        "label": "⌘",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 1.25,
        "uWidth": 1.25
      },
      {
        "code": "AltLeft",
        "label": "⌥",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 2.5,
        "uWidth": 1.25
      },
      {
        "code": "Space",
        "label": "space",
        "accent": "base",
        "row": 5,
        "rowY": 5.25,
        "uStart": 3.75,
        "uWidth": 6.25
      },
      {
        "code": "AltRight",
        "label": "⌥",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 10,
        "uWidth": 1
      },
      {
        "code": "Fn",
        "label": "fn",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 11,
        "uWidth": 1
      },
      {
        "code": "ControlRight",
        "label": "⌃",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 12,
        "uWidth": 1
      },
      {
        "code": "ArrowLeft",
        "label": "←",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 13.25,
        "uWidth": 1
      },
      {
        "code": "ArrowDown",
        "label": "↓",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 14.25,
        "uWidth": 1
      },
      {
        "code": "ArrowRight",
        "label": "→",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 15.25,
        "uWidth": 1
      },
      {
        "code": "Numpad0",
        "label": "0",
        "accent": "base",
        "row": 5,
        "rowY": 5.25,
        "uStart": 16.5,
        "uWidth": 1
      },
      {
        "code": "NumpadDecimal",
        "label": ".",
        "accent": "base",
        "row": 5,
        "rowY": 5.25,
        "uStart": 17.5,
        "uWidth": 1
      }
    ]
  },
  "108": {
    "id": "108",
    "name": "108 键",
    "totalUnits": 22.7,
    "totalRows": 6.25,
    "keys": [
      {
        "code": "Escape",
        "label": "esc",
        "accent": "orange",
        "row": 0,
        "rowY": 0,
        "uStart": 0,
        "uWidth": 1
      },
      {
        "code": "F1",
        "label": "F1",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 2,
        "uWidth": 1
      },
      {
        "code": "F2",
        "label": "F2",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 3,
        "uWidth": 1
      },
      {
        "code": "F3",
        "label": "F3",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 4,
        "uWidth": 1
      },
      {
        "code": "F4",
        "label": "F4",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 5,
        "uWidth": 1
      },
      {
        "code": "F5",
        "label": "F5",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 6.5,
        "uWidth": 1
      },
      {
        "code": "F6",
        "label": "F6",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 7.5,
        "uWidth": 1
      },
      {
        "code": "F7",
        "label": "F7",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 8.5,
        "uWidth": 1
      },
      {
        "code": "F8",
        "label": "F8",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 9.5,
        "uWidth": 1
      },
      {
        "code": "F9",
        "label": "F9",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 11,
        "uWidth": 1
      },
      {
        "code": "F10",
        "label": "F10",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 12,
        "uWidth": 1
      },
      {
        "code": "F11",
        "label": "F11",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 13,
        "uWidth": 1
      },
      {
        "code": "F12",
        "label": "F12",
        "accent": "base",
        "row": 0,
        "rowY": 0,
        "uStart": 14,
        "uWidth": 1
      },
      {
        "code": "PrintScreen",
        "label": "prt",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 15.35,
        "uWidth": 1
      },
      {
        "code": "ScrollLock",
        "label": "scr",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 16.35,
        "uWidth": 1
      },
      {
        "code": "Pause",
        "label": "pau",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 17.35,
        "uWidth": 1
      },
      {
        "code": "AudioVolumeMute",
        "label": "mute",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 18.7,
        "uWidth": 1
      },
      {
        "code": "AudioVolumeDown",
        "label": "vol-",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 19.7,
        "uWidth": 1
      },
      {
        "code": "AudioVolumeUp",
        "label": "vol+",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 20.7,
        "uWidth": 1
      },
      {
        "code": "LaunchApplication2",
        "label": "calc",
        "accent": "mod",
        "row": 0,
        "rowY": 0,
        "uStart": 21.7,
        "uWidth": 1
      },
      {
        "code": "Backquote",
        "label": "`",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 0,
        "uWidth": 1
      },
      {
        "code": "Digit1",
        "label": "1",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 1,
        "uWidth": 1
      },
      {
        "code": "Digit2",
        "label": "2",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 2,
        "uWidth": 1
      },
      {
        "code": "Digit3",
        "label": "3",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 3,
        "uWidth": 1
      },
      {
        "code": "Digit4",
        "label": "4",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 4,
        "uWidth": 1
      },
      {
        "code": "Digit5",
        "label": "5",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 5,
        "uWidth": 1
      },
      {
        "code": "Digit6",
        "label": "6",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 6,
        "uWidth": 1
      },
      {
        "code": "Digit7",
        "label": "7",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 7,
        "uWidth": 1
      },
      {
        "code": "Digit8",
        "label": "8",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 8,
        "uWidth": 1
      },
      {
        "code": "Digit9",
        "label": "9",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 9,
        "uWidth": 1
      },
      {
        "code": "Digit0",
        "label": "0",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 10,
        "uWidth": 1
      },
      {
        "code": "Minus",
        "label": "-",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 11,
        "uWidth": 1
      },
      {
        "code": "Equal",
        "label": "=",
        "accent": "base",
        "row": 1,
        "rowY": 1.25,
        "uStart": 12,
        "uWidth": 1
      },
      {
        "code": "Backspace",
        "label": "⌫",
        "accent": "mod",
        "row": 1,
        "rowY": 1.25,
        "uStart": 13,
        "uWidth": 2
      },
      {
        "code": "Insert",
        "label": "ins",
        "accent": "mod",
        "row": 1,
        "rowY": 1.25,
        "uStart": 15.35,
        "uWidth": 1
      },
      {
        "code": "Home",
        "label": "home",
        "accent": "mod",
        "row": 1,
        "rowY": 1.25,
        "uStart": 16.35,
        "uWidth": 1
      },
      {
        "code": "PageUp",
        "label": "pg↑",
        "accent": "mod",
        "row": 1,
        "rowY": 1.25,
        "uStart": 17.35,
        "uWidth": 1
      },
      {
        "code": "NumLock",
        "label": "num",
        "accent": "mod",
        "row": 1,
        "rowY": 1.25,
        "uStart": 18.7,
        "uWidth": 1
      },
      {
        "code": "NumpadDivide",
        "label": "/",
        "accent": "mod",
        "row": 1,
        "rowY": 1.25,
        "uStart": 19.7,
        "uWidth": 1
      },
      {
        "code": "NumpadMultiply",
        "label": "*",
        "accent": "mod",
        "row": 1,
        "rowY": 1.25,
        "uStart": 20.7,
        "uWidth": 1
      },
      {
        "code": "NumpadSubtract",
        "label": "-",
        "accent": "mod",
        "row": 1,
        "rowY": 1.25,
        "uStart": 21.7,
        "uWidth": 1
      },
      {
        "code": "Tab",
        "label": "⇥",
        "accent": "mod",
        "row": 2,
        "rowY": 2.25,
        "uStart": 0,
        "uWidth": 1.5
      },
      {
        "code": "KeyQ",
        "label": "Q",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 1.5,
        "uWidth": 1
      },
      {
        "code": "KeyW",
        "label": "W",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 2.5,
        "uWidth": 1
      },
      {
        "code": "KeyE",
        "label": "E",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 3.5,
        "uWidth": 1
      },
      {
        "code": "KeyR",
        "label": "R",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 4.5,
        "uWidth": 1
      },
      {
        "code": "KeyT",
        "label": "T",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 5.5,
        "uWidth": 1
      },
      {
        "code": "KeyY",
        "label": "Y",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 6.5,
        "uWidth": 1
      },
      {
        "code": "KeyU",
        "label": "U",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 7.5,
        "uWidth": 1
      },
      {
        "code": "KeyI",
        "label": "I",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 8.5,
        "uWidth": 1
      },
      {
        "code": "KeyO",
        "label": "O",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 9.5,
        "uWidth": 1
      },
      {
        "code": "KeyP",
        "label": "P",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 10.5,
        "uWidth": 1
      },
      {
        "code": "BracketLeft",
        "label": "[",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 11.5,
        "uWidth": 1
      },
      {
        "code": "BracketRight",
        "label": "]",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 12.5,
        "uWidth": 1
      },
      {
        "code": "Backslash",
        "label": "\\",
        "accent": "mod",
        "row": 2,
        "rowY": 2.25,
        "uStart": 13.5,
        "uWidth": 1.5
      },
      {
        "code": "Delete",
        "label": "del",
        "accent": "mod",
        "row": 2,
        "rowY": 2.25,
        "uStart": 15.35,
        "uWidth": 1
      },
      {
        "code": "End",
        "label": "end",
        "accent": "mod",
        "row": 2,
        "rowY": 2.25,
        "uStart": 16.35,
        "uWidth": 1
      },
      {
        "code": "PageDown",
        "label": "pg↓",
        "accent": "mod",
        "row": 2,
        "rowY": 2.25,
        "uStart": 17.35,
        "uWidth": 1
      },
      {
        "code": "Numpad7",
        "label": "7",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 18.7,
        "uWidth": 1
      },
      {
        "code": "Numpad8",
        "label": "8",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 19.7,
        "uWidth": 1
      },
      {
        "code": "Numpad9",
        "label": "9",
        "accent": "base",
        "row": 2,
        "rowY": 2.25,
        "uStart": 20.7,
        "uWidth": 1
      },
      {
        "code": "NumpadAdd",
        "label": "+",
        "accent": "mod",
        "row": 2,
        "rowY": 2.25,
        "uStart": 21.7,
        "uWidth": 1,
        "rowSpan": 2
      },
      {
        "code": "CapsLock",
        "label": "⇪",
        "accent": "mod",
        "row": 3,
        "rowY": 3.25,
        "uStart": 0,
        "uWidth": 1.75
      },
      {
        "code": "KeyA",
        "label": "A",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 1.75,
        "uWidth": 1
      },
      {
        "code": "KeyS",
        "label": "S",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 2.75,
        "uWidth": 1
      },
      {
        "code": "KeyD",
        "label": "D",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 3.75,
        "uWidth": 1
      },
      {
        "code": "KeyF",
        "label": "F",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 4.75,
        "uWidth": 1
      },
      {
        "code": "KeyG",
        "label": "G",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 5.75,
        "uWidth": 1
      },
      {
        "code": "KeyH",
        "label": "H",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 6.75,
        "uWidth": 1
      },
      {
        "code": "KeyJ",
        "label": "J",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 7.75,
        "uWidth": 1
      },
      {
        "code": "KeyK",
        "label": "K",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 8.75,
        "uWidth": 1
      },
      {
        "code": "KeyL",
        "label": "L",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 9.75,
        "uWidth": 1
      },
      {
        "code": "Semicolon",
        "label": ";",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 10.75,
        "uWidth": 1
      },
      {
        "code": "Quote",
        "label": "'",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 11.75,
        "uWidth": 1
      },
      {
        "code": "Enter",
        "label": "⏎",
        "accent": "orange",
        "row": 3,
        "rowY": 3.25,
        "uStart": 12.75,
        "uWidth": 2.25
      },
      {
        "code": "Numpad4",
        "label": "4",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 18.7,
        "uWidth": 1
      },
      {
        "code": "Numpad5",
        "label": "5",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 19.7,
        "uWidth": 1
      },
      {
        "code": "Numpad6",
        "label": "6",
        "accent": "base",
        "row": 3,
        "rowY": 3.25,
        "uStart": 20.7,
        "uWidth": 1
      },
      {
        "code": "ShiftLeft",
        "label": "⇧",
        "accent": "mod",
        "row": 4,
        "rowY": 4.25,
        "uStart": 0,
        "uWidth": 2.25
      },
      {
        "code": "KeyZ",
        "label": "Z",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 2.25,
        "uWidth": 1
      },
      {
        "code": "KeyX",
        "label": "X",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 3.25,
        "uWidth": 1
      },
      {
        "code": "KeyC",
        "label": "C",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 4.25,
        "uWidth": 1
      },
      {
        "code": "KeyV",
        "label": "V",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 5.25,
        "uWidth": 1
      },
      {
        "code": "KeyB",
        "label": "B",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 6.25,
        "uWidth": 1
      },
      {
        "code": "KeyN",
        "label": "N",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 7.25,
        "uWidth": 1
      },
      {
        "code": "KeyM",
        "label": "M",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 8.25,
        "uWidth": 1
      },
      {
        "code": "Comma",
        "label": ",",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 9.25,
        "uWidth": 1
      },
      {
        "code": "Period",
        "label": ".",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 10.25,
        "uWidth": 1
      },
      {
        "code": "Slash",
        "label": "/",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 11.25,
        "uWidth": 1
      },
      {
        "code": "ShiftRight",
        "label": "⇧",
        "accent": "mod",
        "row": 4,
        "rowY": 4.25,
        "uStart": 12.25,
        "uWidth": 2.75
      },
      {
        "code": "ArrowUp",
        "label": "↑",
        "accent": "mod",
        "row": 4,
        "rowY": 4.25,
        "uStart": 16.35,
        "uWidth": 1
      },
      {
        "code": "Numpad1",
        "label": "1",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 18.7,
        "uWidth": 1
      },
      {
        "code": "Numpad2",
        "label": "2",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 19.7,
        "uWidth": 1
      },
      {
        "code": "Numpad3",
        "label": "3",
        "accent": "base",
        "row": 4,
        "rowY": 4.25,
        "uStart": 20.7,
        "uWidth": 1
      },
      {
        "code": "NumpadEnter",
        "label": "⏎",
        "accent": "orange",
        "row": 4,
        "rowY": 4.25,
        "uStart": 21.7,
        "uWidth": 1,
        "rowSpan": 2
      },
      {
        "code": "ControlLeft",
        "label": "⌃",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 0,
        "uWidth": 1.25
      },
      {
        "code": "MetaLeft",
        "label": "⌘",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 1.25,
        "uWidth": 1.25
      },
      {
        "code": "AltLeft",
        "label": "⌥",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 2.5,
        "uWidth": 1.25
      },
      {
        "code": "Space",
        "label": "space",
        "accent": "base",
        "row": 5,
        "rowY": 5.25,
        "uStart": 3.75,
        "uWidth": 6.25
      },
      {
        "code": "AltRight",
        "label": "⌥",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 10,
        "uWidth": 1.25
      },
      {
        "code": "MetaRight",
        "label": "⌘",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 11.25,
        "uWidth": 1.25
      },
      {
        "code": "ContextMenu",
        "label": "▤",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 12.5,
        "uWidth": 1.25
      },
      {
        "code": "ControlRight",
        "label": "⌃",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 13.75,
        "uWidth": 1.25
      },
      {
        "code": "ArrowLeft",
        "label": "←",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 15.35,
        "uWidth": 1
      },
      {
        "code": "ArrowDown",
        "label": "↓",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 16.35,
        "uWidth": 1
      },
      {
        "code": "ArrowRight",
        "label": "→",
        "accent": "mod",
        "row": 5,
        "rowY": 5.25,
        "uStart": 17.35,
        "uWidth": 1
      },
      {
        "code": "Numpad0",
        "label": "0",
        "accent": "base",
        "row": 5,
        "rowY": 5.25,
        "uStart": 18.7,
        "uWidth": 2
      },
      {
        "code": "NumpadDecimal",
        "label": ".",
        "accent": "base",
        "row": 5,
        "rowY": 5.25,
        "uStart": 20.7,
        "uWidth": 1
      }
    ]
  }
};

