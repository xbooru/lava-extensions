/* Lava Iconize 2.0 — «Иконайз»: линейные иконки Lucide для заметок и папок.
 * Иконки: Lucide (ISC License, Copyright (c) Lucide Icons and Contributors), пути взяты из lucide-react.
 * Только публичный API Lava. Без сети, без изменения заметок, без DOM ядра.
 */
(function () {
  'use strict';

  var ICONS_KEY = 'iconize-icons';
  var COLORS_KEY = 'iconize-colors';

  var ICON_NODES = {"file-text":[["path",{"d":"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{"d":"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{"d":"M10 9H8"}],["path",{"d":"M16 13H8"}],["path",{"d":"M16 17H8"}]],"folder":[["path",{"d":"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]],"folder-open":[["path",{"d":"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"}]],"notebook-pen":[["path",{"d":"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"}],["path",{"d":"M2 6h4"}],["path",{"d":"M2 10h4"}],["path",{"d":"M2 14h4"}],["path",{"d":"M2 18h4"}],["path",{"d":"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}]],"sticky-note":[["path",{"d":"M21 9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z"}],["path",{"d":"M15 3v5a1 1 0 0 0 1 1h5"}]],"paperclip":[["path",{"d":"m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"}]],"lightbulb":[["path",{"d":"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"}],["path",{"d":"M9 18h6"}],["path",{"d":"M10 22h4"}]],"sparkles":[["path",{"d":"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"}],["path",{"d":"M20 2v4"}],["path",{"d":"M22 4h-4"}],["circle",{"cx":"4","cy":"20","r":"2"}]],"target":[["circle",{"cx":"12","cy":"12","r":"10"}],["circle",{"cx":"12","cy":"12","r":"6"}],["circle",{"cx":"12","cy":"12","r":"2"}]],"trophy":[["path",{"d":"M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2"}],["path",{"d":"M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2"}],["path",{"d":"M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3"}],["path",{"d":"M4 22h16"}],["path",{"d":"M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"}],["path",{"d":"M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3"}]],"rocket":[["path",{"d":"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"}],["path",{"d":"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09"}],["path",{"d":"M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z"}],["path",{"d":"M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05"}]],"flag":[["path",{"d":"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"}]],"briefcase":[["path",{"d":"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"}],["rect",{"width":"20","height":"14","x":"2","y":"6","rx":"2"}]],"calendar-days":[["path",{"d":"M8 2v3"}],["path",{"d":"M16 2v3"}],["rect",{"x":"3","y":"3","width":"18","height":"18","rx":"2"}],["path",{"d":"M3 9h18"}],["path",{"d":"M8 13h.01"}],["path",{"d":"M12 13h.01"}],["path",{"d":"M16 13h.01"}],["path",{"d":"M8 17h.01"}],["path",{"d":"M12 17h.01"}],["path",{"d":"M16 17h.01"}]],"calendar-clock":[["path",{"d":"M16 2v3"}],["path",{"d":"M17 15.5v1.7l1 .625"}],["path",{"d":"M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935"}],["path",{"d":"M3 9h9.873"}],["path",{"d":"M8 2v3"}],["circle",{"cx":"17","cy":"17","r":"5"}]],"list-checks":[["path",{"d":"M13 5h8"}],["path",{"d":"M13 12h8"}],["path",{"d":"M13 19h8"}],["path",{"d":"m3 17 2 2 4-4"}],["path",{"d":"m3 7 2 2 4-4"}]],"chart-column":[["path",{"d":"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{"d":"M18 17V9"}],["path",{"d":"M13 17V5"}],["path",{"d":"M8 17v-3"}]],"wallet":[["path",{"d":"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"}],["path",{"d":"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"}]],"house":[["path",{"d":"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{"d":"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]],"coffee":[["path",{"d":"M10 2v2"}],["path",{"d":"M14 2v2"}],["path",{"d":"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"}],["path",{"d":"M6 2v2"}]],"cooking-pot":[["path",{"d":"M2 12h20"}],["path",{"d":"M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"}],["path",{"d":"m4 8 16-4"}],["path",{"d":"m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8"}]],"heart":[["path",{"d":"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"}]],"shopping-cart":[["path",{"d":"m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18"}],["path",{"d":"M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25"}],["circle",{"cx":"18","cy":"20","r":"2"}],["circle",{"cx":"8","cy":"20","r":"2"}]],"dumbbell":[["path",{"d":"M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z"}],["path",{"d":"m2.5 21.5 1.4-1.4"}],["path",{"d":"m20.1 3.9 1.4-1.4"}],["path",{"d":"M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z"}],["path",{"d":"m9.6 14.4 4.8-4.8"}]],"book-open":[["path",{"d":"M12 5v16"}],["path",{"d":"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"}]],"graduation-cap":[["path",{"d":"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"}],["path",{"d":"M22 10v6"}],["path",{"d":"M6 12.5V16a6 3 0 0 0 12 0v-3.5"}]],"pencil":[["path",{"d":"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}],["path",{"d":"m15 5 4 4"}]],"library":[["path",{"d":"m16 6 4 14"}],["path",{"d":"M12 6v14"}],["path",{"d":"M8 8v12"}],["path",{"d":"M4 4v16"}]],"globe":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"}],["path",{"d":"M2 12h20"}]],"microscope":[["path",{"d":"M6 18h8"}],["path",{"d":"M3 22h18"}],["path",{"d":"M14 22a7 7 0 1 0 0-14h-1"}],["path",{"d":"M9 14h2"}],["path",{"d":"M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z"}],["path",{"d":"M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3"}]],"palette":[["path",{"d":"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"}],["circle",{"cx":"13.5","cy":"6.5","r":".5","fill":"currentColor"}],["circle",{"cx":"17.5","cy":"10.5","r":".5","fill":"currentColor"}],["circle",{"cx":"6.5","cy":"12.5","r":".5","fill":"currentColor"}],["circle",{"cx":"8.5","cy":"7.5","r":".5","fill":"currentColor"}]],"camera":[["path",{"d":"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"}],["circle",{"cx":"12","cy":"13","r":"3"}]],"music":[["path",{"d":"M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19"}],["circle",{"cx":"18","cy":"16","r":"3"}],["circle",{"cx":"6","cy":"19","r":"3"}]],"clapperboard":[["path",{"d":"m12.296 3.464 3.02 3.956"}],["path",{"d":"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z"}],["path",{"d":"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}],["path",{"d":"m6.18 5.276 3.1 3.899"}]],"film":[["rect",{"width":"18","height":"18","x":"3","y":"3","rx":"2"}],["path",{"d":"M7 3v18"}],["path",{"d":"M3 7.5h4"}],["path",{"d":"M3 12h18"}],["path",{"d":"M3 16.5h4"}],["path",{"d":"M17 3v18"}],["path",{"d":"M17 7.5h4"}],["path",{"d":"M17 16.5h4"}]],"mic":[["path",{"d":"M12 19v3"}],["path",{"d":"M19 10v2a7 7 0 0 1-14 0v-2"}],["rect",{"x":"9","y":"2","width":"6","height":"13","rx":"3"}]],"leaf":[["path",{"d":"M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20"}],["path",{"d":"M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13"}]],"sun":[["circle",{"cx":"12","cy":"12","r":"4"}],["path",{"d":"M12 2v2"}],["path",{"d":"M12 20v2"}],["path",{"d":"m4.93 4.93 1.41 1.41"}],["path",{"d":"m17.66 17.66 1.41 1.41"}],["path",{"d":"M2 12h2"}],["path",{"d":"M20 12h2"}],["path",{"d":"m6.34 17.66-1.41 1.41"}],["path",{"d":"m19.07 4.93-1.41 1.41"}]],"moon":[["path",{"d":"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"}]],"cloud":[["path",{"d":"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9"}]],"snowflake":[["path",{"d":"m10 20-1.25-2.5L6 18"}],["path",{"d":"M10 4 8.75 6.5 6 6"}],["path",{"d":"m14 20 1.25-2.5L18 18"}],["path",{"d":"m14 4 1.25 2.5L18 6"}],["path",{"d":"m17 21-3-6h-4"}],["path",{"d":"m17 3-3 6 1.5 3"}],["path",{"d":"M2 12h6.5L10 9"}],["path",{"d":"m20 10-1.5 2 1.5 2"}],["path",{"d":"M22 12h-6.5L14 15"}],["path",{"d":"m4 10 1.5 2L4 14"}],["path",{"d":"m7 21 3-6-1.5-3"}],["path",{"d":"m7 3 3 6h4"}]],"flower-2":[["path",{"d":"M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1"}],["circle",{"cx":"12","cy":"8","r":"2"}],["path",{"d":"M12 10v12"}],["path",{"d":"M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5"}],["path",{"d":"M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5"}]],"repeat-2":[["path",{"d":"m2 9 3-3 3 3"}],["path",{"d":"M13 18H7a2 2 0 0 1-2-2V6"}],["path",{"d":"m22 15-3 3-3-3"}],["path",{"d":"M11 6h6a2 2 0 0 1 2 2v10"}]],"network":[["rect",{"x":"16","y":"16","width":"6","height":"6","rx":"1"}],["rect",{"x":"2","y":"16","width":"6","height":"6","rx":"1"}],["rect",{"x":"9","y":"2","width":"6","height":"6","rx":"1"}],["path",{"d":"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"}],["path",{"d":"M12 12V8"}]],"users":[["path",{"d":"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["path",{"d":"M16 3.128a4 4 0 0 1 0 7.744"}],["path",{"d":"M22 21v-2a4 4 0 0 0-3-3.87"}],["circle",{"cx":"9","cy":"7","r":"4"}]],"gift":[["path",{"d":"M12 7v14"}],["path",{"d":"M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"}],["path",{"d":"M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5"}],["rect",{"x":"3","y":"7","width":"18","height":"4","rx":"1"}]],"key":[["path",{"d":"m2 21 9.6-9.6"}],["path",{"d":"m7.5 15.5 2.3 2.3a1 1 0 0 1 0 1.4l-2.1 2.1a1 1 0 0 1-1.4 0L4 19"}],["circle",{"cx":"15.5","cy":"7.5","r":"5.5"}]],"puzzle":[["path",{"d":"M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z"}]],"search":[["path",{"d":"m21 21-4.34-4.34"}],["circle",{"cx":"11","cy":"11","r":"8"}]],"x":[["path",{"d":"M18 6 6 18"}],["path",{"d":"m6 6 12 12"}]],"rotate-ccw":[["path",{"d":"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{"d":"M3 3v5h5"}]],"chevron-right":[["path",{"d":"m9 18 6-6-6-6"}]]};

  var COLORS = [
    { id: 'blue', label: 'Синий', hex: '#4f7fb8' },
    { id: 'green', label: 'Зелёный', hex: '#4f8a68' },
    { id: 'amber', label: 'Янтарный', hex: '#a97a3f' },
    { id: 'rose', label: 'Розовый', hex: '#b06578' },
    { id: 'violet', label: 'Лавандовый', hex: '#7a6cbf' },
    { id: 'teal', label: 'Бирюзовый', hex: '#3f8a8f' }
  ];

  var GROUPS = [
    { name: 'Заметки', icons: ['file-text', 'folder', 'folder-open', 'notebook-pen', 'sticky-note', 'paperclip'] },
    { name: 'Идеи и цели', icons: ['lightbulb', 'sparkles', 'target', 'trophy', 'rocket', 'flag'] },
    { name: 'Работа и дела', icons: ['briefcase', 'calendar-days', 'calendar-clock', 'list-checks', 'chart-column', 'wallet'] },
    { name: 'Дом и жизнь', icons: ['house', 'coffee', 'cooking-pot', 'heart', 'shopping-cart', 'dumbbell'] },
    { name: 'Книги и учёба', icons: ['book-open', 'graduation-cap', 'pencil', 'library', 'globe', 'microscope'] },
    { name: 'Творчество и медиа', icons: ['palette', 'camera', 'music', 'clapperboard', 'film', 'mic'] },
    { name: 'Природа', icons: ['leaf', 'sun', 'moon', 'cloud', 'snowflake', 'flower-2'] },
    { name: 'Разное', icons: ['repeat-2', 'network', 'users', 'gift', 'key', 'puzzle'] }
  ];

  var VALID_ICON = Object.create(null);
  GROUPS.forEach(function (group) {
    group.icons.forEach(function (name) { VALID_ICON[name] = true; });
  });
  // Служебные иконки интерфейса (не входят в сетку выбора, но должны рисоваться как Lucide).
  ['search', 'x', 'rotate-ccw', 'chevron-right'].forEach(function (name) { VALID_ICON[name] = true; });

  var SVG_CACHE = Object.create(null);
  var DATA_URI_CACHE = Object.create(null);
  var maps = { icons: Object.create(null), colors: Object.create(null) };
  var unregisterDecoration = null;

  var TITLE_RULES = [
    [/добро пожаловать|welcome/, 'sparkles'],
    [/идеи|идея|idea/, 'lightbulb'],
    [/атомные привычки|привычк|habit/, 'repeat-2'],
    [/график смен|смен/, 'calendar-clock'],
    [/рецепт|cooking/, 'cooking-pot'],
    [/видео|video|клип/, 'clapperboard'],
    [/граф|graph/, 'network'],
    [/читал|прочит|книг|book/, 'book-open'],
    [/attachments?|вложен/, 'paperclip'],
    [/планы|план|plan/, 'calendar-days'],
    [/название/, 'file-text'],
    [/финанс|бюджет|деньги|кошел/, 'wallet'],
    [/здоров|спорт|трениров|фитнес/, 'dumbbell'],
    [/учеб|курс|study/, 'graduation-cap'],
    [/путеш|travel/, 'globe'],
    [/музык|music|песн/, 'music'],
    [/работ|проект|work/, 'briefcase'],
    [/кофе|coffee/, 'coffee'],
    [/дом|home/, 'house']
  ];

  var CSS = [
    '.lava-iconize{position:relative;width:100%;height:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:transparent;color:var(--color-text,#d1d1d1);font-family:var(--font-sans,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);font-size:14px;line-height:1.3;-webkit-tap-highlight-color:transparent;}',
    '.lava-iconize [hidden]{display:none !important;}',
    '.lava-iconize button{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent;box-sizing:border-box;}',
    '.lava-iconize .iz-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding:10px 14px calc(104px + env(safe-area-inset-bottom,0px));box-sizing:border-box;-webkit-overflow-scrolling:touch;}',
    '.lava-iconize.is-home{box-sizing:border-box;padding-top:142px;padding-bottom:calc(140px + env(safe-area-inset-bottom,0px));}',
    '.lava-iconize.is-home .iz-scroll{padding-bottom:24px;}',
    '.lava-iconize .iz-stats{margin:2px 2px 10px;color:var(--color-text-muted,#a3a3a3);font-size:12px;line-height:1.3;}',
    '.lava-iconize .iz-search{display:flex;align-items:center;gap:8px;min-height:44px;margin:0 0 14px;padding:0 12px;border:1px solid var(--color-border,#3a3a3a);border-radius:12px;background:var(--color-surface-subtle,var(--color-surface,#2a2a2a));color:var(--color-text-muted,#a3a3a3);box-sizing:border-box;}',
    '.lava-iconize .iz-search:focus-within{border-color:var(--color-accent,#7992a0);}',
    '.lava-iconize .iz-search__ico{flex:0 0 auto;display:block;}',
    '.lava-iconize .iz-search input{flex:1 1 auto;min-width:0;padding:10px 0;border:0;outline:0;background:transparent;color:var(--color-text,#d1d1d1);font:inherit;font-size:15px;line-height:1.3;}',
    '.lava-iconize .iz-search input::placeholder{color:var(--color-text-muted,#a3a3a3);opacity:.8;}',
    '.lava-iconize .iz-section{margin:0 0 16px;}',
    '.lava-iconize .iz-head{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:26px;margin:0 2px 2px;}',
    '.lava-iconize .iz-head h2{margin:0;color:var(--color-text-muted,#a3a3a3);font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;line-height:1.3;}',
    '.lava-iconize .iz-clear{min-height:32px;padding:6px 2px;border:0;background:transparent;color:var(--color-accent,#7992a0);font-size:12px;font-weight:600;line-height:1.2;cursor:pointer;}',
    '.lava-iconize .iz-rows{display:flex;flex-direction:column;}',
    '.lava-iconize .iz-row{display:flex;align-items:center;gap:10px;min-width:0;min-height:48px;padding:2px 0;box-sizing:border-box;}',
    '.lava-iconize .iz-row + .iz-row{border-top:1px solid color-mix(in srgb,var(--color-text) 8%,transparent);}',
    '.lava-iconize .iz-tile{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:40px;height:40px;padding:0;border:1px solid var(--color-border,#3a3a3a);border-radius:11px;background:var(--color-surface-raised,#373737);color:var(--color-text,#d1d1d1);cursor:pointer;touch-action:manipulation;}',
    '.lava-iconize .iz-tile[data-tinted="1"]{border-color:color-mix(in srgb,var(--iz-color) 34%,var(--color-border,#3a3a3a));background:color-mix(in srgb,var(--iz-color) 16%,var(--color-surface-raised,#373737));}',
    '.lava-iconize .iz-tile:active{transform:scale(.96);}',
    '.lava-iconize .iz-tile .iz-svg{display:block;flex:0 0 auto;color:var(--color-text,#d1d1d1);}',
    '.lava-iconize .iz-main{flex:1 1 auto;min-width:0;min-height:44px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:1px;padding:6px 2px;border:0;border-radius:6px;background:transparent;text-align:left;cursor:pointer;}',
    '.lava-iconize .iz-name{width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--color-text,#d1d1d1);font-size:14px;font-weight:600;line-height:1.3;}',
    '.lava-iconize .iz-main.is-active .iz-name{color:var(--color-accent,#7992a0);}',
    '.lava-iconize .iz-meta{width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--color-text-muted,#a3a3a3);font-size:11px;line-height:1.3;}',
    '.lava-iconize .iz-arrow{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:18px;height:18px;color:var(--color-text-muted,#a3a3a3);opacity:.55;}',
    '.lava-iconize .iz-msg{margin:4px 2px 12px;color:var(--color-text-muted,#a3a3a3);font-size:13px;line-height:1.45;}',
    '.lava-iconize .iz-layer{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;box-sizing:border-box;padding:10px 14px calc(42px + env(safe-area-inset-bottom,0px));-webkit-overflow-scrolling:touch;}',
    '.lava-iconize.is-home .iz-layer{padding-bottom:24px;}',
    '.lava-iconize .iz-sheet{width:100%;box-sizing:border-box;color:var(--color-text,#d1d1d1);}',
    '.lava-iconize .iz-sheet__head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:10px;}',
    '.lava-iconize .iz-sheet__info{min-width:0;flex:1 1 auto;}',
    '.lava-iconize .iz-sheet__eyebrow{margin-bottom:2px;color:var(--color-text-muted,#a3a3a3);font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;line-height:1.3;}',
    '.lava-iconize .iz-sheet__title{margin:0;font-size:17px;font-weight:650;line-height:1.25;overflow-wrap:anywhere;}',
    '.lava-iconize .iz-sheet__sub{margin:2px 0 0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--color-text-muted,#a3a3a3);font-size:11px;line-height:1.3;}',
    '.lava-iconize .iz-iconbtn{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:36px;height:36px;padding:0;border:1px solid var(--color-border,#3a3a3a);border-radius:50%;background:transparent;color:var(--color-text,#d1d1d1);cursor:pointer;}',
    '.lava-iconize .iz-block{margin-bottom:12px;}',
    '.lava-iconize .iz-label{display:block;margin-bottom:6px;color:var(--color-text-muted,#a3a3a3);font-size:11px;font-weight:600;line-height:1.3;}',
    '.lava-iconize .iz-colors{display:flex;flex-wrap:wrap;align-items:center;gap:8px;}',
    '.lava-iconize .iz-swatch{width:32px;height:32px;padding:0;border:2px solid transparent;border-radius:50%;background:var(--iz-swatch,#888);cursor:pointer;}',
    '.lava-iconize .iz-swatch.is-current{box-shadow:0 0 0 2px var(--color-surface-raised,#373737),0 0 0 4px var(--color-text,#d1d1d1);}',
    '.lava-iconize .iz-nocolor{min-height:36px;padding:6px 10px;border:1px solid var(--color-border,#3a3a3a);border-radius:10px;background:transparent;color:var(--color-text-muted,#a3a3a3);font-size:12px;cursor:pointer;}',
    '.lava-iconize .iz-nocolor.is-current{border-color:var(--color-text,#d1d1d1);color:var(--color-text,#d1d1d1);}',
    '.lava-iconize .iz-picker-group{margin-bottom:10px;}',
    '.lava-iconize .iz-picker-label{margin:0 0 5px;color:var(--color-text-muted,#a3a3a3);font-size:10.5px;font-weight:600;line-height:1.3;}',
    '.lava-iconize .iz-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:6px;}',
    '.lava-iconize .iz-option{display:inline-flex;align-items:center;justify-content:center;height:44px;padding:0;border:1px solid transparent;border-radius:11px;background:var(--color-surface-subtle,var(--color-surface,#2a2a2a));color:var(--color-text,#d1d1d1);cursor:pointer;}',
    '.lava-iconize .iz-option.is-current{border-color:var(--color-accent,#7992a0);background:color-mix(in srgb,var(--color-accent,#7992a0) 16%,var(--color-surface-raised,#373737));}',
    '.lava-iconize .iz-sheet__foot{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:12px;padding-top:10px;border-top:1px solid color-mix(in srgb,var(--color-text) 10%,transparent);}',
    '.lava-iconize .iz-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:42px;padding:8px 14px;border:1px solid var(--color-border,#3a3a3a);border-radius:11px;background:transparent;color:var(--color-text,#d1d1d1);font-size:13px;font-weight:600;line-height:1.2;cursor:pointer;}',
    '.lava-iconize .iz-btn--reset{margin-right:auto;color:var(--color-text-muted,#a3a3a3);}',
    '.lava-iconize .iz-btn--done{border-color:var(--color-accent,#7992a0);background:color-mix(in srgb,var(--color-accent,#7992a0) 14%,transparent);}',
    '.lava-iconize .iz-btn:focus-visible,.lava-iconize .iz-option:focus-visible,.lava-iconize .iz-swatch:focus-visible,.lava-iconize .iz-nocolor:focus-visible,.lava-iconize .iz-iconbtn:focus-visible,.lava-iconize .iz-clear:focus-visible,.lava-iconize .iz-tile:focus-visible,.lava-iconize .iz-main:focus-visible{outline:2px solid var(--color-accent,#7992a0);outline-offset:2px;}'
  ].join('\n');

  function hasOwn(obj, key) { return Object.prototype.hasOwnProperty.call(obj, key); }

  function plural(n, one, few, many) {
    var m10 = Math.abs(n) % 10, m100 = Math.abs(n) % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  function colorById(id) {
    for (var i = 0; i < COLORS.length; i++) if (COLORS[i].id === id) return COLORS[i];
    return null;
  }

  function isFolderKind(kind, path) {
    var k = typeof kind === 'string' ? kind.toLowerCase() : '';
    if (k === 'folder' || k === 'dir' || k === 'directory') return true;
    if (k === 'note' || k === 'file') return false;
    return !/\.md$/i.test(String(path || ''));
  }

  function iconExists(name) { return typeof name === 'string' && VALID_ICON[name] === true; }

  function attrsMarkup(attrs) {
    var out = '';
    if (!attrs) return out;
    for (var k in attrs) {
      if (!hasOwn(attrs, k) || k === 'key') continue;
      var v = attrs[k];
      if (v === null || v === undefined) continue;
      out += ' ' + k + '="' + String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '"';
    }
    return out;
  }

  function nodesMarkup(name) {
    var key = iconExists(name) ? name : 'file-text';
    if (SVG_CACHE[key]) return SVG_CACHE[key];
    var nodes = ICON_NODES[key] || [];
    var out = '';
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      out += '<' + node[0] + attrsMarkup(node[1]) + '/>';
    }
    SVG_CACHE[key] = out;
    return out;
  }

  function svgMarkup(name, size, className) {
    var cls = className || 'iz-svg';
    return '<svg class="' + cls + '" viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + nodesMarkup(name) + '</svg>';
  }

  function iconDataUri(name) {
    var key = iconExists(name) ? name : 'file-text';
    if (DATA_URI_CACHE[key]) return DATA_URI_CACHE[key];
    if (!iconExists(name)) name = 'file-text';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + nodesMarkup(name) + '</svg>';
    DATA_URI_CACHE[key] = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    return DATA_URI_CACHE[key];
  }

  function normalizeText(value) { return String(value || '').toLowerCase().replace(/ё/g, 'е'); }

  function semanticIcon(path, kind, titleOverride) {
    var folder = isFolderKind(kind, path);
    var title = titleOverride;
    if (!title) {
      title = String(path || '').split('/').pop() || '';
      if (!folder) title = title.replace(/\.md$/i, '');
    }
    var text = normalizeText(title);
    for (var i = 0; i < TITLE_RULES.length; i++) {
      if (TITLE_RULES[i][0].test(text) && iconExists(TITLE_RULES[i][1])) return TITLE_RULES[i][1];
    }
    return folder ? 'folder' : 'file-text';
  }

  function effectiveIcon(path, kind, titleOverride) {
    if (hasOwn(maps.icons, path)) {
      var saved = maps.icons[path];
      if (iconExists(saved)) return saved;
      // Старое emoji-значение или мусор: не показываем его, только линейный fallback.
      return isFolderKind(kind, path) ? 'folder' : 'file-text';
    }
    return semanticIcon(path, kind, titleOverride);
  }

  function effectiveColorHex(path) {
    var color = colorById(maps.colors[path]);
    return color ? color.hex : null;
  }

  function savedColorId(path) {
    var color = colorById(maps.colors[path]);
    return color ? color.id : null;
  }

  function titleForDecoration(app, path, kind) {
    var folder = isFolderKind(kind, path);
    var base = String(path || '').split('/').pop() || '';
    if (folder) return base;
    var cache = null;
    try { cache = app && app.metadataCache && typeof app.metadataCache.getFileCache === 'function' ? app.metadataCache.getFileCache(path) : null; } catch (e) { cache = null; }
    var fm = cache && cache.frontmatter && typeof cache.frontmatter === 'object' ? cache.frontmatter : {};
    if (typeof fm.title === 'string' && fm.title.trim()) return fm.title.trim();
    if (typeof fm.title === 'number') return String(fm.title);
    return base.replace(/\.md$/i, '');
  }

  /** Провайдер декораций для ядра 1.1+: путь -> монохромный SVG (data URI для CSS-mask) и цвет. */
  function provideDecoration(path, kind, app) {
    try {
      if (typeof path !== 'string' || !path) return null;
      var title = titleForDecoration(app, path, kind);
      var name = effectiveIcon(path, kind, title);
      var uri = iconDataUri(name);
      if (!uri) return null;
      var color = effectiveColorHex(path);
      if (color) return { icon: uri, color: color };
      return { icon: uri };
    } catch (e) {
      return null;
    }
  }

  function sanitizeMap(value) {
    var out = Object.create(null);
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      for (var k in value) {
        if (hasOwn(value, k) && typeof value[k] === 'string') out[k] = value[k];
      }
    }
    return out;
  }

  function toPlain(map) {
    var out = {};
    for (var k in map) if (hasOwn(map, k)) out[k] = map[k];
    return out;
  }

  function loadMaps(app) {
    var icons = null, colors = null;
    try { icons = app && app.storage && typeof app.storage.get === 'function' ? app.storage.get(ICONS_KEY) : null; } catch (e) { icons = null; }
    try { colors = app && app.storage && typeof app.storage.get === 'function' ? app.storage.get(COLORS_KEY) : null; } catch (e) { colors = null; }
    maps.icons = sanitizeMap(icons);
    maps.colors = sanitizeMap(colors);
  }

  function saveMap(app, key, map) {
    try {
      if (app && app.storage && typeof app.storage.set === 'function') app.storage.set(key, toPlain(map));
    } catch (e) {}
  }

  function mount(container, app) {
    var doc = container.ownerDocument;
    var root = doc.createElement('div');
    root.className = 'lava-iconize';
    try {
      if (container.closest && container.closest('.lava-home-frame')) root.classList.add('is-home');
    } catch (e) {}
    root.innerHTML = '<style>' + CSS + '</style>'
      + '<div class="iz-scroll">'
      + '<p class="iz-stats" data-stats></p>'
      + '<label class="iz-search">' + svgMarkup('search', 18, 'iz-svg iz-search__ico')
      + '<input data-search type="search" placeholder="Поиск по заметкам и папкам" aria-label="Поиск по заметкам и папкам" autocomplete="off"></label>'
      + '<div data-lists></div>'
      + '</div>'
      + '<div class="iz-layer" data-layer hidden></div>';
    container.appendChild(root);

    loadMaps(app);

    var statsEl = root.querySelector('[data-stats]');
    var scrollEl = root.querySelector('.iz-scroll');
    var listsEl = root.querySelector('[data-lists]');
    var searchEl = root.querySelector('[data-search]');
    var layerEl = root.querySelector('[data-layer]');
    var state = { notes: [], folders: [], query: '', filterFolder: null, loading: true, error: '', sheet: null };

    function statsText() {
      return state.notes.length + ' ' + plural(state.notes.length, 'заметка', 'заметки', 'заметок')
        + ' · ' + state.folders.length + ' ' + plural(state.folders.length, 'папка', 'папки', 'папок');
    }

    function addMessage(text) {
      var p = doc.createElement('p');
      p.className = 'iz-msg';
      p.textContent = text;
      listsEl.appendChild(p);
    }

    function openNote(path) {
      try {
        var result = app.vault.open(path);
        if (result && typeof result.catch === 'function') result.catch(function () {});
      } catch (e) {}
    }

    function closeSheet() {
      state.sheet = null;
      layerEl.hidden = true;
      scrollEl.hidden = false;
      while (layerEl.firstChild) layerEl.removeChild(layerEl.firstChild);
    }

    function syncSheet() {
      if (!state.sheet) return;
      var path = state.sheet.path;
      var currentIcon = effectiveIcon(path, state.sheet.kind, state.sheet.title);
      var currentColor = savedColorId(path);
      var options = layerEl.querySelectorAll('.iz-option');
      for (var i = 0; i < options.length; i++) {
        var isCurrent = options[i].getAttribute('data-icon') === currentIcon;
        options[i].classList.toggle('is-current', isCurrent);
        options[i].setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
      }
      var swatches = layerEl.querySelectorAll('.iz-swatch');
      for (var j = 0; j < swatches.length; j++) {
        var isColor = swatches[j].getAttribute('data-color') === currentColor;
        swatches[j].classList.toggle('is-current', isColor);
        swatches[j].setAttribute('aria-pressed', isColor ? 'true' : 'false');
      }
      var noColor = layerEl.querySelector('.iz-nocolor');
      if (noColor) {
        noColor.classList.toggle('is-current', !currentColor);
        noColor.setAttribute('aria-pressed', !currentColor ? 'true' : 'false');
      }
    }

    function chooseIcon(name) {
      if (!state.sheet || !iconExists(name)) return;
      maps.icons[state.sheet.path] = name;
      saveMap(app, ICONS_KEY, maps.icons);
      renderLists();
      syncSheet();
    }

    function chooseColor(id) {
      if (!state.sheet) return;
      if (id && colorById(id)) maps.colors[state.sheet.path] = id;
      else delete maps.colors[state.sheet.path];
      saveMap(app, COLORS_KEY, maps.colors);
      renderLists();
      syncSheet();
    }

    function resetCurrent() {
      if (!state.sheet) return;
      var path = state.sheet.path;
      delete maps.icons[path];
      delete maps.colors[path];
      saveMap(app, ICONS_KEY, maps.icons);
      saveMap(app, COLORS_KEY, maps.colors);
      closeSheet();
      renderLists();
    }

    function renderSheet() {
      while (layerEl.firstChild) layerEl.removeChild(layerEl.firstChild);
      var sheetState = state.sheet;
      if (!sheetState) return;
      var sheet = doc.createElement('div');
      sheet.className = 'iz-sheet';
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      sheet.setAttribute('aria-label', 'Иконка и цвет: ' + sheetState.title);

      var head = doc.createElement('div');
      head.className = 'iz-sheet__head';
      var info = doc.createElement('div');
      info.className = 'iz-sheet__info';
      var eyebrow = doc.createElement('div');
      eyebrow.className = 'iz-sheet__eyebrow';
      eyebrow.textContent = 'Иконка и цвет';
      var title = doc.createElement('h3');
      title.className = 'iz-sheet__title';
      title.textContent = sheetState.title;
      var sub = doc.createElement('p');
      sub.className = 'iz-sheet__sub';
      sub.textContent = sheetState.path;
      info.appendChild(eyebrow);
      info.appendChild(title);
      info.appendChild(sub);
      var closeBtn = doc.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'iz-iconbtn';
      closeBtn.setAttribute('aria-label', 'Закрыть');
      closeBtn.innerHTML = svgMarkup('x', 20, 'iz-svg');
      closeBtn.addEventListener('click', closeSheet);
      head.appendChild(info);
      head.appendChild(closeBtn);
      sheet.appendChild(head);

      var colorsBlock = doc.createElement('div');
      colorsBlock.className = 'iz-block';
      var colorsLabel = doc.createElement('div');
      colorsLabel.className = 'iz-label';
      colorsLabel.textContent = 'Цвет плитки';
      colorsBlock.appendChild(colorsLabel);
      var colorsRow = doc.createElement('div');
      colorsRow.className = 'iz-colors';
      COLORS.forEach(function (color) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'iz-swatch';
        btn.setAttribute('data-color', color.id);
        btn.setAttribute('aria-label', color.label);
        btn.title = color.label;
        btn.style.setProperty('--iz-swatch', color.hex);
        btn.addEventListener('click', function () { chooseColor(color.id); });
        colorsRow.appendChild(btn);
      });
      var noColor = doc.createElement('button');
      noColor.type = 'button';
      noColor.className = 'iz-nocolor';
      noColor.textContent = 'Без цвета';
      noColor.addEventListener('click', function () { chooseColor(null); });
      colorsRow.appendChild(noColor);
      colorsBlock.appendChild(colorsRow);
      sheet.appendChild(colorsBlock);

      GROUPS.forEach(function (group) {
        var groupEl = doc.createElement('div');
        groupEl.className = 'iz-picker-group';
        var label = doc.createElement('div');
        label.className = 'iz-picker-label';
        label.textContent = group.name;
        groupEl.appendChild(label);
        var grid = doc.createElement('div');
        grid.className = 'iz-grid';
        group.icons.forEach(function (iconName) {
          var option = doc.createElement('button');
          option.type = 'button';
          option.className = 'iz-option';
          option.setAttribute('data-icon', iconName);
          option.setAttribute('aria-label', iconName);
          option.title = iconName;
          option.innerHTML = svgMarkup(iconName, 22, 'iz-svg');
          option.addEventListener('click', function () { chooseIcon(iconName); });
          grid.appendChild(option);
        });
        groupEl.appendChild(grid);
        sheet.appendChild(groupEl);
      });

      var foot = doc.createElement('div');
      foot.className = 'iz-sheet__foot';
      var resetBtn = doc.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'iz-btn iz-btn--reset';
      resetBtn.innerHTML = svgMarkup('rotate-ccw', 16, 'iz-svg') + '<span>Сбросить</span>';
      resetBtn.addEventListener('click', resetCurrent);
      foot.appendChild(resetBtn);
      var doneBtn = doc.createElement('button');
      doneBtn.type = 'button';
      doneBtn.className = 'iz-btn iz-btn--done';
      doneBtn.textContent = 'Готово';
      doneBtn.addEventListener('click', closeSheet);
      foot.appendChild(doneBtn);
      sheet.appendChild(foot);
      layerEl.appendChild(sheet);
      syncSheet();
    }

    function openSheet(path, kind, title) {
      state.sheet = { path: path, kind: kind, title: title };
      renderSheet();
      scrollEl.hidden = true;
      layerEl.hidden = false;
      layerEl.scrollTop = 0;
      try {
        var closeBtn = layerEl.querySelector('.iz-iconbtn');
        if (closeBtn && typeof closeBtn.focus === 'function') closeBtn.focus({ preventScroll: true });
      } catch (e) {}
    }

    function makeTile(path, kind, title) {
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'iz-tile';
      btn.setAttribute('aria-label', 'Иконка: ' + title);
      var color = effectiveColorHex(path);
      if (color) {
        btn.setAttribute('data-tinted', '1');
        btn.style.setProperty('--iz-color', color);
      }
      btn.innerHTML = svgMarkup(effectiveIcon(path, kind, title), 21, 'iz-svg');
      btn.addEventListener('click', function (ev) {
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        openSheet(path, kind, title);
      });
      return btn;
    }

    function makeFolderRow(folder) {
      var row = doc.createElement('div');
      row.className = 'iz-row';
      row.appendChild(makeTile(folder.path, 'folder', folder.name));
      var main = doc.createElement('button');
      main.type = 'button';
      main.className = 'iz-main';
      var active = state.filterFolder === folder.path;
      if (active) main.classList.add('is-active');
      main.setAttribute('aria-pressed', active ? 'true' : 'false');
      var name = doc.createElement('span');
      name.className = 'iz-name';
      name.textContent = folder.name;
      var meta = doc.createElement('span');
      meta.className = 'iz-meta';
      meta.textContent = folder.count + ' ' + plural(folder.count, 'заметка', 'заметки', 'заметок');
      main.appendChild(name);
      main.appendChild(meta);
      main.addEventListener('click', function () {
        state.filterFolder = state.filterFolder === folder.path ? null : folder.path;
        renderLists();
      });
      row.appendChild(main);
      var arrow = doc.createElement('span');
      arrow.className = 'iz-arrow';
      arrow.innerHTML = svgMarkup('chevron-right', 16, 'iz-svg');
      row.appendChild(arrow);
      return row;
    }

    function makeNoteRow(note) {
      var row = doc.createElement('div');
      row.className = 'iz-row';
      row.appendChild(makeTile(note.path, 'note', note.title));
      var main = doc.createElement('button');
      main.type = 'button';
      main.className = 'iz-main';
      var name = doc.createElement('span');
      name.className = 'iz-name';
      name.textContent = note.title;
      main.appendChild(name);
      if (note.folder) {
        var meta = doc.createElement('span');
        meta.className = 'iz-meta';
        meta.textContent = note.folder;
        main.appendChild(meta);
      }
      main.addEventListener('click', function () { openNote(note.path); });
      row.appendChild(main);
      return row;
    }

    function renderLists() {
      statsEl.textContent = state.loading ? 'Загружаю…' : (state.error ? '' : statsText());
      while (listsEl.firstChild) listsEl.removeChild(listsEl.firstChild);
      if (state.error) { addMessage(state.error); return; }
      if (state.loading) return;
      if (!state.notes.length) { addMessage('Пока нет заметок. Создай заметку — и она появится здесь.'); return; }

      var q = state.query.trim().toLowerCase();
      var filteredFolders = state.folders.filter(function (folder) {
        if (!q) return true;
        return folder.name.toLowerCase().indexOf(q) >= 0 || folder.path.toLowerCase().indexOf(q) >= 0;
      });
      var filteredNotes = state.notes.filter(function (note) {
        if (state.filterFolder && note.path.indexOf(state.filterFolder + '/') !== 0) return false;
        if (!q) return true;
        return note.title.toLowerCase().indexOf(q) >= 0 || note.path.toLowerCase().indexOf(q) >= 0;
      });

      if (filteredFolders.length) {
        var foldersSection = doc.createElement('section');
        foldersSection.className = 'iz-section';
        var foldersHead = doc.createElement('div');
        foldersHead.className = 'iz-head';
        var foldersTitle = doc.createElement('h2');
        foldersTitle.textContent = 'Папки';
        foldersHead.appendChild(foldersTitle);
        foldersSection.appendChild(foldersHead);
        var foldersRows = doc.createElement('div');
        foldersRows.className = 'iz-rows';
        filteredFolders.forEach(function (folder) { foldersRows.appendChild(makeFolderRow(folder)); });
        foldersSection.appendChild(foldersRows);
        listsEl.appendChild(foldersSection);
      }

      var notesSection = doc.createElement('section');
      notesSection.className = 'iz-section';
      var notesHead = doc.createElement('div');
      notesHead.className = 'iz-head';
      var notesTitle = doc.createElement('h2');
      notesTitle.textContent = 'Заметки';
      notesHead.appendChild(notesTitle);
      if (state.filterFolder) {
        var clearBtn = doc.createElement('button');
        clearBtn.type = 'button';
        clearBtn.className = 'iz-clear';
        clearBtn.textContent = 'Показать все';
        clearBtn.addEventListener('click', function () { state.filterFolder = null; renderLists(); });
        notesHead.appendChild(clearBtn);
      }
      notesSection.appendChild(notesHead);
      if (!filteredNotes.length) {
        var msg = doc.createElement('p');
        msg.className = 'iz-msg';
        msg.textContent = q ? 'Ничего не нашлось.' : 'В этой папке нет заметок.';
        notesSection.appendChild(msg);
      } else {
        var notesRows = doc.createElement('div');
        notesRows.className = 'iz-rows';
        filteredNotes.forEach(function (note) { notesRows.appendChild(makeNoteRow(note)); });
        notesSection.appendChild(notesRows);
      }
      listsEl.appendChild(notesSection);
    }

    async function loadNotes() {
      state.loading = true;
      state.error = '';
      renderLists();
      try {
        loadMaps(app);
        var files = await app.vault.list();
        if (!Array.isArray(files)) files = [];
        var notes = [];
        var folderMap = Object.create(null);
        for (var i = 0; i < files.length; i++) {
          var f = files[i];
          if (!f || typeof f.path !== 'string' || !/\.md$/i.test(f.path)) continue;
          var cache = null;
          try { cache = app.metadataCache && typeof app.metadataCache.getFileCache === 'function' ? app.metadataCache.getFileCache(f.path) : null; } catch (e) { cache = null; }
          var fm = cache && cache.frontmatter && typeof cache.frontmatter === 'object' ? cache.frontmatter : {};
          var filename = f.path.split('/').pop().replace(/\.md$/i, '');
          var title = filename;
          if (typeof fm.title === 'string' && fm.title.trim()) title = fm.title.trim();
          else if (typeof fm.title === 'number') title = String(fm.title);
          var parts = f.path.split('/');
          var acc = '';
          for (var p = 0; p < parts.length - 1; p++) {
            acc = acc ? acc + '/' + parts[p] : parts[p];
            if (!folderMap[acc]) folderMap[acc] = { path: acc, name: parts[p], count: 0 };
            folderMap[acc].count++;
          }
          var folder = f.path.indexOf('/') >= 0 ? f.path.slice(0, f.path.lastIndexOf('/')) : '';
          notes.push({ path: f.path, title: title, folder: folder });
        }
        notes.sort(function (a, b) { return a.title.localeCompare(b.title, 'ru') || a.path.localeCompare(b.path, 'ru'); });
        var folders = Object.keys(folderMap).map(function (key) { return folderMap[key]; });
        folders.sort(function (a, b) { return a.path.localeCompare(b.path, 'ru'); });
        state.notes = notes;
        state.folders = folders;
        if (state.filterFolder && !folderMap[state.filterFolder]) state.filterFolder = null;
      } catch (e) {
        state.notes = [];
        state.folders = [];
        state.error = 'Не удалось прочитать заметки.';
      }
      state.loading = false;
      renderLists();
    }

    searchEl.addEventListener('input', function () {
      state.query = searchEl.value || '';
      renderLists();
    });
    layerEl.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closeSheet();
    });

    renderLists();
    loadNotes();
  }

  module.exports = {
    onload: function () {
      loadMaps(app);
      if (app.workspace && typeof app.workspace.registerFileDecorationProvider === 'function') {
        try {
          var result = app.workspace.registerFileDecorationProvider(function (path, kind) {
            return provideDecoration(path, kind, app);
          });
          if (typeof result === 'function') unregisterDecoration = result;
          else if (result && typeof result.dispose === 'function') unregisterDecoration = function () { result.dispose(); };
        } catch (e) {}
      }
      app.workspace.registerView({
        id: 'iconize',
        name: 'Иконки',
        icon: 'book',
        render: function (container) { mount(container, app); }
      });
    },
    onunload: function () {
      if (typeof unregisterDecoration === 'function') {
        try { unregisterDecoration(); } catch (e) {}
      }
      unregisterDecoration = null;
    }
  };
})();
