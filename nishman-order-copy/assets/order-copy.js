/* Nishman Order Copy — uses only the order details already visible in wp-admin. */
(function () {
    'use strict';

    function start() {
        var root = document.getElementById('order_data');
        if (!root || root.dataset.nmocReady) { return; }
        root.dataset.nmocReady = '1';
        var items = document.getElementById('woocommerce-order-items');

        var status = document.createElement('div');
        status.className = 'nmoc-status';
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        status.setAttribute('aria-atomic', 'true');
        root.appendChild(status);
        var statusTimer;

        function normalize(text) {
            return String(text || '').replace(/\s+/g, ' ').trim();
        }

        function field(id) {
            var input = root.querySelector('#_' + id);
            return input ? normalize(input.value) : '';
        }

        function column(type) {
            var input = root.querySelector('#_' + type + (type === 'billing' ? '_first_name' : '_address_1'));
            return input ? input.closest('.order_data_column') : root.querySelector('.order_data_column_' + type);
        }

        function button(label) {
            var control = document.createElement('button');
            control.type = 'button';
            control.className = 'nmoc-copy';
            control.title = 'Kopiraj: ' + label;
            control.setAttribute('aria-label', control.title);
            ['copy', 'check'].forEach(function (kind) {
                var icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                icon.setAttribute('viewBox', '0 0 24 24');
                icon.setAttribute('class', 'nmoc-icon nmoc-icon-' + kind);
                icon.setAttribute('aria-hidden', 'true');
                icon.setAttribute('focusable', 'false');
                var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                path.setAttribute('d', kind === 'copy' ? 'M9 5V3h12v12h-2M3 9h12v12H3Z' : 'M5 12l4 4L19 6');
                icon.appendChild(path);
                control.appendChild(icon);
            });
            return control;
        }

        function wrap(nodes, label, copyText) {
            if (!nodes.length || nodes.some(function (node) {
                return node.nodeType === 1 && node.classList.contains('nmoc-line');
            })) { return; }
            var row = document.createElement('span');
            row.className = 'nmoc-line';
            var value = document.createElement('span');
            value.className = 'nmoc-value';
            nodes[0].parentNode.insertBefore(row, nodes[0]);
            nodes.forEach(function (node) { value.appendChild(node); });
            row.appendChild(value);
            var control = button(label);
            if (copyText !== undefined) { control.dataset.nmocText = copyText; }
            row.appendChild(control);
        }

        function addressLines(col, match) {
            var address = col && col.querySelector('.address');
            var paragraph = address && address.querySelector(':scope > p');
            if (!paragraph || paragraph.matches('.none_set, .order_note')) { return; }
            var groups = [[]];
            Array.from(paragraph.childNodes).forEach(function (node) {
                if (node.nodeName === 'BR') { groups.push([]); }
                else { groups[groups.length - 1].push(node); }
            });
            groups.forEach(function (nodes) {
                var text = normalize(nodes.map(function (node) { return node.textContent; }).join(''));
                var label = text && match(text);
                if (label) {
                    wrap(nodes, typeof label === 'string' ? label : label.label, label.text);
                }
            });
        }

        function decorateTotal() {
            if (!items) { return; }
            // Core's first totals table ends with Order Total. Do not depend on
            // translated labels, nor target Paid / Refund / Net Payment tables.
            var table = items.querySelector('.wc-order-totals-items > table.wc-order-totals');
            var row = table && table.rows[table.rows.length - 1];
            var label = row && row.querySelector('td.label');
            if (!label || !row.querySelector('td.total .woocommerce-Price-amount') || label.querySelector('.nmoc-total-copy')) { return; }
            var control = button('Ukupni iznos');
            control.classList.add('nmoc-total-copy');
            label.insertBefore(control, label.firstChild);
        }

        function totalText(control) {
            var amount = control.closest('tr').querySelector('td.total .woocommerce-Price-amount');
            if (!amount) { return ''; }
            var number = amount.cloneNode(true);
            number.querySelectorAll('.woocommerce-Price-currencySymbol').forEach(function (symbol) { symbol.remove(); });
            // Preserve the displayed decimal/thousands separators, without €,
            // labels, nonbreaking spaces, or floating point conversion.
            return number.textContent.replace(/[^0-9.,+\-]/g, '');
        }

        function decorate() {
            observer.disconnect();
            var billing = column('billing');
            var name = normalize(field('billing_first_name') + ' ' + field('billing_last_name'));
            addressLines(billing, function (text) {
                return name && text === name ? 'Ime i prezime' : '';
            });
            if (billing) {
                billing.querySelectorAll('.address a[href^="mailto:"], .address a[href^="tel:"]').forEach(function (link) {
                    if (!link.closest('.nmoc-line') && normalize(link.textContent)) {
                        wrap([link], link.getAttribute('href').indexOf('mailto:') === 0 ? 'E-mail' : 'Telefon');
                    }
                });
            }

            var street = field('shipping_address_1');
            var extra = field('shipping_address_2');
            var city = field('shipping_city');
            var postcode = field('shipping_postcode');
            addressLines(column('shipping'), function (text) {
                if ((street && text === street) || (extra && text === extra)) { return 'Adresa dostave'; }
                if (city && postcode && (text === postcode + ' ' + city || text === city + ' ' + postcode)) {
                    return { label: 'Poštanski broj', text: postcode };
                }
                if (postcode && text === postcode) { return 'Poštanski broj'; }
                return '';
            });
            decorateTotal();
            observer.observe(root, { childList: true, subtree: true, characterData: true });
            if (items) { observer.observe(items, { childList: true, subtree: true, characterData: true }); }
        }

        function fallbackCopy(text) {
            var focused = document.activeElement;
            var selection = window.getSelection();
            var ranges = [];
            if (selection) {
                for (var i = 0; i < selection.rangeCount; i++) { ranges.push(selection.getRangeAt(i).cloneRange()); }
            }
            var area = document.createElement('textarea');
            area.className = 'nmoc-fallback';
            area.value = text;
            area.readOnly = true;
            area.setAttribute('aria-label', 'Tekst za kopiranje');
            document.body.appendChild(area);
            try {
                area.focus({ preventScroll: true });
                area.select();
                area.setSelectionRange(0, text.length);
                if (!document.execCommand('copy')) { throw new Error('Clipboard unavailable'); }
            } finally {
                area.remove();
                if (focused && typeof focused.focus === 'function') { focused.focus({ preventScroll: true }); }
                if (selection) {
                    selection.removeAllRanges();
                    ranges.forEach(function (range) { selection.addRange(range); });
                }
            }
        }

        async function copy(text) {
            if (window.isSecureContext && navigator.clipboard && navigator.clipboard.writeText) {
                try { await navigator.clipboard.writeText(text); return; } catch (error) { /* Try legacy clipboard. */ }
            }
            fallbackCopy(text);
        }

        document.addEventListener('click', async function (event) {
            var control = event.target.closest('.nmoc-copy');
            if (!control || !(root.contains(control) || (items && items.contains(control)))) { return; }
            event.preventDefault();
            event.stopPropagation();
            if (control.getAttribute('aria-busy') === 'true') { return; }
            var text = control.classList.contains('nmoc-total-copy') ? totalText(control) :
                (control.dataset.nmocText !== undefined ? control.dataset.nmocText : control.closest('.nmoc-line').querySelector('.nmoc-value').textContent.trim());
            if (!text) { return; }
            var title = control.getAttribute('aria-label');
            control.setAttribute('aria-busy', 'true');
            clearTimeout(control.nmocTimer);
            control.classList.remove('is-copied', 'is-error');
            clearTimeout(statusTimer);
            status.textContent = '';
            try {
                await copy(text);
                control.classList.add('is-copied');
                control.title = 'Kopirano';
                status.textContent = 'Kopirano.';
            } catch (error) {
                control.classList.add('is-error');
                control.title = 'Kopiranje nije uspjelo';
                status.textContent = 'Nije moguće kopirati. Označi tekst i pritisni Ctrl+C (Mac: Cmd+C).';
            } finally {
                control.removeAttribute('aria-busy');
                control.nmocTimer = window.setTimeout(function () {
                    control.classList.remove('is-copied', 'is-error');
                    control.title = title;
                }, 1800);
                statusTimer = window.setTimeout(function () { status.textContent = ''; }, 4000);
            }
        });

        var observer = new MutationObserver(decorate);
        decorate();
    }

    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); }
    else { start(); }
})();
