const shapes={
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 info:'<circle cx="12" cy="12" r="9.5"/><path d="M11 11h1v5.4M11.94 7.7h.12" stroke-width="2"/>',
 expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
 shrink:'<path d="M3 8h5V3m8 0v5h5M8 21v-5H3m18 0h-5v5"/>',
 marker:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0z"/><circle cx="12" cy="10" r="2.3"/>',
 pan:'<path d="M12 2v20M2 12h20M9 5l3-3 3 3m0 14-3 3-3-3M5 9l-3 3 3 3m14 0 3-3-3-3"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 reset:'<path d="M4 10a8.4 8.4 0 1 1 1.3 7M4 4v6h6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 split:'<path d="m8 8-4 4 4 4m8 0 4-4-4-4"/>',
 exchange:'<path d="M3 8h17l-4-4M21 16H4l4 4"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5m4 5v5H3v-5"/>',
 link:'<path d="m9 15 6-6m-8 2-3 3a4.2 4.2 0 0 0 6 6l3-3m-2-10 3-3a4.2 4.2 0 0 1 6 6l-3 3"/>',
 camera:'<path d="M9 4h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3z"/><circle cx="12" cy="13" r="4"/>'
}
export function draw(el,key=el.dataset.icon){
 el.querySelector('svg')?.remove()
 el.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24">'+shapes[key]+'</svg>')
}
document.querySelectorAll('[data-icon]').forEach(el=>draw(el))
