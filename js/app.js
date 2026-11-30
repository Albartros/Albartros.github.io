/**
 * Publication filters: scope (my papers / everything) × topic.
 * Progressive enhancement — without JS the full list is already rendered.
 */
(function () {
    "use strict";

    var root = document.querySelector("[data-pub-filters]");
    var list = document.querySelector("[data-pub-list]");
    if (!root || !list) return;

    var counter = document.querySelector("[data-pub-count]");
    var empty = document.querySelector("[data-pub-empty]");
    var items = Array.prototype.slice.call(list.querySelectorAll(".pub"));
    var groups = Array.prototype.slice.call(list.querySelectorAll(".pubs__group"));

    var state = { scope: "mine", topic: "all" };

    function matches(item) {
        if (state.scope === "mine" && item.dataset.mine !== "true") return false;
        if (state.topic === "all") return true;
        return (item.dataset.tags || "").split(" ").indexOf(state.topic) !== -1;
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

        var key = button.dataset.scope ? "scope" : button.dataset.topic ? "topic" : null;
        if (!key) return;

        state[key] = button.dataset[key];

        // keep one active button per group
        Array.prototype.forEach.call(button.parentNode.querySelectorAll(".filters__button"), function (sibling) {
            sibling.classList.toggle("filters__button--active", sibling === button);
        });

        apply();
    });

    apply();
})();
