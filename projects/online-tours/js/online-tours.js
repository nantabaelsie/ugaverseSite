// Online tours page: the 360 player is only loaded once someone asks for it, and the scene buttons below it follow along.
(function () {
    var stage = document.querySelector("[data-stage]");
    var poster = stage.querySelector("[data-poster]");
    var loader = stage.querySelector("[data-loader]");
    var loaderTitle = stage.querySelector("[data-loader-title]");
    var retry = stage.querySelector("[data-retry]");
    var watch = null;
    var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-scene]"));
    var frame = null;
    var ready = false;
    var wanted = 0;

    function mark(index) {
        buttons.forEach(function (button, i) {
            button.setAttribute("aria-pressed", String(i === index));
        });
    }

    function show(index) {
        wanted = index;
        mark(index);
        if (!frame) {
            frame = document.createElement("iframe");
            frame.src = "/projects/online-tours/player.html#scene=" + index;
            frame.title = "360° online tour";
            frame.allow = "fullscreen; autoplay; accelerometer; gyroscope; xr-spatial-tracking";
            frame.addEventListener("load", function () {
                ready = true;
                if (wanted !== index) show(wanted);
            });
            poster.hidden = true;
            stage.appendChild(frame);
            waitForVideo();
        } else if (ready) {
            frame.contentWindow.postMessage({ ugaverseTour: "goto", index: index }, window.location.origin);
        }
    }

    // The loading screen goes once the video is really playing, or is ready but waiting for a tap (autoplay blocked).
    // After 20 seconds without either, it offers to try again.
    function waitForVideo() {
        var started = Date.now();
        var readySince = 0;
        loader.hidden = false;
        loader.classList.remove("is-leaving");
        loaderTitle.textContent = "Setting the scene\u2026";
        retry.hidden = true;
        clearInterval(watch);
        watch = setInterval(function () {
            var doc = frame.contentDocument;
            var video = doc && doc.getElementById("video");
            var now = Date.now();
            var ready = video && video.readyState >= 3;
            readySince = ready ? readySince || now : 0;
            if (ready && ((!video.paused && video.currentTime > 0) || now - readySince > 1200)) {
                clearInterval(watch);
                loader.classList.add("is-leaving");
                setTimeout(function () { loader.hidden = true; }, 550);
            } else if (now - started > 20000) {
                loaderTitle.textContent = "This is taking longer than usual";
                retry.hidden = false;
            }
        }, 200);
    }

    stage.querySelectorAll("[data-start]").forEach(function (button) {
        button.addEventListener("click", function () { show(Number(button.getAttribute("data-start"))); });
    });

    retry.addEventListener("click", function () {
        frame.remove();
        frame = null;
        ready = false;
        show(wanted);
    });

    buttons.forEach(function (button, index) {
        button.addEventListener("click", function () {
            show(index);
            stage.scrollIntoView({ block: "nearest", behavior: "smooth" });
        });
    });

    // the player moves on by itself, and says which scene it is showing
    window.addEventListener("message", function (e) {
        if (!frame || e.source !== frame.contentWindow || e.origin !== window.location.origin) return;
        if (e.data && e.data.ugaverseTour === "scene") {
            wanted = e.data.index;
            mark(e.data.index);
        }
    });
})();

// Share and copy link. Where the browser has no share sheet, "Share" copies the link instead.
(function () {
    var url = window.location.href.split("#")[0];
    var status = document.querySelector("[data-share-status]");

    function copy() {
        var failed = function () { status.textContent = "Couldn\u2019t copy. You can copy the address from your browser instead."; };
        if (!navigator.clipboard) return failed();
        navigator.clipboard.writeText(url).then(function () { status.textContent = "Page link copied."; }, failed);
    }

    document.querySelector("[data-copy-link]").addEventListener("click", copy);
    document.querySelector("[data-share]").addEventListener("click", function () {
        if (!navigator.share) return copy();
        status.textContent = "";
        navigator.share({ title: document.title, url: url }).catch(function (error) {
            if (error && error.name !== "AbortError") copy();
        });
    });
})();
