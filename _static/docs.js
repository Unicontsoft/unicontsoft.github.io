// Ctrl K goes to the home page's search or to the menu's field, never to the theme's search
window.addEventListener("keydown", function (e) {
    if (!/^k$/i.test(e.key) || e.shiftKey || e.altKey || !(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    var q = document.querySelector(".hm-search input") || document.querySelector(".side-search input");
    if (q && q.offsetParent) { q.focus(); q.select(); }
}, true);

document.addEventListener("DOMContentLoaded", function () {
    // the theme's tooltips in Bulgarian (also after Bootstrap has moved the title to data-bs-original-title)
    var tips = { "Toggle primary sidebar": "Меню", "light/dark": "Светла / тъмна тема", "Permalink to this heading": "Линк към този раздел" };
    document.querySelectorAll("[title], [data-bs-original-title], [aria-label]").forEach(function (e) {
        ["title", "data-bs-original-title", "aria-label"].forEach(function (k) {
            var v = e.getAttribute(k);
            if (v && tips[v]) e.setAttribute(k, tips[v]);
        });
    });

    // the theme button's tooltip says which mode is on
    var modes = { light: "Тема: светла", dark: "Тема: тъмна", auto: "Тема: като на устройството" };
    function modeTip() {
        var t = modes[document.documentElement.dataset.mode] || modes.auto;
        document.querySelectorAll(".theme-switch-button").forEach(function (b) {
            b.setAttribute("title", t);
            b.setAttribute("data-bs-original-title", t);
            b.setAttribute("aria-label", t);
        });
    }
    modeTip();
    new MutationObserver(modeTip).observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });

    // no "Нагоре" link at the top of a page
    var first = document.querySelector(".bd-article > p:first-child");
    if (first && first.textContent.trim() === "Нагоре") first.remove();

    // Pictures: open over the page, close with X, a click outside or Esc
    var box;
    function open(src, alt) {
        if (!box) {
            box = document.createElement("dialog");
            box.className = "img-box";
            box.innerHTML = '<button type="button" class="img-box-x" aria-label="Затвори">&times;</button><img alt="">';
            box.addEventListener("click", function (e) {
                if (e.target !== box.querySelector("img")) box.close();
            });
            document.body.appendChild(box);
        }
        var img = box.querySelector("img");
        img.src = src;
        img.alt = alt || "";
        box.showModal();
    }
    document.addEventListener("click", function (e) {
        var a = e.target.closest(".bd-article a.image-reference, .bd-article a[href*='_images/']");
        if (!a || !a.querySelector("img") || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        open(a.href, a.querySelector("img").alt);
    });

    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text) e.textContent = text;
        return e;
    }
    function icon(name) { return el("i", "fa-solid " + name); }

    // search field at the top of the menu: it only filters the menu
    var nav = document.querySelector("nav.bd-links");
    if (nav) {
        var s = el("div", "side-search");
        s.setAttribute("role", "search");
        var q = el("input");
        q.type = "search"; q.placeholder = "Търсене…"; q.autocomplete = "off";
        q.setAttribute("aria-label", "Търсене в менюто");
        s.append(icon("fa-magnifying-glass"), q, el("kbd", "", "Ctrl K"));
        s.addEventListener("click", function () { q.focus(); });
        nav.parentNode.insertBefore(s, nav);

        // typing filters the menu to the pages whose titles match
        var hint = el("p", "f-hint"), items = [].slice.call(nav.querySelectorAll("li")).reverse();   // children first
        s.after(hint);
        function low(t) { return t.toLocaleLowerCase("bg"); }
        function mark(a, word) {
            var walk = document.createTreeWalker(a, NodeFilter.SHOW_TEXT), t;
            while ((t = walk.nextNode())) {
                var i = low(t.data).indexOf(word);
                if (i < 0) continue;
                var hit = t.splitText(i), m = el("mark", "f-mark");
                hit.splitText(word.length);
                hit.replaceWith(m);
                m.appendChild(hit);
                return;
            }
        }
        function filter() {
            var word = low(q.value.trim());
            nav.querySelectorAll("mark.f-mark").forEach(function (m) { var p = m.parentNode; m.replaceWith(m.textContent); p.normalize(); });
            nav.querySelectorAll(".f-hit, .f-miss").forEach(function (e) { e.classList.remove("f-hit", "f-miss"); });
            nav.classList.toggle("is-filtering", word.length >= 2);
            hint.textContent = "";
            if (word.length < 2) return;
            var found = 0;
            items.forEach(function (li) {
                var a = li.querySelector(":scope > a"), self = a && low(a.textContent).indexOf(word) >= 0;
                if (self) { mark(a, word); found++; }
                li.classList.add(self || li.querySelector(":scope li.f-hit") ? "f-hit" : "f-miss");
            });
            nav.querySelectorAll("p.caption").forEach(function (p) {
                var ul = p.nextElementSibling;
                if (ul && !ul.querySelector(".f-hit")) { p.classList.add("f-miss"); ul.classList.add("f-miss"); }
            });
            hint.textContent = found ? "" : "Няма страници с това име.";
        }
        q.addEventListener("input", filter);
        q.addEventListener("keydown", function (e) {
            if (e.key === "Escape") { q.value = ""; filter(); q.blur(); }
        });
    }

    // group titles: an icon per product
    var icons = { "Документация": "fa-book-open", "Dreem ERP": "fa-building", "Dreem POS": "fa-cash-register",
                  "Dreem Mobile": "fa-mobile-screen", "Dreem Personal": "fa-user" };
    document.querySelectorAll("nav.bd-links p.caption").forEach(function (p) {
        var t = p.textContent, ico = "fa-book-open";
        Object.keys(icons).forEach(function (k) { if (t.indexOf(k) >= 0) ico = icons[k]; });
        var box = el("span", "cap-ico");
        box.appendChild(icon(ico));
        p.insertBefore(box, p.firstChild);
    });

    // bar over the page: home › group › page
    var start = document.querySelector(".bd-header-article .header-article-items__start");
    var cur = document.querySelector("nav.bd-links a.current[href='#']");
    var top = cur && cur.closest("li.toctree-l1");
    if (start && top) {
        var crumbs = el("div", "crumbs header-article-item");
        var opts = document.getElementById("documentation_options");
        var home = el("a", "home");
        home.href = (opts ? opts.getAttribute("data-url_root") || "" : "") + "index.html";
        home.title = "Начало на документацията";
        home.setAttribute("aria-label", home.title);
        home.appendChild(icon("fa-house"));
        crumbs.append(home, el("i", "fa-solid fa-chevron-right home-sep"));
        var cap = top.parentElement.previousElementSibling;   // the group title of this page
        if (cap && cap.matches("p.caption")) crumbs.append(el("span", "", cap.textContent.trim()), icon("fa-chevron-right"));
        var here = el("span", "here", cur.textContent.trim());
        here.title = here.textContent;
        crumbs.appendChild(here);
        start.appendChild(crumbs);
    }

    var art = document.querySelector(".bd-article");
    if (!art) return;

    // "На страницата": a small menu in the bar instead of a column; it shows the section being read
    (function () {
        var heads = [].slice.call(art.querySelectorAll("section[id] > h2, section[id] > h3"));
        var end = document.querySelector(".bd-header-article .header-article-items__end");
        if (end && heads.length > 1) {
            var otp = el("div", "otp"), btn = el("button", "otp-btn"), cur = el("span", "otp-cur", "На страницата");
            btn.type = "button";
            btn.setAttribute("aria-expanded", "false");
            btn.append(icon("fa-list-ul"), cur, icon("fa-chevron-down"));
            var menu = el("div", "otp-menu"), list = el("ul"), items = [];
            menu.hidden = true;
            menu.appendChild(el("p", "otp-title", "На страницата"));
            heads.forEach(function (h) {
                var c = h.cloneNode(true);
                c.querySelectorAll(".headerlink").forEach(function (x) { x.remove(); });
                var li = el("li", h.tagName === "H3" ? "otp-sub" : ""), a = el("a", "", c.textContent.trim());
                a.href = "#" + h.parentElement.id;
                li.appendChild(a);
                list.appendChild(li);
                items.push({ h: h, a: a });
            });
            menu.appendChild(list);
            otp.append(btn, menu);
            end.insertBefore(otp, end.firstChild);
            function show(open) {
                menu.hidden = !open;
                btn.setAttribute("aria-expanded", String(open));
                // phones: across the screen under the bar, so it never runs off the left edge
                var narrow = open && innerWidth <= 600;
                menu.style.position = narrow ? "fixed" : "";
                menu.style.top = narrow ? btn.getBoundingClientRect().bottom + 8 + "px" : "";
                menu.style.left = menu.style.right = narrow ? "12px" : "";
                menu.style.width = narrow ? "auto" : "";
            }
            btn.addEventListener("click", function () { show(menu.hidden); });
            menu.addEventListener("click", function (e) { if (e.target.closest("a")) show(false); });
            document.addEventListener("click", function (e) { if (!otp.contains(e.target)) show(false); });
            document.addEventListener("keydown", function (e) { if (e.key === "Escape") show(false); });
            // the section being read: the last heading above the middle of the bar's bottom edge
            function spy() {
                var line = document.querySelector(".bd-header-article").getBoundingClientRect().bottom + 80, now = null;
                items.forEach(function (it) { if (it.h.getBoundingClientRect().top < line) now = it; });
                items.forEach(function (it) { it.a.classList.toggle("is-on", it === now); });
                cur.textContent = now ? now.a.textContent : "На страницата";
            }
            window.addEventListener("scroll", spy, { passive: true });
            spy();
        }
    })();

    // section label above the title, only on subpages
    var h1 = art.querySelector("h1"), sec = document.querySelector("nav.bd-links li.toctree-l1.current > a");
    if (sec && h1 && sec !== cur) h1.parentNode.insertBefore(el("span", "page-kicker", sec.textContent.trim()), h1);

    // menu paths (A » B) as chips
    function sep() { return el("span", "sep", "›"); }
    function isArrow(n) { return n && n.nodeType === 3 && n.textContent.trim() === "»"; }
    art.querySelectorAll("p strong").forEach(function (s) {
        if (s.parentNode.classList.contains("ui-path") || !isArrow(s.nextSibling) || !s.nextSibling.nextSibling
            || s.nextSibling.nextSibling.tagName !== "STRONG") return;
        var wrap = el("span", "ui-path");
        s.parentNode.insertBefore(wrap, s);
        for (var c = s; c; ) {
            var next = c.nextSibling, after = next && next.nextSibling;
            wrap.appendChild(c);
            if (isArrow(next) && after && after.tagName === "STRONG") { next.remove(); wrap.appendChild(sep()); c = after; }
            else c = null;
        }
    });
    // one bold text with » inside
    art.querySelectorAll("strong").forEach(function (s) {
        if (s.closest(".ui-path") || s.children.length || s.textContent.indexOf("»") < 0) return;
        var wrap = el("span", "ui-path");
        s.textContent.split("»").forEach(function (part, i) {
            if (i) wrap.appendChild(sep());
            wrap.appendChild(el("strong", "", part.trim()));
        });
        s.replaceWith(wrap);
    });

    // a list after "...стъпки:" becomes numbered steps
    art.querySelectorAll("p + ul").forEach(function (ul) {
        if (/стъпки:?\s*$/.test(ul.previousElementSibling.textContent.trim())) ul.classList.add("steps");
    });

    // the menu gets shorter when the footer shows, instead of being pushed up
    (function () {
        var side = document.querySelector(".bd-sidebar-primary"), foot = document.querySelector(".site-footer");
        if (!side || !foot) return;
        var wide = window.matchMedia("(min-width: 960px)"), busy = false;
        function fit() {
            busy = false;
            if (!wide.matches) { side.style.maxHeight = ""; return; }
            var top = parseFloat(getComputedStyle(side).top) || 0;
            side.style.maxHeight = Math.max(0, Math.min(window.innerHeight, foot.getBoundingClientRect().top) - top) + "px";
        }
        function later() { if (!busy) { busy = true; requestAnimationFrame(fit); } }
        window.addEventListener("scroll", later, { passive: true });
        window.addEventListener("resize", later);
        fit();
    })();
});
