document.addEventListener("DOMContentLoaded", function () {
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
});
