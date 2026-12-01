const SVG_OPEN = '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">';
const SVG_CLOSE = '</svg>';

export function iconSvg(icon) {
  return `${SVG_OPEN}${iconBody(icon) || iconBody('stone')}${SVG_CLOSE}`;
}

function iconBody(icon) {
  switch (icon) {
    case 'wood': return '<path d="M5 18 L24 10 Q28 11 26 15 L8 23 Q4 22 5 18Z" fill="#8b613d" stroke="#3e2b20"/><path d="M9 17 L22 12" stroke="#c09a61"/>';
    case 'leaf': return '<path d="M16 27 C8 19 9 9 24 5 C24 17 21 24 16 27Z" fill="#55994f" stroke="#2f6538"/><path d="M16 26 C16 18 18 11 24 5" stroke="#b8d27a" fill="none"/>';
    case 'stone': return '<path d="M7 20 L12 9 L24 11 L26 21 L17 26 Z" fill="#8f9588" stroke="#49534e"/><path d="M11 13 L21 13" stroke="#c8c7ad" opacity=".65"/>';
    case 'bamboo': return '<path d="M11 27 L14 5 M20 27 L23 5" stroke="#6da648" stroke-width="4"/><path d="M11 20 L21 19 M12 12 L22 11" stroke="#b7d178" stroke-width="2"/>';
    case 'fiber': return '<path d="M9 26 C10 17 9 11 7 5 M15 27 C15 17 16 10 19 4 M22 26 C21 17 23 11 26 7" stroke="#c7ae5f" stroke-width="2.4" fill="none"/>';
    case 'vine': return '<path d="M7 19 C7 9 24 8 24 17 C24 25 10 25 11 17 C12 11 21 13 19 19" stroke="#a77e43" stroke-width="3" fill="none"/>';
    case 'scrap': return '<path d="M6 19 L14 7 L26 12 L21 25 L10 24Z" fill="#70878b" stroke="#2f4448"/><path d="M12 15 L22 17" stroke="#b7c8c2"/>';
    case 'resin': return '<path d="M16 5 C22 12 24 17 16 27 C8 17 10 12 16 5Z" fill="#e09a3f" stroke="#7a4a22"/><path d="M14 11 C16 9 18 12 17 16" stroke="#ffd47d" fill="none"/>';
    case 'coconut': return '<circle cx="16" cy="17" r="10" fill="#777842" stroke="#3e4a2c"/><circle cx="13" cy="14" r="1.7" fill="#26301f"/><circle cx="19" cy="14" r="1.7" fill="#26301f"/>';
    case 'taro': return '<path d="M16 26 C7 20 8 9 16 6 C24 9 25 20 16 26Z" fill="#6a9654" stroke="#385f35"/><path d="M16 25 L16 7" stroke="#b7c979"/>';
    case 'shell': return '<path d="M6 21 C8 10 14 6 16 6 C18 6 24 10 26 21Z" fill="#d2c69b" stroke="#776f55"/><path d="M16 7 L16 21 M11 11 L13 21 M21 11 L19 21" stroke="#94886a"/>';
    case 'fish': return '<path d="M5 16 C11 8 21 8 26 16 C21 24 11 24 5 16Z" fill="#68b8bc" stroke="#2e676e"/><path d="M5 16 L2 11 L2 21Z" fill="#68b8bc"/><circle cx="20" cy="14" r="1.5" fill="#102527"/>';
    case 'prawn': return '<path d="M8 18 C8 9 21 8 23 15 C25 22 15 25 11 20" stroke="#dc9274" stroke-width="4" fill="none"/><path d="M20 11 L27 7 M20 13 L28 13" stroke="#dc9274"/>';
    case 'crab': return '<ellipse cx="16" cy="17" rx="9" ry="6" fill="#bd5d43" stroke="#673126"/><path d="M9 15 L3 10 M23 15 L29 10 M9 20 L4 24 M23 20 L28 24" stroke="#bd5d43" stroke-width="2"/>';
    case 'meat': return '<path d="M8 20 C5 14 10 7 17 8 C25 9 27 17 21 22 C16 26 10 25 8 20Z" fill="#a85243" stroke="#572b28"/><circle cx="22" cy="23" r="4" fill="#dbc9a7"/>';
    case 'water': return '<path d="M16 4 C22 12 25 17 16 28 C7 17 10 12 16 4Z" fill="#66c9d5" stroke="#2c737d"/><path d="M13 17 C14 20 17 21 20 18" stroke="#d8fbff" fill="none"/>';
    case 'feather': return '<path d="M7 26 C10 13 17 6 26 5 C24 16 17 24 7 26Z" fill="#ece5cf" stroke="#9c967e"/><path d="M8 25 L24 7" stroke="#9c967e"/>';
    case 'shard': return '<path d="M8 23 L14 7 L25 12 L19 26Z" fill="#cfc39a" stroke="#7e7359"/><path d="M13 17 L21 15" stroke="#eee1ae"/>';
    case 'knife': return '<path d="M7 25 L21 7 L25 8 L12 26Z" fill="#b9c1b5" stroke="#4b5650"/><path d="M7 25 L12 26" stroke="#704f32" stroke-width="4"/>';
    case 'axe': return '<path d="M15 27 L20 7" stroke="#795231" stroke-width="4"/><path d="M17 7 C24 4 28 9 26 15 C21 15 17 12 17 7Z" fill="#9aa197" stroke="#4a514b"/>';
    case 'spear': return '<path d="M6 26 L25 7" stroke="#a97b43" stroke-width="3"/><path d="M25 7 L27 3 L23 5Z" fill="#d9d0aa" stroke="#6c634d"/>';
    case 'rod': return '<path d="M7 27 C15 17 20 9 25 4" stroke="#a97b43" stroke-width="3" fill="none"/><path d="M25 4 C28 12 24 18 19 20" stroke="#d6ccb0" fill="none"/><circle cx="19" cy="20" r="2" fill="#6bc1c5"/>';
    case 'machete': return '<path d="M7 25 C14 16 19 9 26 5 C25 13 19 21 10 27Z" fill="#bdc8c0" stroke="#43544f"/><path d="M7 25 L10 27" stroke="#6a472f" stroke-width="4"/>';
    case 'trap': return '<path d="M7 22 L16 6 L25 22Z M10 18 H22 M12 14 H20" fill="none" stroke="#b79554" stroke-width="2.4"/><path d="M7 22 H25" stroke="#6a5134" stroke-width="3"/>';
    case 'mirror': return '<path d="M8 9 L22 5 L25 20 L11 25Z" fill="#cfe4df" stroke="#5e7773"/><path d="M12 11 L20 8" stroke="#fff" opacity=".8"/>';
    case 'fire': return '<path d="M16 4 C23 12 24 20 16 28 C8 20 9 12 16 4Z" fill="#ff7a3f"/><path d="M16 12 C20 17 19 22 16 25 C12 21 13 17 16 12Z" fill="#ffd66d"/>';
    case 'shelter': return '<path d="M4 23 L16 5 L28 23Z" fill="#587d43" stroke="#29452e"/><path d="M12 23 L16 15 L20 23" fill="#14231e"/>';
    case 'catcher': return '<path d="M5 10 L16 4 L27 10 L19 17 H13Z" fill="#4f9b97" stroke="#285e5e"/><path d="M12 18 H20 V27 H12Z" fill="#6e8584"/>';
    case 'rack': return '<path d="M7 26 V6 M25 26 V6 M6 10 H26" stroke="#80603a" stroke-width="3"/><path d="M12 10 V20 M18 10 V20" stroke="#caa15c"/><ellipse cx="12" cy="22" rx="3" ry="5" fill="#a96f4f"/><ellipse cx="18" cy="22" rx="3" ry="5" fill="#8e614b"/>';
    case 'raft': return '<path d="M4 18 H28 M5 23 H27 M8 13 H24" stroke="#91643d" stroke-width="4"/><path d="M16 13 V4 L25 10Z" fill="#e2d4a5" stroke="#786743"/>';
    case 'beacon': return '<path d="M9 26 H23 L21 15 H11Z" fill="#5d6861" stroke="#2c3a37"/><path d="M16 4 C21 10 21 14 16 18 C11 14 11 10 16 4Z" fill="#ff9a42"/>';
    case 'mealFish': return '<path d="M5 20 C10 10 22 9 27 19 C20 25 11 25 5 20Z" fill="#d69555" stroke="#6c4a2f"/><path d="M8 18 C14 14 20 14 24 18" stroke="#f3ce77" fill="none"/>';
    case 'mealPrawn': return '<path d="M8 20 C8 10 22 10 24 17 C25 24 14 26 10 21" stroke="#e28d62" stroke-width="5" fill="none"/><path d="M13 8 L24 27" stroke="#5f3d26" stroke-width="2"/>';
    case 'soup': return '<path d="M6 15 H26 C25 24 20 28 16 28 C12 28 7 24 6 15Z" fill="#78948a" stroke="#334f4b"/><path d="M9 15 C11 10 21 10 23 15" fill="#d9c387"/><path d="M12 19 C15 21 18 21 21 19" stroke="#f0e2a8"/>';
    case 'roast': return '<ellipse cx="16" cy="18" rx="10" ry="7" fill="#8b5e3d" stroke="#452e22"/><path d="M9 15 C13 10 20 10 24 16" stroke="#d6aa61" fill="none"/>';
    case 'satay': return '<path d="M8 26 L24 6" stroke="#6f4b2e" stroke-width="2.5"/><rect x="12" y="15" width="7" height="6" rx="2" fill="#bb6146" transform="rotate(-43 15 18)"/><rect x="17" y="10" width="7" height="6" rx="2" fill="#d07a51" transform="rotate(-43 20 13)"/>';
    case 'creature': return '<circle cx="16" cy="16" r="9" fill="#b98555" stroke="#5c392b"/><circle cx="13" cy="14" r="1.5" fill="#111"/><circle cx="19" cy="14" r="1.5" fill="#111"/>';
    default: return '';
  }
}
