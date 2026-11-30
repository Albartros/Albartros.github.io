/**
 * 1. Publication filter by topic.
 * 2. Trimming abstracts and adding their "Read more" toggle.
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
/* Trim to two lines and add a toggle — only where the text actually spills,
   and only when the script runs, so a page without JavaScript shows them whole. */
(function () {
    "use strict";

    var abstracts = document.querySelectorAll("[data-abstract]");
    if (!abstracts.length) return;

    Array.prototype.forEach.call(abstracts, function (el, i) {
        el.classList.add("pub__abstract--clamped");
        if (el.scrollHeight <= el.clientHeight + 2) {
            el.classList.remove("pub__abstract--clamped");
            return;
        }

        if (!el.id) el.id = "abstract-" + i;

        var button = document.createElement("button");
        button.type = "button";
        button.className = "pub__more";
        button.textContent = "Read more";
        button.setAttribute("aria-expanded", "false");
        button.setAttribute("aria-controls", el.id);

        button.addEventListener("click", function () {
            var open = el.classList.toggle("pub__abstract--open");
            button.classList.toggle("pub__more--open", open);
            button.textContent = open ? "Read less" : "Read more";
            button.setAttribute("aria-expanded", open ? "true" : "false");
        });

        el.parentNode.insertBefore(button, el.nextSibling);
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
