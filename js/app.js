/**
 * 1. Publication filter by topic.
 * 2. Opening an abstract by tap or keyboard (hover is handled in CSS).
 * 3. Steam-style 3D tilt on the home page covers.
 * All three are progressive enhancements — the page works without them.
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

/* --- Cover tilt --------------------------------------------------------- */
/* After https://codepen.io/nelsonr/pen/WNQaZPb — the card leans towards the
   pointer, brightens at the top and catches a glare. */
(function () {
    "use strict";

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover)").matches) return;

    var MAX = 15; // degrees

    function map(value, inMin, inMax, outMin, outMax) {
        return outMin + ((value - inMin) * (outMax - outMin)) / (inMax - inMin);
    }

    function tilt(card, event) {
        var inner = card.querySelector(".cover__inner");
        if (!inner) return;

        var rect = card.getBoundingClientRect();
        var x = event.clientX - rect.left;
        var y = event.clientY - rect.top;

        inner.style.transform =
            "rotateX(" + map(y, 0, rect.height, MAX, -MAX).toFixed(2) + "deg)" +
            " rotateY(" + map(x, 0, rect.width, -MAX, MAX).toFixed(2) + "deg)";
        inner.style.filter = "brightness(" + map(y, 0, rect.height, 1.1, 0.93).toFixed(3) + ")";

        var sheen = inner.querySelector(".cover__sheen");
        if (sheen) {
            sheen.style.transform = "translateX(" + map(x, 0, rect.width, -32, 32).toFixed(1) + "%)";
        }
    }

    function reset(card) {
        var inner = card.querySelector(".cover__inner");
        if (!inner) return;
        inner.style.transform = "";
        inner.style.filter = "";
    }

    document.addEventListener("mousemove", function (event) {
        var card = event.target.closest("[data-tilt]");
        if (card) tilt(card, event);
    }, { passive: true });

    document.addEventListener("mouseout", function (event) {
        var card = event.target.closest("[data-tilt]");
        if (card && !card.contains(event.relatedTarget)) reset(card);
    }, { passive: true });
})();
