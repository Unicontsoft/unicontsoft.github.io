// Header menu of the new site (from its js/ucs.js and adm/header.php)

// no page scroll behind the phone menu
(function () {
    var y = 0;
    window.siteLockPage = function (lock) {
        var root = document.documentElement;
        if (lock === root.classList.contains("page-locked")) return;
        if (lock) {
            y = window.scrollY;
            root.style.setProperty("--lock-top", -y + "px");
            root.classList.add("page-locked");
        } else {
            root.classList.remove("page-locked");
            window.scrollTo({ top: y, behavior: "instant" });
        }
    };
})();

document.addEventListener("DOMContentLoaded", function () {
    var header = document.getElementById("site-header");
    if (!header) return;
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // sliding <details>
    function slideDetails(d, open) {
        var body = d.querySelector(":scope > summary + *");
        var opening = open && (!d.open || d.classList.contains("is-closing"));
        var closing = !open && d.open && !d.classList.contains("is-closing");
        if (!opening && !closing) return;
        if (still || !body) { d.open = open; return; }
        body.style.height = (d.open ? body.offsetHeight : 0) + "px";
        if (opening) { d.classList.remove("is-closing"); d.open = true; }
        else d.classList.add("is-closing");
        body.offsetHeight;                                  // apply the start height before the transition
        body.style.height = opening ? body.scrollHeight + "px" : "0px";
        clearTimeout(d.slideTimer);
        d.slideTimer = setTimeout(function () {
            if (d.classList.contains("is-closing")) { d.classList.remove("is-closing"); d.open = false; }
            body.style.height = "";
        }, 320);
    }
    header.addEventListener("click", function (e) {
        var s = e.target.closest("details.slide > summary");
        if (!s) return;
        var d = s.parentNode;
        e.preventDefault();
        slideDetails(d, !d.open || d.classList.contains("is-closing"));
    });

    // desktop panels
    var tabs = header.querySelectorAll(".site-tab[aria-controls]");
    function closePanels(except) {
        tabs.forEach(function (t) {
            if (t === except) return;
            t.setAttribute("aria-expanded", "false");
            document.getElementById(t.getAttribute("aria-controls")).hidden = true;
        });
    }
    tabs.forEach(function (t) {
        t.addEventListener("click", function () {
            var panel = document.getElementById(t.getAttribute("aria-controls"));
            var open = t.getAttribute("aria-expanded") !== "true";
            closePanels(t);
            t.setAttribute("aria-expanded", open ? "true" : "false");
            panel.hidden = !open;
        });
    });
    document.addEventListener("click", function (e) {
        if (!header.contains(e.target)) closePanels();
    });
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closePanels();
    });

    // phone menu, right under the bar
    var burger = header.querySelector(".burger");
    var mobile = document.getElementById("mobile");
    burger.addEventListener("click", function () {
        var open = burger.getAttribute("aria-expanded") !== "true";
        burger.setAttribute("aria-expanded", open ? "true" : "false");
        clearTimeout(mobile.slideTimer);
        mobile.classList.remove("is-closing");
        if (open) {
            var bar = header.querySelector(".site-bar").getBoundingClientRect();
            header.style.setProperty("--menu-top", Math.max(0, bar.bottom) + "px");
            mobile.hidden = false;
        } else {
            mobile.classList.add("is-closing");
            mobile.slideTimer = setTimeout(function () { mobile.classList.remove("is-closing"); mobile.hidden = true; }, 220);
        }
        window.siteLockPage(open);
    });
});
