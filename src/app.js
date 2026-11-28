import './styles.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import { cloud, friendlyError } from './cloud.js';
import { escapeHTML, normalizeCart, readLocal, safeImageURL, safeSocialURL, validateProduct, validateSettings, validateStore } from './validation.js';
/*************************************************************************
     * 1. CUSTOM SVG ARTWORK GENERATOR (Matches PDF Kraft Boxes & Seal Logo)
     *************************************************************************/
    function getDefaultLogoSVG() {
      return `
        <svg viewBox="0 0 200 200" class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <circle cx="100" cy="100" r="96" fill="#3B1E10"/>
          <circle cx="100" cy="100" r="87" fill="none" stroke="#FDF8F2" stroke-width="3" stroke-dasharray="14 4 40 3"/>
          <circle cx="100" cy="100" r="81" fill="none" stroke="#E7C294" stroke-width="1.5"/>
          <!-- Three celebratory bursts at top (matching page 1 logo) -->
          <rect x="73" y="34" width="7" height="22" rx="3.5" transform="rotate(-28 76 45)" fill="#FDF8F2"/>
          <rect x="96.5" y="27" width="7" height="24" rx="3.5" fill="#FDF8F2"/>
          <rect x="120" y="34" width="7" height="22" rx="3.5" transform="rotate(28 123 45)" fill="#FDF8F2"/>
          <!-- Brand Text -->
          <text x="100" y="96" text-anchor="middle" fill="#FDF8F2" font-family="Fredoka, sans-serif" font-weight="700" font-size="34" letter-spacing="-0.5">NumNum</text>
          <text x="100" y="133" text-anchor="middle" fill="#E7B980" font-family="Fredoka, sans-serif" font-weight="700" font-size="33" font-style="italic">Bites</text>
          <!-- Double underline swoosh -->
          <path d="M 65 144 Q 100 138 135 144" stroke="#E7B980" stroke-width="3.5" stroke-linecap="round" fill="none"/>
          <path d="M 76 151 Q 100 147 124 151" stroke="#E7B980" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        </svg>
      `;
    }

    // Generates realistic brown kraft packaging illustrations matching pages 2-6 of the PDF
    function getProductArtworkSVG(visualType, title = '') {
      const labelBadge = (subtitle, countText) => `
        <g transform="translate(115, 168)">
          <rect x="0" y="0" width="90" height="72" rx="8" fill="#FDF8F2" stroke="#D6BC99" stroke-width="1.5"/>
          <path d="M 0 56 Q 12 45 18 72 L 0 72 Z" fill="#6D7B3A"/>
          <path d="M 90 56 Q 78 45 72 72 L 90 72 Z" fill="#6D7B3A"/>
          <text x="45" y="18" text-anchor="middle" fill="#3B1E10" font-family="Fredoka, sans-serif" font-weight="700" font-size="13">Num</text>
          <text x="45" y="30" text-anchor="middle" fill="#3B1E10" font-family="Fredoka, sans-serif" font-weight="700" font-size="13">Num</text>
          <text x="45" y="42" text-anchor="middle" fill="#3B1E10" font-family="Fredoka, sans-serif" font-weight="700" font-size="13">Bites</text>
          <text x="45" y="54" text-anchor="middle" fill="#6B3A20" font-family="sans-serif" font-weight="700" font-size="6.8">${escapeHTML(subtitle)}</text>
          <text x="45" y="64" text-anchor="middle" fill="#4A6B3E" font-family="sans-serif" font-weight="700" font-size="6.5">${escapeHTML(countText)}</text>
        </g>
      `;

      if (visualType === 'danut-4' || visualType === 'danut-8') {
        const is8 = visualType === 'danut-8';
        return `
          <svg viewBox="0 0 320 260" class="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg">
            <rect width="320" height="260" fill="#EFE4D6"/>
            <ellipse cx="160" cy="236" rx="105" ry="14" fill="rgba(59,30,16,0.14)"/>
            <!-- Open Kraft Lid -->
            <polygon points="88,32 232,32 246,96 74,96" fill="#B5895A" stroke="#8C6239" stroke-width="1.5"/>
            <polygon points="74,96 246,96 246,162 74,162" fill="#9E7247"/>
            <!-- Date & Peanut Energy Balls inside -->
            <g>
              <circle cx="112" cy="122" r="22" fill="#4A2715"/><circle cx="106" cy="116" r="3" fill="#E7C294"/><circle cx="118" cy="125" r="2.5" fill="#D6A468"/><circle cx="109" cy="129" r="2" fill="#F3E8D8"/>
              <circle cx="160" cy="120" r="22" fill="#3E1F10"/><circle cx="154" cy="114" r="3" fill="#E7C294"/><circle cx="166" cy="123" r="2.5" fill="#D6A468"/><circle cx="158" cy="127" r="2" fill="#F3E8D8"/>
              <circle cx="208" cy="122" r="22" fill="#4A2715"/><circle cx="202" cy="116" r="3" fill="#E7C294"/><circle cx="213" cy="124" r="2.5" fill="#D6A468"/>
              <circle cx="115" cy="148" r="23" fill="#522B17"/><circle cx="108" cy="142" r="3" fill="#E7C294"/><circle cx="121" cy="149" r="2.5" fill="#F3E8D8"/>
              <circle cx="162" cy="148" r="23" fill="#462413"/><circle cx="156" cy="141" r="3" fill="#D6A468"/><circle cx="168" cy="150" r="2.5" fill="#F3E8D8"/>
              <circle cx="206" cy="148" r="23" fill="#522B17"/><circle cx="200" cy="142" r="3" fill="#E7C294"/><circle cx="212" cy="149" r="2.5" fill="#D6A468"/>
            </g>
            <!-- Kraft Box Front -->
            <rect x="74" y="156" width="172" height="82" rx="4" fill="#C49A6C" stroke="#8C6239" stroke-width="1.5"/>
            ${labelBadge('Date & Peanut', is8 ? '8 Pieces' : '4 Pieces')}
          </svg>
        `;
      }

      if (visualType === 'kurakkan-4' || visualType === 'kurakkan-8') {
        const is8 = visualType === 'kurakkan-8';
        return `
          <svg viewBox="0 0 320 260" class="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg">
            <rect width="320" height="260" fill="#EFE4D6"/>
            <ellipse cx="160" cy="236" rx="102" ry="14" fill="rgba(59,30,16,0.14)"/>
            <polygon points="90,34 230,34 244,96 76,96" fill="#B88D5E" stroke="#8C6239" stroke-width="1.5"/>
            <polygon points="76,96 244,96 244,160 76,160" fill="#9B6E43"/>
            <!-- Kurakkan Laddu Balls -->
            <g>
              <circle cx="126" cy="126" r="24" fill="#6E4427"/><circle cx="120" cy="120" r="2.5" fill="#F3E8D8"/><circle cx="133" cy="124" r="2.5" fill="#E5A93C"/><circle cx="124" cy="133" r="2" fill="#F3E8D8"/>
              <circle cx="194" cy="126" r="24" fill="#633C21"/><circle cx="188" cy="119" r="2.5" fill="#F3E8D8"/><circle cx="200" cy="127" r="2.5" fill="#E5A93C"/>
              <circle cx="126" cy="150" r="24" fill="#774A2B"/><circle cx="119" cy="144" r="2.5" fill="#E5A93C"/><circle cx="132" cy="151" r="2" fill="#F3E8D8"/>
              <circle cx="194" cy="150" r="24" fill="#6E4427"/><circle cx="187" cy="144" r="2.5" fill="#F3E8D8"/><circle cx="199" cy="152" r="2.5" fill="#E5A93C"/>
            </g>
            <rect x="76" y="156" width="168" height="82" rx="4" fill="#C69C6E" stroke="#8C6239" stroke-width="1.5"/>
            ${labelBadge('Kurakkan Balls', is8 ? '8 Pieces' : '4 Pieces')}
          </svg>
        `;
      }

      if (visualType === 'hakuru-4' || visualType === 'hakuru-8') {
        const is8 = visualType === 'hakuru-8';
        return `
          <svg viewBox="0 0 320 260" class="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg">
            <rect width="320" height="260" fill="#EFE4D6"/>
            <ellipse cx="160" cy="236" rx="102" ry="14" fill="rgba(59,30,16,0.14)"/>
            <polygon points="88,34 232,34 246,96 74,96" fill="#B5895A" stroke="#8C6239" stroke-width="1.5"/>
            <polygon points="74,96 246,96 246,160 74,160" fill="#9A6D42"/>
            <!-- Golden Kithul Ginger Toffee Cubes -->
            <g>
              <rect x="92" y="114" width="38" height="32" rx="5" fill="#C97E28" stroke="#9C5B14" stroke-width="1.5"/>
              <rect x="138" y="114" width="38" height="32" rx="5" fill="#D6892E" stroke="#9C5B14" stroke-width="1.5"/>
              <rect x="184" y="114" width="38" height="32" rx="5" fill="#C97E28" stroke="#9C5B14" stroke-width="1.5"/>
              <rect x="92" y="138" width="38" height="28" rx="5" fill="#DF9538" stroke="#9C5B14" stroke-width="1.5"/>
              <rect x="138" y="138" width="38" height="28" rx="5" fill="#C97E28" stroke="#9C5B14" stroke-width="1.5"/>
              <rect x="184" y="138" width="38" height="28" rx="5" fill="#DF9538" stroke="#9C5B14" stroke-width="1.5"/>
            </g>
            <rect x="74" y="156" width="172" height="82" rx="4" fill="#C49A6C" stroke="#8C6239" stroke-width="1.5"/>
            ${labelBadge('Kithul Ginger', is8 ? '8 Pieces' : '4 Pieces')}
          </svg>
        `;
      }

      if (visualType === 'chikki-4' || visualType === 'chikki-8') {
        const is8 = visualType === 'chikki-8';
        return `
          <svg viewBox="0 0 320 260" class="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg">
            <rect width="320" height="260" fill="#EFE4D6"/>
            <ellipse cx="160" cy="236" rx="104" ry="14" fill="rgba(59,30,16,0.14)"/>
            <polygon points="86,32 234,32 248,96 72,96" fill="#B5895A" stroke="#8C6239" stroke-width="1.5"/>
            <polygon points="72,96 248,96 248,160 72,160" fill="#986B40"/>
            <!-- Crunchy Peanut & Sesame Chikki Squares -->
            <g>
              <rect x="88" y="112" width="44" height="36" rx="4" fill="#A86424" stroke="#7A4312" stroke-width="1.5"/>
              <ellipse cx="102" cy="124" rx="6" ry="4" fill="#E8C38E"/><ellipse cx="118" cy="132" rx="6" ry="4" fill="#E8C38E"/><circle cx="110" cy="120" r="1.5" fill="#FFF"/>
              <rect x="138" y="112" width="44" height="36" rx="4" fill="#B56E29" stroke="#7A4312" stroke-width="1.5"/>
              <ellipse cx="152" cy="126" rx="6" ry="4" fill="#E8C38E"/><ellipse cx="168" cy="122" rx="6" ry="4" fill="#E8C38E"/><circle cx="160" cy="134" r="1.5" fill="#FFF"/>
              <rect x="188" y="112" width="44" height="36" rx="4" fill="#A86424" stroke="#7A4312" stroke-width="1.5"/>
              <ellipse cx="202" cy="124" rx="6" ry="4" fill="#E8C38E"/><ellipse cx="218" cy="131" rx="6" ry="4" fill="#E8C38E"/>
              <rect x="88" y="138" width="44" height="28" rx="4" fill="#BD752E" stroke="#7A4312" stroke-width="1.5"/>
              <ellipse cx="104" cy="148" rx="6" ry="4" fill="#E8C38E"/>
              <rect x="138" y="138" width="44" height="28" rx="4" fill="#A86424" stroke="#7A4312" stroke-width="1.5"/>
              <ellipse cx="156" cy="148" rx="6" ry="4" fill="#E8C38E"/>
              <rect x="188" y="138" width="44" height="28" rx="4" fill="#BD752E" stroke="#7A4312" stroke-width="1.5"/>
              <ellipse cx="206" cy="148" rx="6" ry="4" fill="#E8C38E"/>
            </g>
            <rect x="72" y="156" width="176" height="82" rx="4" fill="#C49A6C" stroke="#8C6239" stroke-width="1.5"/>
            ${labelBadge('Peanut Chikki', is8 ? '8 Pieces' : '4 Pieces')}
          </svg>
        `;
      }

      // Combo Boxes (Matches Page 5 & Page 6 Belly-Band Kraft Combo Box)
      const isCombo2 = visualType.includes('combo2');
      const isLarge = visualType.includes('large');
      return `
        <svg viewBox="0 0 320 260" class="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg">
          <rect width="320" height="260" fill="#EFE4D6"/>
          <ellipse cx="160" cy="236" rx="125" ry="14" fill="rgba(59,30,16,0.16)"/>
          <!-- Wide Kraft Tray -->
          <rect x="36" y="42" width="248" height="186" rx="8" fill="#B5895A" stroke="#7D542D" stroke-width="2"/>
          <rect x="44" y="50" width="232" height="170" rx="5" fill="#8C6037"/>
          <!-- Left Side Balls -->
          <g>
            <circle cx="76" cy="76" r="17" fill="${isCombo2 ? '#6E4427' : '#4A2715'}"/><circle cx="71" cy="71" r="2" fill="#E7C294"/>
            <circle cx="110" cy="76" r="17" fill="${isCombo2 ? '#633C21' : '#3E1F10'}"/><circle cx="105" cy="71" r="2" fill="#E7C294"/>
            <circle cx="76" cy="112" r="17" fill="${isCombo2 ? '#774A2B' : '#522B17'}"/><circle cx="72" cy="108" r="2" fill="#F3E8D8"/>
            <circle cx="110" cy="112" r="17" fill="${isCombo2 ? '#6E4427' : '#4A2715'}"/><circle cx="105" cy="108" r="2" fill="#E7C294"/>
            <circle cx="76" cy="148" r="17" fill="${isCombo2 ? '#633C21' : '#3E1F10'}"/><circle cx="71" cy="144" r="2" fill="#E7C294"/>
            <circle cx="110" cy="148" r="17" fill="${isCombo2 ? '#774A2B' : '#522B17'}"/><circle cx="106" cy="144" r="2" fill="#F3E8D8"/>
            <circle cx="76" cy="184" r="17" fill="${isCombo2 ? '#6E4427' : '#4A2715'}"/><circle cx="72" cy="180" r="2" fill="#E7C294"/>
            <circle cx="110" cy="184" r="17" fill="${isCombo2 ? '#633C21' : '#3E1F10'}"/><circle cx="105" cy="180" r="2" fill="#E7C294"/>
          </g>
          <!-- Right Side Squares (Toffee or Chikki) -->
          <g>
            <rect x="195" y="60" width="34" height="32" rx="4" fill="${isCombo2 ? '#D6892E' : '#B56E29'}" stroke="#7A4312"/>
            <rect x="234" y="60" width="34" height="32" rx="4" fill="${isCombo2 ? '#C97E28' : '#A86424'}" stroke="#7A4312"/>
            <rect x="195" y="97" width="34" height="32" rx="4" fill="${isCombo2 ? '#C97E28' : '#A86424'}" stroke="#7A4312"/>
            <rect x="234" y="97" width="34" height="32" rx="4" fill="${isCombo2 ? '#DF9538' : '#BD752E'}" stroke="#7A4312"/>
            <rect x="195" y="134" width="34" height="32" rx="4" fill="${isCombo2 ? '#DF9538' : '#BD752E'}" stroke="#7A4312"/>
            <rect x="234" y="134" width="34" height="32" rx="4" fill="${isCombo2 ? '#C97E28' : '#A86424'}" stroke="#7A4312"/>
            <rect x="195" y="171" width="34" height="32" rx="4" fill="${isCombo2 ? '#C97E28' : '#A86424'}" stroke="#7A4312"/>
            <rect x="234" y="171" width="34" height="32" rx="4" fill="${isCombo2 ? '#D6892E' : '#B56E29'}" stroke="#7A4312"/>
          </g>
          <!-- Cream Belly Band Sleeve -->
          <rect x="122" y="40" width="76" height="190" fill="#FDF8F2" stroke="#D6BC99" stroke-width="1.5"/>
          <text x="160" y="76" text-anchor="middle" fill="#3B1E10" font-family="Fredoka, sans-serif" font-weight="700" font-size="18">Num</text>
          <text x="160" y="93" text-anchor="middle" fill="#3B1E10" font-family="Fredoka, sans-serif" font-weight="700" font-size="18">Num</text>
          <text x="160" y="110" text-anchor="middle" fill="#3B1E10" font-family="Fredoka, sans-serif" font-weight="700" font-size="18">Bites</text>
          <text x="160" y="130" text-anchor="middle" fill="#6B3A20" font-family="sans-serif" font-weight="700" font-size="9">${isCombo2 ? 'Combo Box 2' : 'Combo Box 1'}</text>
          <text x="160" y="144" text-anchor="middle" fill="#4A6B3E" font-family="sans-serif" font-weight="700" font-size="7.5">${isLarge ? 'Large Combo' : 'Small Combo'}</text>
          <circle cx="160" cy="176" r="16" fill="#F3E8D8"/>
          <text x="160" y="180" text-anchor="middle" font-size="14">${isCombo2 ? '🌴' : '🥜'}</text>
        </svg>
      `;
    }

    // Hero Flatlay Artwork matching Page 2 of PDF (Two open kraft boxes + dates, ginger, sesame, peanuts, kithul bowl)
    function getDefaultHeroArtworkSVG() {
      return `
        <svg viewBox="0 0 800 550" class="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="linenGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#F6EDE0"/>
              <stop offset="100%" stop-color="#E6D5BE"/>
            </linearGradient>
          </defs>
          <rect width="800" height="550" fill="url(#linenGrad)"/>

          <!-- Scattered Sesame Seeds Left -->
          <g fill="#2B1B12" opacity="0.8">
            <circle cx="145" cy="210" r="2.5"/><circle cx="156" cy="218" r="2"/><circle cx="138" cy="225" r="2.5"/><circle cx="162" cy="204" r="2"/>
            <circle cx="150" cy="234" r="2"/><circle cx="130" cy="215" r="2"/><circle cx="168" cy="228" r="2.5"/>
          </g>
          <g fill="#E6C994">
            <circle cx="182" cy="212" r="2.5"/><circle cx="192" cy="222" r="2.5"/><circle cx="176" cy="230" r="2"/><circle cx="188" cy="202" r="2"/>
          </g>

          <!-- Natural Dates Left -->
          <g>
            <ellipse cx="105" cy="310" rx="22" ry="12" transform="rotate(-25 105 310)" fill="#4E2314"/>
            <ellipse cx="148" cy="335" rx="22" ry="12" transform="rotate(15 148 335)" fill="#5C2A18"/>
            <ellipse cx="112" cy="368" rx="22" ry="12" transform="rotate(-10 112 368)" fill="#451E10"/>
            <ellipse cx="195" cy="322" rx="21" ry="11" transform="rotate(-35 195 322)" fill="#5C2A18"/>
            <ellipse cx="198" cy="378" rx="22" ry="12" transform="rotate(20 198 378)" fill="#4E2314"/>
          </g>

          <!-- Fresh Ginger Root Bottom Left -->
          <g fill="#D7B27C" stroke="#B68E56" stroke-width="2">
            <path d="M 95 450 Q 115 425 140 442 Q 160 420 175 445 Q 185 470 155 482 Q 125 492 98 475 Z"/>
            <ellipse cx="168" cy="488" rx="22" ry="14" transform="rotate(-15 168 488)"/>
          </g>

          <!-- Left Open Kraft Box (Energy Balls) -->
          <g transform="translate(235, 165)">
            <rect x="0" y="0" width="155" height="90" rx="6" fill="#9E7247" stroke="#7A522C" stroke-width="2"/>
            <rect x="0" y="88" width="155" height="175" rx="6" fill="#7D542D" stroke="#633F1E" stroke-width="2"/>
            <!-- 9 Energy Balls -->
            <circle cx="34" cy="122" r="21" fill="#4A2715"/><circle cx="28" cy="116" r="2.5" fill="#E7C294"/>
            <circle cx="78" cy="120" r="21" fill="#3E1F10"/><circle cx="72" cy="114" r="2.5" fill="#E7C294"/>
            <circle cx="122" cy="122" r="21" fill="#522B17"/><circle cx="116" cy="116" r="2.5" fill="#E7C294"/>
            <circle cx="34" cy="166" r="21" fill="#522B17"/><circle cx="29" cy="160" r="2.5" fill="#F3E8D8"/>
            <circle cx="78" cy="166" r="21" fill="#4A2715"/><circle cx="73" cy="160" r="2.5" fill="#E7C294"/>
            <circle cx="122" cy="166" r="21" fill="#3E1F10"/><circle cx="117" cy="160" r="2.5" fill="#E7C294"/>
            <circle cx="34" cy="210" r="21" fill="#4A2715"/><circle cx="28" cy="204" r="2.5" fill="#E7C294"/>
            <circle cx="78" cy="210" r="21" fill="#522B17"/><circle cx="72" cy="204" r="2.5" fill="#F3E8D8"/>
            <circle cx="122" cy="210" r="21" fill="#4A2715"/><circle cx="116" cy="204" r="2.5" fill="#E7C294"/>
            <!-- Cream Bottom Sleeve -->
            <rect x="0" y="232" width="155" height="44" rx="4" fill="#FDF8F2" stroke="#D6BC99" stroke-width="1.5"/>
            <text x="77" y="259" text-anchor="middle" fill="#3B1E10" font-family="Fredoka, sans-serif" font-weight="700" font-size="15">NumNum Bites</text>
          </g>

          <!-- Right Open Kraft Box (Kithul Toffee & Peanut Chikki) -->
          <g transform="translate(415, 165)">
            <rect x="0" y="0" width="155" height="90" rx="6" fill="#9E7247" stroke="#7A522C" stroke-width="2"/>
            <rect x="0" y="88" width="155" height="175" rx="6" fill="#7D542D" stroke="#633F1E" stroke-width="2"/>
            <!-- Toffee & Chikki Squares -->
            <rect x="14" y="102" width="38" height="38" rx="5" fill="#D6892E" stroke="#9C5B14" stroke-width="1.5"/>
            <rect x="58" y="102" width="38" height="38" rx="5" fill="#C97E28" stroke="#9C5B14" stroke-width="1.5"/>
            <rect x="102" y="102" width="38" height="38" rx="5" fill="#B56E29" stroke="#7A4312" stroke-width="1.5"/>
            <ellipse cx="115" cy="116" rx="5" ry="3.5" fill="#F3E8D8"/><ellipse cx="128" cy="126" rx="5" ry="3.5" fill="#F3E8D8"/>

            <rect x="14" y="146" width="38" height="38" rx="5" fill="#DF9538" stroke="#9C5B14" stroke-width="1.5"/>
            <rect x="58" y="146" width="38" height="38" rx="5" fill="#D6892E" stroke="#9C5B14" stroke-width="1.5"/>
            <rect x="102" y="146" width="38" height="38" rx="5" fill="#A86424" stroke="#7A4312" stroke-width="1.5"/>
            <ellipse cx="116" cy="160" rx="5" ry="3.5" fill="#F3E8D8"/><ellipse cx="127" cy="170" rx="5" ry="3.5" fill="#F3E8D8"/>

            <rect x="14" y="190" width="38" height="38" rx="5" fill="#C97E28" stroke="#9C5B14" stroke-width="1.5"/>
            <rect x="58" y="190" width="38" height="38" rx="5" fill="#DF9538" stroke="#9C5B14" stroke-width="1.5"/>
            <rect x="102" y="190" width="38" height="38" rx="5" fill="#B56E29" stroke="#7A4312" stroke-width="1.5"/>
            <ellipse cx="116" cy="204" rx="5" ry="3.5" fill="#F3E8D8"/>

            <!-- Cream Bottom Sleeve -->
            <rect x="0" y="232" width="155" height="44" rx="4" fill="#FDF8F2" stroke="#D6BC99" stroke-width="1.5"/>
            <text x="77" y="259" text-anchor="middle" fill="#3B1E10" font-family="Fredoka, sans-serif" font-weight="700" font-size="15">Small Bites, Big Joy</text>
          </g>

          <!-- Right Side: Roasted Peanuts & Ceramic Bowls of Kithul Treacle -->
          <g>
            <ellipse cx="620" cy="180" rx="14" ry="8" transform="rotate(25 620 180)" fill="#D9A86C"/>
            <ellipse cx="665" cy="205" rx="15" ry="8" transform="rotate(-15 665 205)" fill="#C99355"/>
            <ellipse cx="695" cy="235" rx="14" ry="8" transform="rotate(40 695 235)" fill="#D9A86C"/>
            <!-- Ceramic Bowl with Kithul Jaggery Treacle -->
            <circle cx="625" cy="315" r="42" fill="#8D7B68" stroke="#5C4E40" stroke-width="3"/>
            <circle cx="625" cy="315" r="33" fill="#3B1A0A"/>
            <!-- Second Ceramic Bowl -->
            <circle cx="715" cy="332" r="36" fill="#9E8B76" stroke="#5C4E40" stroke-width="3"/>
            <circle cx="715" cy="332" r="27" fill="#6E5D4C"/>
            <!-- Cinnamon Sticks -->
            <rect x="670" y="405" width="48" height="7" rx="3" transform="rotate(-22 670 405)" fill="#7A3E1D"/>
            <rect x="678" y="416" width="48" height="7" rx="3" transform="rotate(-14 678 416)" fill="#8F4B24"/>
          </g>
        </svg>
      `;
    }

    /*************************************************************************
     * 2. DEFAULT DATA (All 12 Exact Products, Policies, Offers & Settings)
     *************************************************************************/
    const DEFAULT_PRODUCTS = [
      {
        id: 'danut-4',
        name: 'Danut 4pcs',
        category: 'Danut',
        price: 325,
        description: 'Rich date and peanut balls, naturally sweet and filling.',
        visualType: 'danut-4',
        customImage: '',
        available: true,
        popular: true
      },
      {
        id: 'danut-8',
        name: 'Danut 8pcs',
        category: 'Danut',
        price: 625,
        description: 'Rich date and peanut balls, naturally sweet and filling.',
        visualType: 'danut-8',
        customImage: '',
        available: true,
        popular: false
      },
      {
        id: 'kurakkan-4',
        name: 'Kurakkan Laddu 4pcs',
        category: 'Kurakkan Laddu',
        price: 260,
        description: 'Nutty kurakkan balls with peanuts and a hint of sweetness for a healthy energy boost.',
        visualType: 'kurakkan-4',
        customImage: '',
        available: true,
        popular: true
      },
      {
        id: 'kurakkan-8',
        name: 'Kurakkan Laddu 8pcs',
        category: 'Kurakkan Laddu',
        price: 490,
        description: 'Nutty kurakkan balls with peanuts and a hint of sweetness for a healthy energy boost.',
        visualType: 'kurakkan-8',
        customImage: '',
        available: true,
        popular: false
      },
      {
        id: 'hakuru-4',
        name: 'Hakuru-Inguru 4pcs',
        category: 'Hakuru-Inguru',
        price: 300,
        description: 'Soft, golden toffee made with real kithul and warming ginger.',
        visualType: 'hakuru-4',
        customImage: '',
        available: true,
        popular: true
      },
      {
        id: 'hakuru-8',
        name: 'Hakuru-Inguru 8pcs',
        category: 'Hakuru-Inguru',
        price: 550,
        description: 'Soft, golden toffee made with real kithul and warming ginger.',
        visualType: 'hakuru-8',
        customImage: '',
        available: true,
        popular: false
      },
      {
        id: 'chikki-4',
        name: 'Peanut Chikki 4pcs',
        category: 'Peanut Chikki',
        price: 340,
        description: 'Crunchy peanut and sesame chikki with the perfect sweet, toasty bite.',
        visualType: 'chikki-4',
        customImage: '',
        available: true,
        popular: true
      },
      {
        id: 'chikki-8',
        name: 'Peanut Chikki 8pcs',
        category: 'Peanut Chikki',
        price: 650,
        description: 'Crunchy peanut and sesame chikki with the perfect sweet, toasty bite.',
        visualType: 'chikki-8',
        customImage: '',
        available: true,
        popular: false
      },
      {
        id: 'combo1-small',
        name: 'Danut and Peanut Chikki (Small Box)',
        category: 'Combo Boxes',
        price: 725,
        description: 'Combo Box 1: The best of both Date and Peanut Balls + Peanut and Sesame Chikki in one box.',
        visualType: 'combo1-small',
        customImage: '',
        available: true,
        popular: false
      },
      {
        id: 'combo1-large',
        name: 'Danut and Peanut Chikki (Large Box)',
        category: 'Combo Boxes',
        price: 1425,
        description: 'Combo Box 1: The best of both Date and Peanut Balls + Peanut and Sesame Chikki in one box.',
        visualType: 'combo1-large',
        customImage: '',
        available: true,
        popular: false
      },
      {
        id: 'combo2-small',
        name: 'Kurakkan Laddu and Hakuru-Inguru (Small Box)',
        category: 'Combo Boxes',
        price: 620,
        description: 'Combo Box 2: The best of both Kurakkan Balls + Kithul Ginger Toffee in one box.',
        visualType: 'combo2-small',
        customImage: '',
        available: true,
        popular: false
      },
      {
        id: 'combo2-large',
        name: 'Kurakkan Laddu and Hakuru-Inguru (Large Box)',
        category: 'Combo Boxes',
        price: 1220,
        description: 'Combo Box 2: The best of both Kurakkan Balls + Kithul Ginger Toffee in one box.',
        visualType: 'combo2-large',
        customImage: '',
        available: true,
        popular: false
      }
    ];

    const DEFAULT_SETTINGS = {
      heroHeading: 'Healthy Bites, Happy Life!',
      heroSubheading: 'Discover delicious, natural and healthy snacks made with carefully selected ingredients.',
      heroSlogan: 'Small Bites, Big Joy.',
      whatsappNumber: '94782083633',
      displayPhone: '+94 78 208 3633',
      email: 'bsfnumnumbites@gmail.com',
      socials: {
        instagram: '',
        facebook: '',
        youtube: '',
        tiktok: ''
      },
      images: {
        logo: '',
        hero: '',
        about: ''
      },
      offers: [
        {
          badge: 'FIRST ORDER',
          title: '10% OFF on your first order!',
          subtitle: 'Mention code NUMNUM10 when placing your WhatsApp order.',
          bg: 'bg-white'
        },
        {
          badge: 'COMBO DEAL',
          title: 'Save More with 8pcs & Combo Boxes',
          subtitle: 'Enjoy up to Rs. 50 off per box when choosing 8-piece packs.',
          bg: 'bg-choco-900 text-white'
        },
        {
          badge: 'CAMPUS SPECIAL',
          title: 'Free Wayamba Campus Delivery',
          subtitle: 'Zero delivery fee for students & staff at Wayamba University.',
          bg: 'bg-white'
        }
      ],
      policies: {
        terms: [
          'All orders must be placed through our official WhatsApp account.',
          'Customers must provide accurate order and delivery details.',
          'Payments are accepted through bank deposits only.',
          'Orders are confirmed after payment verification.',
          'Product availability may change without prior notice.',
          'Order changes or cancellations must be requested as early as possible.',
          'Customers are responsible for providing correct contact and delivery information.'
        ],
        privacy: [
          'Orders are handled through WhatsApp.',
          'We request only necessary details such as name, address, contact numbers and order information.',
          'Customer details are used only for order processing and delivery.',
          'We do not maintain a separate customer database or sell customer information.',
          'Order details may remain in WhatsApp chat history or backups.'
        ],
        delivery: [
          'Orders are accepted through WhatsApp only.',
          'Delivery availability depends on the customer\'s location.',
          'Delivery charges may vary depending on the location.',
          'Estimated delivery times will be communicated when confirming orders.',
          'Customers must provide accurate delivery details.',
          'Any damaged or incorrect products should be reported through WhatsApp as soon as possible.'
        ]
      }
    };

    /*************************************************************************
     * 3. STATE MANAGEMENT (shared store and browser basket)
     *************************************************************************/
    const STORAGE_KEYS = {
      PRODUCTS: 'numnum_products_v1',
      SETTINGS: 'numnum_settings_v1',
      CART: 'numnum_cart_v1',
      ADMIN_SESSION: 'numnum_admin_session_v1',
      ACTIVITY: 'numnum_activity_v1'
    };

    let products = [];
    let settings = {};
    let cart = [];
    let activeCategory = 'All Products';
    let cardQuantities = {};
    let activityLog = [];
    let pendingProductImageBase64 = null;

    function loadAppState() {
      products = structuredClone(DEFAULT_PRODUCTS);
      settings = structuredClone(DEFAULT_SETTINGS);
      activityLog = [];
      // Keep saved product IDs while the shared catalogue loads.
      cart = normalizeCart(readLocal(STORAGE_KEYS.CART, []));
    }


    function persistProducts() {}

    function persistSettings() {}

    function persistCart() {
      try { localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart)); }
      catch { showToast('Your browser cannot save this basket. Keep this tab open.', 'error'); }
    }

    function logActivity(text) {
      activityLog.unshift({ time: new Date().toLocaleTimeString(), text });
      activityLog = activityLog.slice(0, 25);
    }

    /*************************************************************************
     * 4. NAVIGATION & UI HELPERS
     *************************************************************************/
    function navigateTo(sectionId) {
      if (!['home','about','products','how-to-order','contact','admin'].includes(sectionId)) sectionId = 'home';
      if (sectionId === 'admin' && !isAdminAuthenticated()) { openAdminModal(); return; }
      if (location.hash !== '#' + sectionId) history.pushState(null, '', '#' + sectionId);
      document.querySelectorAll('.page-section').forEach(sec => sec.classList.add('hidden'));
      const target = document.getElementById(`section-${sectionId}`);
      if (target) {
        target.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      // Update active nav link styling
      document.querySelectorAll('.nav-link').forEach(btn => {
        if (btn.dataset.target === sectionId) {
          btn.classList.add('text-choco-900', 'border-gold-500');
          btn.classList.remove('text-choco-700', 'border-transparent');
        } else {
          btn.classList.remove('text-choco-900', 'border-gold-500');
          btn.classList.add('text-choco-700', 'border-transparent');
        }
      });

      if (sectionId === 'admin') {
        renderAdminDashboard();
      }
    }

    function toggleMobileMenu() {
      const menu = document.getElementById('mobile-menu');
      const icon = document.getElementById('mobile-menu-icon');
      const isHidden = menu.classList.contains('hidden');
      menu.classList.toggle('hidden');
      document.querySelector('[aria-controls="mobile-menu"]').setAttribute('aria-expanded', String(isHidden));
      icon.className = isHidden ? 'fa-solid fa-xmark text-lg' : 'fa-solid fa-bars text-lg';
    }

    function filterAndGoProducts(category) {
      activeCategory = category;
      navigateTo('products');
      renderCategoryPills();
      renderCatalogue();
    }

    function showToast(message, type = 'success') {
      const container = document.getElementById('toast-container');
      const toast = document.createElement('div');
      const bgClass = type === 'error' ? 'bg-red-700 text-white' : 'bg-choco-900 text-cream-100 border border-gold-500/50';
      toast.className = `${bgClass} px-4 py-3 rounded-2xl shadow-xl text-xs sm:text-sm font-semibold flex items-center gap-2.5 pointer-events-auto fade-in`;
      toast.innerHTML = `
        <i class="fa-solid ${type === 'error' ? 'fa-circle-exclamation text-red-200' : 'fa-circle-check text-gold-400'}"></i>
        <span>${escapeHTML(message)}</span>
      `;
      container.appendChild(toast);
      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(() => toast.remove(), 300);
      }, 3200);
    }

    function formatLKR(amount) {
      return 'Rs. ' + Number(amount).toLocaleString('en-LK');
    }

    function renderProductMedia(product) {
      if (product.customImage) {
        return `<img src="${escapeHTML(safeImageURL(product.customImage))}" alt="${escapeHTML(product.name)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />`;
      }
      return getProductArtworkSVG(product.visualType || 'danut-4', product.name);
    }

    /*************************************************************************
     * 5. STOREFRONT RENDERING (Branding, Hero, Products, Offers, Policies)
     *************************************************************************/
    function renderAllStorefront() {
      // Brand Logos
      const logoHTML = settings.images.logo
        ? `<img src="${escapeHTML(safeImageURL(settings.images.logo))}" alt="NumNum Bites Logo" class="w-full h-full object-cover" />`
        : getDefaultLogoSVG();

      document.getElementById('nav-logo-container').innerHTML = logoHTML;
      document.getElementById('footer-logo-container').innerHTML = logoHTML;

      // Hero Copy & Artwork
      document.getElementById('hero-heading').textContent = settings.heroHeading;
      document.getElementById('hero-subheading').textContent = settings.heroSubheading;
      document.getElementById('hero-slogan').textContent = settings.heroSlogan;

      const heroWrapper = document.getElementById('hero-image-wrapper');
      heroWrapper.innerHTML = settings.images.hero
        ? `<img src="${escapeHTML(safeImageURL(settings.images.hero))}" alt="NumNum Bites Healthy Snacks" class="w-full h-full object-cover" />`
        : getDefaultHeroArtworkSVG();

      // About Us Artwork
      const aboutWrapper = document.getElementById('about-image-wrapper');
      aboutWrapper.innerHTML = settings.images.about
        ? `<img src="${escapeHTML(safeImageURL(settings.images.about))}" alt="NumNum Bites Story" class="w-full h-full object-cover" />`
        : getProductArtworkSVG('combo1-large', 'NumNum Bites');

      // Category Thumbnails on Home
      document.getElementById('cat-thumb-danut').innerHTML = getProductArtworkSVG('danut-4');
      document.getElementById('cat-thumb-kurakkan').innerHTML = getProductArtworkSVG('kurakkan-4');
      document.getElementById('cat-thumb-hakuru').innerHTML = getProductArtworkSVG('hakuru-4');
      document.getElementById('cat-thumb-chikki').innerHTML = getProductArtworkSVG('chikki-4');
      document.getElementById('cat-thumb-combo').innerHTML = getProductArtworkSVG('combo1-large');

      // Popular Snacks Grid
      const popularGrid = document.getElementById('popular-products-grid');
      const popularItems = products.filter(p => p.popular).slice(0, 4);
      popularGrid.innerHTML = popularItems.map(p => createProductCardHTML(p)).join('');

      // Special Offers Grid
      const offersGrid = document.getElementById('special-offers-grid');
      offersGrid.innerHTML = settings.offers.map((offer, idx) => {
        const isDark = idx === 1;
        return `
          <div class="${isDark ? 'bg-choco-900 text-cream-100 border-choco-800' : 'bg-white text-choco-900 border-beige-200'} p-7 rounded-3xl shadow-soft border flex flex-col justify-between">
            <div>
              <span class="inline-block px-3 py-1 rounded-full ${isDark ? 'bg-gold-500 text-choco-900' : 'bg-beige-100 text-choco-800'} text-[11px] font-bold uppercase tracking-wider mb-3">${escapeHTML(offer.badge)}</span>
              <h3 class="font-brand text-2xl font-bold ${isDark ? 'text-white' : 'text-choco-900'}">${escapeHTML(offer.title)}</h3>
              <p class="text-sm ${isDark ? 'text-beige-200' : 'text-choco-700'} mt-2">${escapeHTML(offer.subtitle)}</p>
            </div>
            <button onclick="navigateTo('products')" class="mt-6 w-fit px-5 py-2.5 rounded-full ${isDark ? 'bg-gold-500 text-choco-900 hover:bg-gold-400' : 'bg-choco-900 text-cream-100 hover:bg-choco-800'} text-xs font-bold transition-colors">
              Shop Offer <i class="fa-solid fa-arrow-right ml-1"></i>
            </button>
          </div>
        `;
      }).join('');

      // Catalogue
      renderCategoryPills();
      renderCatalogue();

      // Policies
      renderPolicies();

      // Contact & Socials
      renderContactAndSocials();

      // Cart Badge
      updateCartUI();
    }

    function createProductCardHTML(product) {
      const qty = cardQuantities[product.id] || 1;
      const waMsg = encodeURIComponent(`Hello NumNum Bites! I would like to order:\n• ${product.name} x ${qty} (${formatLKR(product.price * qty)})`);
      const waLink = `https://wa.me/${settings.whatsappNumber}?text=${waMsg}`;

      return `
        <div class="bg-white rounded-3xl shadow-soft hover:shadow-card border border-beige-200 overflow-hidden flex flex-col justify-between group transition-all duration-300">
          <div>
            <!-- Product Image (Click to view details) -->
            <div onclick="openProductDetailModal('${product.id}')" class="relative aspect-[16/13] bg-beige-100 overflow-hidden cursor-pointer">
              ${renderProductMedia(product)}
              <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold shadow-sm ${product.available ? 'bg-leaf-600 text-white' : 'bg-red-600 text-white'}">
                ${product.available ? 'In Stock' : 'Out of Stock'}
              </span>
              <span class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/90 text-choco-900 text-[10px] font-bold shadow-sm">
                ${escapeHTML(product.category)}
              </span>
            </div>

            <!-- Info -->
            <div class="p-5 pb-3">
              <div class="flex items-start justify-between gap-2">
                <h3 onclick="openProductDetailModal('${product.id}')" class="font-brand text-lg font-bold text-choco-900 hover:text-gold-600 cursor-pointer leading-snug">
                  ${escapeHTML(product.name)}
                </h3>
              </div>
              <div class="font-brand text-xl font-bold text-choco-800 mt-1">${formatLKR(product.price)}</div>
              <p class="text-xs text-choco-600 mt-2 line-clamp-2 leading-relaxed">${escapeHTML(product.description)}</p>
            </div>
          </div>

          <!-- Controls -->
          <div class="p-5 pt-2 space-y-2.5">
            <!-- Quantity Selector -->
            <div class="flex items-center justify-between bg-cream-100 px-3 py-1.5 rounded-2xl border border-beige-200">
              <span class="text-xs font-bold text-choco-700">Quantity:</span>
              <div class="flex items-center gap-2.5">
                <button onclick="changeCardQty('${product.id}', -1)" class="w-7 h-7 rounded-full bg-white hover:bg-beige-200 text-choco-900 font-bold text-sm border border-beige-200 flex items-center justify-center">-</button>
                <span data-qty-id="${product.id}" class="font-bold text-sm text-choco-900 w-5 text-center">${qty}</span>
                <button onclick="changeCardQty('${product.id}', 1)" class="w-7 h-7 rounded-full bg-white hover:bg-beige-200 text-choco-900 font-bold text-sm border border-beige-200 flex items-center justify-center">+</button>
              </div>
            </div>

            <!-- Add to Cart & WhatsApp Order -->
            <div class="grid grid-cols-2 gap-2">
              <button onclick="addToCart('${product.id}')" ${!product.available ? 'disabled' : ''}
                      class="py-2.5 px-3 rounded-xl ${product.available ? 'bg-choco-900 hover:bg-choco-800 text-cream-100' : 'bg-gray-300 text-gray-500 cursor-not-allowed'} font-bold text-xs flex items-center justify-center gap-1.5 transition-colors">
                <i class="fa-solid fa-cart-plus"></i>
                <span>Add to Cart</span>
              </button>

              <a data-wa-id="${product.id}" href="${product.available ? waLink : '#'}" aria-disabled="${!product.available}" tabindex="${product.available ? 0 : -1}" target="_blank" rel="noopener"
                 class="py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#1fb858] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors">
                <i class="fa-brands fa-whatsapp text-sm"></i>
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      `;
    }

    function changeCardQty(productId, delta) {
      const current = cardQuantities[productId] || 1;
      const next = Math.min(99, Math.max(1, current + delta));
      cardQuantities[productId] = next;

      document.querySelectorAll(`[data-qty-id="${productId}"]`).forEach(el => el.textContent = next);

      // Update direct WhatsApp link dynamically
      const product = products.find(p => p.id === productId);
      const links = document.querySelectorAll(`[data-wa-id="${productId}"]`);
      if (product) {
        const waMsg = encodeURIComponent(`Hello NumNum Bites! I would like to order:\n• ${product.name} x ${next} (${formatLKR(product.price * next)})`);
        links.forEach(link => link.href = `https://wa.me/${settings.whatsappNumber}?text=${waMsg}`);
      }
    }

    function renderCategoryPills() {
      const categories = ['All Products', ...new Set(products.map(p => p.category))];
      const container = document.getElementById('category-filters');
      container.innerHTML = categories.map(cat => {
        const isActive = activeCategory === cat;
        return `
          <button data-category="${escapeHTML(cat)}"
                  class="px-4 py-2 rounded-full text-xs font-bold transition-all ${isActive ? 'bg-choco-900 text-cream-100 shadow-sm' : 'bg-cream-100 text-choco-800 hover:bg-beige-200 border border-beige-200'}">
            ${escapeHTML(cat)}
          </button>
        `;
      }).join('');
    }

    function selectCategory(cat) {
      activeCategory = cat;
      renderCategoryPills();
      renderCatalogue();
    }

    function resetFilters() {
      activeCategory = 'All Products';
      document.getElementById('product-search').value = '';
      document.getElementById('product-sort').value = 'default';
      renderCategoryPills();
      renderCatalogue();
    }

    function renderCatalogue() {
      const searchQuery = (document.getElementById('product-search')?.value || '').toLowerCase().trim();
      const sortBy = document.getElementById('product-sort')?.value || 'default';

      let filtered = products.filter(p => {
        const matchesCat = activeCategory === 'All Products' || p.category === activeCategory;
        const matchesSearch = !searchQuery ||
          p.name.toLowerCase().includes(searchQuery) ||
          p.description.toLowerCase().includes(searchQuery) ||
          p.category.toLowerCase().includes(searchQuery);
        return matchesCat && matchesSearch;
      });

      if (sortBy === 'price-asc') {
        filtered.sort((a, b) => a.price - b.price);
      } else if (sortBy === 'price-desc') {
        filtered.sort((a, b) => b.price - a.price);
      } else if (sortBy === 'name-asc') {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
      }

      const grid = document.getElementById('catalogue-grid');
      const emptyState = document.getElementById('catalogue-empty');

      if (filtered.length === 0) {
        grid.innerHTML = '';
        emptyState.classList.remove('hidden');
      } else {
        emptyState.classList.add('hidden');
        grid.innerHTML = filtered.map(p => createProductCardHTML(p)).join('');
      }
    }

    function openProductDetailModal(productId) {
      const p = products.find(item => item.id === productId);
      if (!p) return;
      const qty = cardQuantities[p.id] || 1;
      const waMsg = encodeURIComponent(`Hello NumNum Bites! I would like to order:\n• ${p.name} x ${qty} (${formatLKR(p.price * qty)})`);

      const modal = document.getElementById('product-detail-modal');
      const content = document.getElementById('product-detail-content');

      content.innerHTML = `
        <button onclick="closeProductDetailModal()" class="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/90 text-choco-900 shadow flex items-center justify-center hover:bg-beige-100">
          <i class="fa-solid fa-xmark"></i>
        </button>
        <div class="grid grid-cols-1 md:grid-cols-2">
          <div class="bg-beige-100 aspect-square md:aspect-auto flex items-center justify-center overflow-hidden">
            ${renderProductMedia(p)}
          </div>
          <div class="p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div>
              <div class="flex items-center gap-2 mb-2">
                <span class="px-3 py-1 rounded-full bg-beige-100 text-choco-800 text-xs font-bold">${escapeHTML(p.category)}</span>
                <span class="px-3 py-1 rounded-full text-xs font-bold ${p.available ? 'bg-leaf-600/15 text-leaf-700' : 'bg-red-100 text-red-700'}">
                  ${p.available ? '● Available' : '● Out of Stock'}
                </span>
              </div>
              <h2 class="font-brand text-2xl sm:text-3xl font-bold text-choco-900">${escapeHTML(p.name)}</h2>
              <div class="font-brand text-2xl font-bold text-gold-600 mt-2">${formatLKR(p.price)}</div>
              <p class="text-sm text-choco-700 mt-4 leading-relaxed">${escapeHTML(p.description)}</p>
              <div class="mt-4 p-3.5 rounded-2xl bg-cream-100 border border-beige-200 text-xs text-choco-700 space-y-1">
                <div>Contains peanuts and/or sesame. Ask about allergens before ordering.</div>
                <div>✓ Zero Artificial Preservatives</div>
                <div>✓ Packed Fresh in Eco-Friendly Kraft Box</div>
              </div>
            </div>

            <div class="space-y-3 pt-2">
              <button onclick="addToCart('${p.id}'); closeProductDetailModal();" ${!p.available ? 'disabled' : ''}
                      class="w-full py-3.5 rounded-full bg-choco-900 hover:bg-choco-800 text-cream-100 font-bold text-sm shadow">
                <i class="fa-solid fa-basket-shopping mr-2"></i> Add ${qty} to Basket (${formatLKR(p.price * qty)})
              </button>
              <a href="${p.available ? `https://wa.me/${settings.whatsappNumber}?text=${waMsg}` : '#'}" aria-disabled="${!p.available}" tabindex="${p.available ? 0 : -1}" target="_blank" rel="noopener"
                 class="w-full py-3 rounded-full bg-[#25D366] hover:bg-[#1fb858] text-white font-bold text-sm flex items-center justify-center gap-2">
                <i class="fa-brands fa-whatsapp text-lg"></i> Order Directly via WhatsApp
              </a>
            </div>
          </div>
        </div>
      `;

      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeProductDetailModal() {
      const modal = document.getElementById('product-detail-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function renderPolicies() {
      const renderList = (items) => items.map(item => `
        <li class="flex items-start gap-2">
          <i class="fa-solid fa-circle-check text-leaf-600 mt-1 text-xs shrink-0"></i>
          <span>${escapeHTML(item)}</span>
        </li>
      `).join('');

      document.getElementById('policy-terms-list').innerHTML = renderList(settings.policies.terms);
      document.getElementById('policy-privacy-list').innerHTML = renderList(settings.policies.privacy);
      document.getElementById('policy-delivery-list').innerHTML = renderList(settings.policies.delivery);
    }

    function openPolicyModal(type) {
      const titles = {
        terms: 'Terms & Conditions',
        privacy: 'Privacy Policy',
        delivery: 'Delivery Policy'
      };
      document.getElementById('policy-modal-title').textContent = titles[type];
      const items = settings.policies[type] || [];
      document.getElementById('policy-modal-list').innerHTML = items.map(item => `
        <li class="flex items-start gap-2.5">
          <i class="fa-solid fa-check text-gold-600 mt-1"></i>
          <span>${escapeHTML(item)}</span>
        </li>
      `).join('');
      const modal = document.getElementById('policy-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closePolicyModal() {
      const modal = document.getElementById('policy-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function renderContactAndSocials() {
      document.getElementById('contact-phone-display').textContent = settings.displayPhone;
      document.getElementById('contact-email-display').textContent = settings.email;
      document.getElementById('contact-call-btn').href = `tel:+${settings.whatsappNumber}`;
      document.getElementById('contact-mail-btn').href = `mailto:${settings.email}`;
      document.getElementById('contact-wa-btn').href = `https://wa.me/${settings.whatsappNumber}`;
      document.getElementById('nav-whatsapp-btn').href = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent('Hello NumNum Bites! I would like to place an order.')}`;
      document.getElementById('hero-whatsapp-btn').href = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent('Hello NumNum Bites! I would like to place an order.')}`;

      document.getElementById('footer-phone').textContent = settings.displayPhone;
      document.getElementById('footer-phone').href = `https://wa.me/${settings.whatsappNumber}`;
      document.getElementById('footer-email').textContent = settings.email;
      document.getElementById('footer-email').href = `mailto:${settings.email}`;

      const socialPlatforms = [
        { name: 'Instagram', icon: 'fa-brands fa-instagram', url: settings.socials.instagram },
        { name: 'Facebook', icon: 'fa-brands fa-facebook-f', url: settings.socials.facebook },
        { name: 'YouTube', icon: 'fa-brands fa-youtube', url: settings.socials.youtube },
        { name: 'TikTok', icon: 'fa-brands fa-tiktok', url: settings.socials.tiktok }
      ];

      document.getElementById('contact-socials-grid').innerHTML = socialPlatforms.filter(s => s.url).map(s => `
        <a href="${escapeHTML(safeSocialURL(s.url))}" target="_blank" rel="noopener"
           class="flex items-center gap-2.5 p-3 rounded-2xl bg-choco-800 hover:bg-gold-500 hover:text-choco-900 text-cream-100 text-xs font-bold transition-colors">
          <i class="${s.icon} text-base"></i>
          <span>${s.name} – NumNum Bites</span>
        </a>
      `).join('');

      document.getElementById('footer-social-icons').innerHTML = socialPlatforms.filter(s => s.url).map(s => `
        <a href="${escapeHTML(safeSocialURL(s.url))}" target="_blank" rel="noopener" aria-label="${s.name}"
           class="w-9 h-9 rounded-full bg-choco-900 hover:bg-gold-500 hover:text-choco-900 text-cream-100 flex items-center justify-center transition-colors border border-choco-800">
          <i class="${s.icon} text-sm"></i>
        </a>
      `).join('');
    }

    /*************************************************************************
     * 6. SHOPPING CART & WHATSAPP CHECKOUT
     *************************************************************************/
    function toggleCart(open) {
      const drawer = document.getElementById('cart-drawer');
      if (open) {
        drawer.classList.remove('hidden');
        updateCartUI();
      } else {
        drawer.classList.add('hidden');
      }
    }

    function addToCart(productId) {
      const product = products.find(p => p.id === productId);
      if (!product || !product.available) return;

      const qtyToAdd = cardQuantities[productId] || 1;
      const existing = cart.find(item => item.productId === productId);

      if (existing) {
        existing.qty = Math.min(99, existing.qty + qtyToAdd);
      } else {
        cart.push({ productId, qty: qtyToAdd });
      }

      persistCart();
      updateCartUI();
      showToast(`Added ${qtyToAdd} × ${product.name} to basket!`);
    }

    function updateCartItemQty(productId, delta) {
      const index = cart.findIndex(item => item.productId === productId);
      if (index === -1) return;

      cart[index].qty = Math.min(99, cart[index].qty + delta);
      if (cart[index].qty <= 0) {
        cart.splice(index, 1);
      }
      persistCart();
      updateCartUI();
    }

    function removeCartItem(productId) {
      cart = cart.filter(item => item.productId !== productId);
      persistCart();
      updateCartUI();
    }

    function updateCartUI() {
      const availableItems = normalizeCart(cart, products);
      const totalItems = availableItems.reduce((sum, item) => sum + item.qty, 0);
      document.getElementById('cart-badge').textContent = totalItems;

      const container = document.getElementById('cart-items-container');
      let subtotal = 0;

      if (availableItems.length === 0) {
        container.innerHTML = `
          <div class="text-center py-16 px-4">
            <div class="w-16 h-16 rounded-full bg-beige-100 text-choco-600 flex items-center justify-center text-2xl mx-auto mb-3">
              <i class="fa-solid fa-basket-shopping"></i>
            </div>
            <h3 class="font-brand text-lg font-bold text-choco-900">Your basket is empty</h3>
            <p class="text-xs text-choco-600 mt-1">Add some healthy Danut balls, Kurakkan Laddu, or Combo Boxes!</p>
          </div>
        `;
      } else {
        container.innerHTML = availableItems.map(item => {
          const product = products.find(p => p.id === item.productId);
          if (!product) return '';
          const lineTotal = product.price * item.qty;
          subtotal += lineTotal;

          return `
            <div class="bg-white p-3.5 rounded-2xl border border-beige-200 shadow-xs flex items-center gap-3">
              <div class="w-16 h-16 rounded-xl bg-beige-100 overflow-hidden shrink-0">
                ${renderProductMedia(product)}
              </div>
              <div class="flex-grow min-w-0">
                <h4 class="font-brand font-bold text-sm text-choco-900 truncate">${escapeHTML(product.name)}</h4>
                <div class="text-xs text-choco-600">${formatLKR(product.price)} each</div>
                <div class="flex items-center justify-between mt-2">
                  <div class="flex items-center gap-2 bg-cream-100 px-2 py-0.5 rounded-lg border border-beige-200">
                    <button onclick="updateCartItemQty('${product.id}', -1)" class="text-xs font-bold px-1.5 text-choco-900">-</button>
                    <span class="text-xs font-bold text-choco-900">${item.qty}</span>
                    <button onclick="updateCartItemQty('${product.id}', 1)" class="text-xs font-bold px-1.5 text-choco-900">+</button>
                  </div>
                  <span class="font-bold text-sm text-choco-900">${formatLKR(lineTotal)}</span>
                </div>
              </div>
              <button onclick="removeCartItem('${product.id}')" aria-label="Remove item" class="text-choco-400 hover:text-red-600 p-1.5">
                <i class="fa-solid fa-trash-can text-xs"></i>
              </button>
            </div>
          `;
        }).join('');
      }

      document.getElementById('cart-subtotal').textContent = formatLKR(subtotal);
      document.getElementById('cart-total').textContent = formatLKR(subtotal);
    }

    function checkoutViaWhatsApp() {
      const availableItems = normalizeCart(cart, products);
      updateCartUI();
      if (availableItems.length === 0) {
        showToast('Your basket is empty. Add products before checking out!', 'error');
        return;
      }

      let totalAmount = 0;
      const lines = [
        'Hello *NumNum Bites*! 🌿',
        'I would like to place the following order:',
        ''
      ];

      availableItems.forEach((item, index) => {
        const p = products.find(prod => prod.id === item.productId);
        if (p) {
          const itemTotal = p.price * item.qty;
          totalAmount += itemTotal;
          lines.push(`${index + 1}. *${p.name}*`);
          lines.push(`   Qty: ${item.qty} × ${formatLKR(p.price)} = *${formatLKR(itemTotal)}*`);
        }
      });

      lines.push('');
      lines.push(`*Total Order Amount: ${formatLKR(totalAmount)}*`);
      lines.push('');
      lines.push('Please share bank deposit details & delivery charges. Thank you!');

      const encodedMessage = encodeURIComponent(lines.join('\n'));
      const whatsappURL = `https://wa.me/${settings.whatsappNumber}?text=${encodedMessage}`;
      window.open(whatsappURL, '_blank', 'noopener');
    }

    /*************************************************************************
     * 7. CONTACT FORM HANDLERS
     *************************************************************************/
    function handleContactSubmit(e) {
      e.preventDefault();
      const { name, phone, email, message } = contactValues();
      const body = `Name: ${name}\nPhone: ${phone}\nEmail: ${email}\n\n${message}`;
      window.location.href = `mailto:${settings.email}?subject=${encodeURIComponent('NumNum Bites enquiry — ' + name)}&body=${encodeURIComponent(body)}`;
      showToast('Email draft opened. Send it from your email app.');
    }

    function sendContactViaWhatsApp() {
      if (!document.getElementById('contact-form').reportValidity()) return;
      const { name, phone, email, message } = contactValues();
      const body = `Hello NumNum Bites!\nName: ${name}\nPhone: ${phone}\n${email ? 'Email: ' + email + '\n' : ''}Message: ${message}`;
      window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(body)}`, '_blank', 'noopener,noreferrer');
      showToast('Review and send your message in WhatsApp.');
    }
    function contactValues() {
      return Object.fromEntries(['name', 'phone', 'email', 'message'].map(key => [key, document.getElementById('contact-' + key).value.trim()]));
    }

    /*************************************************************************
     * 8. ADMIN AUTHENTICATION & DASHBOARD MANAGEMENT
     *************************************************************************/
    function isAdminAuthenticated() { return cloud.isOwner(); }

    function openAdminModal() {
      if (isAdminAuthenticated()) {
        navigateTo('admin');
        return;
      }
      const modal = document.getElementById('admin-login-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeAdminModal() {
      const modal = document.getElementById('admin-login-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    async function handleAdminLogin(e) {
      e.preventDefault();
      const submit = e.target.querySelector('[type="submit"]');
      submit.disabled = true;
      try {
        await cloud.login(document.getElementById('admin-login-pass').value);
        await refreshCloudStore({ quiet: true, required: true });
        document.getElementById('admin-login-pass').value = '';
        closeAdminModal();
        navigateTo('admin');
        showToast('Signed in as store owner.');
      } catch (error) { showToast(friendlyError(error), 'error'); }
      finally { submit.disabled = false; }
    }

    async function adminLogout() {
      try {
        await cloud.logout();
        activityLog = [];
        navigateTo('home');
        showToast('Signed out.');
      } catch (error) { showToast(friendlyError(error), 'error'); }
    }

    function switchAdminTab(tabName) {
      document.querySelectorAll('.admin-tab-panel').forEach(panel => panel.classList.add('hidden'));
      document.getElementById(`admin-tab-${tabName}`).classList.remove('hidden');

      document.querySelectorAll('.admin-tab-btn').forEach(btn => {
        if (btn.dataset.tab === tabName) {
          btn.classList.add('bg-choco-900', 'text-cream-100');
          btn.classList.remove('text-choco-800', 'hover:bg-beige-100');
        } else {
          btn.classList.remove('bg-choco-900', 'text-cream-100');
          btn.classList.add('text-choco-800', 'hover:bg-beige-100');
        }
      });
    }

    function renderAdminDashboard() {
      if (!isAdminAuthenticated()) {
        navigateTo('home');
        openAdminModal();
        return;
      }

      // Update Stats
      document.getElementById('stat-total-products').textContent = products.length;
      document.getElementById('stat-total-categories').textContent = new Set(products.map(p => p.category)).size;
      document.getElementById('stat-available-products').textContent = products.filter(p => p.available).length;
      const customImgCount = products.filter(p => p.customImage).length +
        (settings.images.logo ? 1 : 0) +
        (settings.images.hero ? 1 : 0) +
        (settings.images.about ? 1 : 0);
      document.getElementById('stat-custom-images').textContent = customImgCount;

      // Render Admin Products List
      const adminList = document.getElementById('admin-products-list');
      adminList.innerHTML = products.map(p => `
        <div class="bg-white rounded-3xl p-4 shadow-soft border border-beige-200 flex flex-col justify-between gap-4">
          <div class="flex gap-4 items-center">
            <div class="w-20 h-20 rounded-2xl bg-beige-100 overflow-hidden shrink-0 border border-beige-200">
              ${renderProductMedia(p)}
            </div>
            <div class="min-w-0 flex-grow">
              <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-beige-100 text-choco-800">${escapeHTML(p.category)}</span>
              <h3 class="font-brand font-bold text-base text-choco-900 truncate mt-1">${escapeHTML(p.name)}</h3>
              <div class="font-bold text-sm text-gold-600">${formatLKR(p.price)}</div>
              <span class="text-[11px] font-semibold ${p.available ? 'text-leaf-600' : 'text-red-600'}">
                ${p.available ? '● In Stock' : '● Out of Stock'}
              </span>
            </div>
          </div>

          <div class="flex items-center gap-2 pt-2 border-t border-beige-100">
            <button onclick="openProductEditorModal('${p.id}')" class="flex-1 py-2 px-3 rounded-xl bg-choco-900 hover:bg-choco-800 text-cream-100 text-xs font-bold">
              <i class="fa-solid fa-pen mr-1"></i> Edit / Photo
            </button>
            <button onclick="toggleProductAvailability('${p.id}')" class="py-2 px-3 rounded-xl bg-beige-100 hover:bg-beige-200 text-choco-900 text-xs font-bold" title="Toggle Stock">
              <i class="fa-solid fa-rotate"></i>
            </button>
            <button onclick="deleteProduct('${p.id}')" class="py-2 px-3 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold" title="Delete Product">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </div>
      `).join('');

      // Render Image Manager Previews
      document.getElementById('admin-preview-logo').innerHTML = settings.images.logo
        ? `<img src="${escapeHTML(safeImageURL(settings.images.logo))}" class="w-full h-full object-cover" />`
        : getDefaultLogoSVG();

      document.getElementById('admin-preview-hero').innerHTML = settings.images.hero
        ? `<img src="${escapeHTML(safeImageURL(settings.images.hero))}" class="w-full h-full object-cover" />`
        : getDefaultHeroArtworkSVG();

      document.getElementById('admin-preview-about').innerHTML = settings.images.about
        ? `<img src="${escapeHTML(safeImageURL(settings.images.about))}" class="w-full h-full object-cover" />`
        : getProductArtworkSVG('combo1-large');

      // Populate Content Settings Form
      document.getElementById('edit-hero-heading').value = settings.heroHeading;
      document.getElementById('edit-hero-slogan').value = settings.heroSlogan;
      document.getElementById('edit-hero-subheading').value = settings.heroSubheading;
      document.getElementById('edit-whatsapp-num').value = settings.whatsappNumber;
      document.getElementById('edit-business-email').value = settings.email;
      document.getElementById('edit-social-instagram').value = settings.socials.instagram;
      document.getElementById('edit-social-facebook').value = settings.socials.facebook;
      document.getElementById('edit-social-youtube').value = settings.socials.youtube;
      document.getElementById('edit-social-tiktok').value = settings.socials.tiktok;

      document.getElementById('admin-offers-editor').innerHTML = settings.offers.map((offer, i) => `
        <div class="p-4 rounded-2xl bg-cream-100 border border-beige-200 space-y-2">
          <span class="text-[11px] font-bold uppercase text-gold-600">Offer Card ${i + 1}</span>
          <input type="text" id="offer-badge-${i}" value="${escapeHTML(offer.badge)}" placeholder="Badge" class="w-full px-3 py-2 rounded-xl bg-white border border-beige-200 text-xs font-bold" />
          <input type="text" id="offer-title-${i}" value="${escapeHTML(offer.title)}" placeholder="Offer Title" class="w-full px-3 py-2 rounded-xl bg-white border border-beige-200 text-xs" />
          <textarea id="offer-sub-${i}" rows="2" placeholder="Subtitle" class="w-full px-3 py-2 rounded-xl bg-white border border-beige-200 text-xs">${escapeHTML(offer.subtitle)}</textarea>
        </div>
      `).join('');

      // Render Activity Log
      document.getElementById('admin-activity-log').innerHTML = activityLog.map(entry => `
        <li class="p-2.5 rounded-xl bg-cream-100 border border-beige-200 flex justify-between gap-2">
          <span>${escapeHTML(entry.text)}</span>
          <span class="text-[10px] text-choco-500 shrink-0">${escapeHTML(entry.time)}</span>
        </li>
      `).join('');
    }

    // Compress & convert uploaded image to optimized Data URL for persistent storage
    function compressImageFile(file, maxWidth = 900, callback) {
      if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
        showToast('Choose a JPG, PNG or WebP image smaller than 8 MB.', 'error'); return;
      }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onerror = () => { URL.revokeObjectURL(url); showToast('This image could not be read.', 'error'); };
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        callback(canvas.toDataURL('image/webp', .8));
      };
      img.src = url;
    }

    function handleSiteImageUpload(event, targetKey) {
      const file = event.target.files[0];
      if (!file || !isAdminAuthenticated()) return;
      compressImageFile(file, targetKey === 'logo' ? 400 : 1200, dataUrl => runMutation(async () => {
        settings.images[targetKey] = dataUrl;
        await persistStore();
        logActivity(`Updated ${targetKey} image.`);
        renderAllStorefront(); renderAdminDashboard();
        showToast('Image published.');
      }));
    }

    async function resetSiteImage(targetKey) {
      settings.images[targetKey] = '';
      await persistStore();
      logActivity(`Restored default ${targetKey} artwork.`);
      renderAllStorefront();
      renderAdminDashboard();
      showToast(`Default ${targetKey} artwork restored.`);
    }

    // Product Add / Edit Modal
    function openProductEditorModal(productId = null) {
      pendingProductImageBase64 = null;
      const modal = document.getElementById('product-editor-modal');
      const titleEl = document.getElementById('product-editor-title');

      if (productId) {
        const p = products.find(item => item.id === productId);
        if (!p) return;
        titleEl.textContent = 'Edit Product';
        document.getElementById('prod-edit-id').value = p.id;
        document.getElementById('prod-edit-name').value = p.name;
        document.getElementById('prod-edit-price').value = p.price;
        document.getElementById('prod-edit-category').value = p.category;
        document.getElementById('prod-edit-available').value = String(p.available);
        document.getElementById('prod-edit-desc').value = p.description;
        document.getElementById('prod-edit-popular').checked = Boolean(p.popular);
        pendingProductImageBase64 = p.customImage || '';
        document.getElementById('prod-edit-img-preview').innerHTML = renderProductMedia(p);
      } else {
        titleEl.textContent = 'Add New Product';
        document.getElementById('prod-edit-id').value = '';
        document.getElementById('prod-edit-name').value = '';
        document.getElementById('prod-edit-price').value = '';
        document.getElementById('prod-edit-category').value = 'Danut';
        document.getElementById('prod-edit-available').value = 'true';
        document.getElementById('prod-edit-desc').value = '';
        document.getElementById('prod-edit-popular').checked = false;
        pendingProductImageBase64 = '';
        document.getElementById('prod-edit-img-preview').innerHTML = getProductArtworkSVG('danut-4');
      }

      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeProductEditorModal() {
      const modal = document.getElementById('product-editor-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function handleProductPhotoPreview(event) {
      const file = event.target.files[0];
      if (!file) return;
      compressImageFile(file, 800, (dataUrl) => {
        pendingProductImageBase64 = dataUrl;
        document.getElementById('prod-edit-img-preview').innerHTML = `<img src="${dataUrl}" class="w-full h-full object-cover" />`;
        showToast('Photo loaded! Click "Save Product" to publish.');
      });
    }

    function clearProductUploadedPhoto() {
      pendingProductImageBase64 = '';
      document.getElementById('prod-edit-img-preview').innerHTML = getProductArtworkSVG('danut-4');
      showToast('Switched to default kraft box artwork.');
    }

    async function saveProductForm(e) {
      e.preventDefault();
      const id = document.getElementById('prod-edit-id').value;
      const name = document.getElementById('prod-edit-name').value.trim();
      const price = Number(document.getElementById('prod-edit-price').value);
      const category = document.getElementById('prod-edit-category').value.trim();
      const available = document.getElementById('prod-edit-available').value === 'true';
      const description = document.getElementById('prod-edit-desc').value.trim();
      const popular = document.getElementById('prod-edit-popular').checked;
      validateProduct({ id: id || 'new-product', name, price, category, description, available, popular, customImage: pendingProductImageBase64 || '', visualType: 'danut-4' });

      if (id) {
        const idx = products.findIndex(p => p.id === id);
        if (idx !== -1) {
          products[idx] = {
            ...products[idx],
            name,
            price,
            category,
            available,
            description,
            popular,
            customImage: pendingProductImageBase64 !== null ? pendingProductImageBase64 : products[idx].customImage
          };
          logActivity(`Updated product: ${name} (${formatLKR(price)})`);
        }
      } else {
        const newProd = {
          id: 'prod-' + Date.now(),
          name,
          price,
          category,
          available,
          description,
          popular,
          visualType: category.toLowerCase().includes('combo') ? 'combo1-small' : 'danut-4',
          customImage: pendingProductImageBase64 || ''
        };
        products.push(newProd);
        logActivity(`Added new product: ${name} (${formatLKR(price)})`);
      }

      await persistStore();
      closeProductEditorModal();
      renderAllStorefront();
      renderAdminDashboard();
      showToast(`Saved "${name}" successfully!`);
    }

    async function toggleProductAvailability(productId) {
      const p = products.find(item => item.id === productId);
      if (!p) return;
      p.available = !p.available;
      await persistStore();
      logActivity(`Marked ${p.name} as ${p.available ? 'In Stock' : 'Out of Stock'}`);
      renderAllStorefront();
      renderAdminDashboard();
      showToast(`${p.name} is now ${p.available ? 'In Stock' : 'Out of Stock'}.`);
    }

    async function deleteProduct(productId) {
      const p = products.find(item => item.id === productId);
      if (!p || !confirm(`Delete ${p.name}? This removes it from the shared catalogue.`)) return;
      products = products.filter(item => item.id !== productId);
      await persistStore();
      logActivity(`Deleted product: ${p.name}`);
      renderAllStorefront();
      renderAdminDashboard();
      showToast(`Removed "${p.name}" from catalogue.`);
    }

    async function saveSiteSettings(e) {
      e.preventDefault();
      settings.heroHeading = document.getElementById('edit-hero-heading').value.trim();
      settings.heroSlogan = document.getElementById('edit-hero-slogan').value.trim();
      settings.heroSubheading = document.getElementById('edit-hero-subheading').value.trim();
      settings.whatsappNumber = document.getElementById('edit-whatsapp-num').value.replace(/\D/g, '') || '94782083633';
      settings.email = document.getElementById('edit-business-email').value.trim();
      settings.socials.instagram = document.getElementById('edit-social-instagram').value.trim();
      settings.socials.facebook = document.getElementById('edit-social-facebook').value.trim();
      settings.socials.youtube = document.getElementById('edit-social-youtube').value.trim();
      settings.socials.tiktok = document.getElementById('edit-social-tiktok').value.trim();

      settings.displayPhone = '+' + settings.whatsappNumber;
      validateSettings(settings);
      settings.offers = settings.offers.map((offer, i) => ({
        ...offer,
        badge: document.getElementById(`offer-badge-${i}`).value.trim(),
        title: document.getElementById(`offer-title-${i}`).value.trim(),
        subtitle: document.getElementById(`offer-sub-${i}`).value.trim()
      }));

      await persistStore();
      logActivity('Updated homepage headings, contact info & special offers.');
      renderAllStorefront();
      showToast('Site settings & offers saved live!');
    }


let saving = false;
async function persistStore() {
  const saved = await cloud.save({products, settings});
  products = saved.products; settings = saved.settings;
}
async function runMutation(action) {
  if (saving) return;
  if (!cloud.isOwner()) { showToast('Sign in as the store owner to make changes.', 'error'); return; }
  const before = structuredClone({products,settings,activityLog});
  saving = true;
  const section = document.getElementById('section-admin');
  section.setAttribute('aria-busy','true');
  try { await action(); }
  catch (error) {
    ({products,settings,activityLog} = before);
    renderAllStorefront();
    if (cloud.isOwner()) renderAdminDashboard();
    showToast(friendlyError(error),'error');
  } finally { saving = false; section.removeAttribute('aria-busy'); }
}
async function refreshCloudStore({ quiet = false, required = false } = {}) {
  if (saving) return;
  try {
    const state = await cloud.load();
    if (state) { products = state.products; settings = state.settings; }
    renderAllStorefront();
    if (cloud.isOwner()) renderAdminDashboard();
    if (!state && !quiet) showToast('Showing the original product catalogue. No published owner edits were found.');
  } catch (error) {
    if (required) throw error;
    if (!quiet) showToast(friendlyError(error), 'error');
  }
}
function updateConnectionStatus(text) {
  for (const id of ['cloud-status','backend-status']) document.getElementById(id).textContent = text;
}
// Inline controls are retained from the original storefront; module exports are explicit.
Object.assign(window, { navigateTo,toggleMobileMenu,filterAndGoProducts,resetFilters,renderCatalogue,selectCategory,
  changeCardQty,openProductDetailModal,closeProductDetailModal,openPolicyModal,closePolicyModal,
  toggleCart,addToCart,updateCartItemQty,removeCartItem,checkoutViaWhatsApp,handleContactSubmit,sendContactViaWhatsApp,
  openAdminModal,closeAdminModal,handleAdminLogin,adminLogout,switchAdminTab,openProductEditorModal,closeProductEditorModal,
  handleProductPhotoPreview,clearProductUploadedPhoto,handleSiteImageUpload,refreshCloudStore,
  saveProductForm: e => { e.preventDefault(); return runMutation(() => saveProductForm(e)); },
  saveSiteSettings: e => { e.preventDefault(); return runMutation(() => saveSiteSettings(e)); },
  toggleProductAvailability: id => runMutation(() => toggleProductAvailability(id)),
  deleteProduct: id => runMutation(() => deleteProduct(id)),
  resetSiteImage: key => runMutation(() => resetSiteImage(key))
});
document.addEventListener('click', event => {
  const category = event.target.closest('[data-category]');
  if (category) selectCategory(category.dataset.category);
});
window.addEventListener('popstate', () => navigateTo(location.hash.slice(1) || 'home'));
// Focus containment, Escape dismissal, and focus restoration for dialogs and basket.
const dialogIds = ['product-detail-modal','policy-modal','admin-login-modal','product-editor-modal','cart-drawer'];
const previousFocus = new Map();
let activeDialog = null;
new MutationObserver(() => {
  const next = [...dialogIds].reverse().map(id => document.getElementById(id)).find(el => !el.classList.contains('hidden'));
  document.body.classList.toggle('modal-open',!!next);
  if (next === activeDialog) return;
  if (activeDialog && !next) previousFocus.get(activeDialog.id)?.focus();
  if (next) {
    previousFocus.set(next.id,document.activeElement);
    next.querySelector('input, button, [href], [tabindex="0"]')?.focus();
  }
  activeDialog = next;
}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});
document.addEventListener('keydown', event => {
  if (!activeDialog) return;
  if (event.key === 'Escape') {
    ({'product-detail-modal':closeProductDetailModal,'policy-modal':closePolicyModal,'admin-login-modal':closeAdminModal,'product-editor-modal':closeProductEditorModal,'cart-drawer':() => toggleCart(false)})[activeDialog.id]();
  }
  if (event.key === 'Tab') {
    const elements = [...activeDialog.querySelectorAll('a[href]:not([aria-disabled="true"]),button:not(:disabled),input,textarea,select,[tabindex="0"]')].filter(el => el.getClientRects().length);
    const first = elements[0], last = elements.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }
});
loadAppState();
renderAllStorefront();
const initialSection = location.hash.slice(1) || 'home';
if (initialSection !== 'admin') navigateTo(initialSection);
try {
  await refreshCloudStore({ quiet: true, required: true });
  const configured = await cloud.initialize(isOwner => {
    if (!isOwner && !document.getElementById('section-admin').classList.contains('hidden')) navigateTo('home');
  });
  updateConnectionStatus(configured ? 'Store updates online' : 'Owner sign-in is awaiting setup.');
} catch (error) {
  updateConnectionStatus('Store updates are temporarily unavailable.');
}
if (initialSection === 'admin') navigateTo('admin');
