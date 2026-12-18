/* Book a call pop-up.
   Every Book / Start button on the page links to the full form (#start). If that form is still far below the visitor,
   the button opens this short form as a pop-up instead. If the form is close, the page just scrolls down to it as before.
   The pop-up sends its answers to hello@ugaverse.com through Web3Forms, using the same key as the other forms (set in js/project-form.js).
   The thank-you shows only after Web3Forms confirms the message went through; if sending fails, an error shows and the answers stay in the form.
   A pop-up can set data-subject-prefix (the start of the email subject, so you can tell which page it came from) and data-default-interest (the choice selected when a button does not name one).
   A button can say what the visitor is interested in with data-preselect-create="Story Museum" (and so on); that choice is pre-selected. */
(function () {
    const card = document.querySelector("dialog.bk");
    const target = document.getElementById("start");
    if (!card || !target) return;

    const form = card.querySelector("[data-booking-form]");
    const thanks = card.querySelector("[data-booking-thanks]");
    const errorBox = card.querySelector("[data-booking-error]");
    const submit = form.querySelector('button[type="submit"]');
    const interest = form.elements.interest;
    const date = form.elements.date_needed;
    const flexible = form.querySelector("[data-booking-flexible]");

    // how far below the screen the form can be before the button opens the pop-up (1 = one screen height)
    const NEAR = 1.2;

    date.min = new Date().toISOString().slice(0, 10);
    flexible.addEventListener("change", () => {
        date.disabled = flexible.checked;
        if (flexible.checked) date.value = "";
    });
    date.addEventListener("input", () => { if (date.value) flexible.checked = false; });

    function reset() {
        form.hidden = false;
        thanks.hidden = true;
        errorBox.hidden = true;
        form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    }

    function open(choice) {
        if (!thanks.hidden) reset();
        const wanted = choice || card.getAttribute("data-default-interest") || "Not sure";
        const match = Array.from(interest.options).find((option) => option.value === wanted);
        interest.value = match ? match.value : "Not sure";
        card.showModal();
        form.elements.name.focus();
    }

    // the form counts as "close" if it is on screen, above the screen, or less than NEAR screens below
    function formIsClose() {
        return target.getBoundingClientRect().top < window.innerHeight * NEAR;
    }

    document.querySelectorAll('a[href="#start"]').forEach((link) => {
        if (target.contains(link) || card.contains(link)) return;
        link.addEventListener("click", (event) => {
            if (!link.hasAttribute("data-open-popup") && formIsClose()) return;   // near enough: the normal scroll to the form
            event.preventDefault();
            open(link.getAttribute("data-preselect-create"));
        });
    });

    card.querySelectorAll("[data-booking-close]").forEach((closer) => closer.addEventListener("click", () => card.close()));

    // a click on the dark backdrop (outside the card) closes it
    card.addEventListener("click", (event) => {
        const box = card.getBoundingClientRect();
        const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
        if (!inside) card.close();
    });

    function showError(message) {
        errorBox.textContent = message;
        errorBox.hidden = false;
    }

    function showThanks() {
        form.hidden = true;
        thanks.hidden = false;
        thanks.focus();
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        errorBox.hidden = true;
        form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));

        const name = form.elements.name;
        const email = form.elements.email;
        const missing = [];
        if (!name.value.trim()) missing.push(name);
        if (!email.value.trim() || !email.checkValidity()) missing.push(email);
        if (missing.length) {
            missing.forEach((el) => el.setAttribute("aria-invalid", "true"));
            showError(!name.value.trim() ? "Please add your name." : "Please add a real email address, so we can reply.");
            missing[0].focus();
            return;
        }

        const a = {
            name: name.value.trim(),
            email: email.value.trim(),
            organisation: form.elements.organisation.value.trim(),
            interested_in: interest.value,
            date_needed: flexible.checked ? "Flexible" : (date.value || "Not given"),
            message: form.elements.message.value.trim(),
            botcheck: form.elements.botcheck.value.trim()
        };
        if (a.botcheck) { showThanks(); return; }   // a bot filled the hidden box: send nothing

        const key = window.ugaverseWeb3formsKey || "";
        submit.disabled = true;
        const label = submit.textContent;
        submit.textContent = "Sending...";
        try {
            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify(Object.assign({
                    access_key: key,
                    subject: (a.interested_in.startsWith("VR for events") ? "New event booking" : (card.getAttribute("data-subject-prefix") || "New project enquiry (pop-up)")) + ": " + a.interested_in,
                    from_name: "Ugaverse website",
                    replyto: a.email
                }, a))
            });
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error(result.message || "failed");
            showThanks();
        } catch (error) {
            showError("Sorry, something went wrong. Please email us at hello@ugaverse.com or message us on WhatsApp.");
        } finally {
            submit.disabled = false;
            submit.textContent = label;
        }
    });
})();
