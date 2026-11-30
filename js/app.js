/**
 * 1. Publication filter by topic.
 * 2. Opening an abstract by tap or keyboard (hover is handled in CSS).
 * Both are progressive enhancements — the page works without them.
 */

/* --- Publication filter ------------------------------------------------- */
(function () {
    "use strict";

    var root = document.querySelector("[data-pub-filters]");
    var list = document.querySelector("[data-pub-list]");
    if (!root || !list) return;

    var counter = document.querySelector("[data-pub-count]");
    var empty = document.querySelector("[data-pub-empty]");
    var items = Array.prototype.slice.call(list.querySelectorAll(".pub"));
    var groups = Array.prototype.slice.call(list.querySelectorAll(".pubs__group"));

    var topic = "all";

    function matches(item) {
        if (topic === "all") return true;
        return (item.dataset.tags || "").split(" ").indexOf(topic) !== -1;
    }

    function apply() {
        var shown = 0;

        items.forEach(function (item) {
            var ok = matches(item);
            item.classList.toggle("pub--hidden", !ok);
            if (ok) shown++;
        });

        // hide a year heading when every paper under it is filtered out
        groups.forEach(function (group) {
            var visible = group.querySelectorAll(".pub:not(.pub--hidden)").length;
            group.classList.toggle("pubs--empty", visible === 0);
        });

        if (counter) {
            counter.textContent = shown + (shown === 1 ? " publication" : " publications");
        }
        if (empty) {
            empty.classList.toggle("pubs-empty--visible", shown === 0);
        }
    }

    root.addEventListener("click", function (event) {
        var button = event.target.closest(".filters__button");
        if (!button) return;

        if (!button.dataset.topic) return;
        topic = button.dataset.topic;

        // keep one active button
        Array.prototype.forEach.call(button.parentNode.querySelectorAll(".filters__button"), function (sibling) {
            sibling.classList.toggle("filters__button--active", sibling === button);
        });

        apply();
    });

    apply();
})();

/* --- Abstracts ---------------------------------------------------------- */
/* Hover and focus open them in CSS; this adds tap and keyboard. */
(function () {
    "use strict";

    var abstracts = document.querySelectorAll("[data-abstract]");
    if (!abstracts.length) return;

    Array.prototype.forEach.call(abstracts, function (el) {
        el.setAttribute("tabindex", "0");
        el.setAttribute("role", "button");
        el.setAttribute("aria-expanded", "false");

        function toggle() {
            var open = el.classList.toggle("pub__abstract--open");
            el.setAttribute("aria-expanded", open ? "true" : "false");
        }

        el.addEventListener("click", toggle);
        el.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggle();
            }
        });
    });
})();
