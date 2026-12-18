/* Price list: the "Get the price list" button opens a small card. The visitor gives a name and email, the details go to
   hello@ugaverse.com through Web3Forms (the same method and the same key as the project form, set in js/project-form.js),
   and the download link for the PDF appears only after Web3Forms confirms the message went through.
   If sending fails, an error message shows and what the visitor typed stays in the card.
   The PDF itself: put it at files/ugaverse-price-list-2027.pdf (the link is in the thank-you part of the card in index.html). */
(function () {
    const card = document.querySelector("dialog.pl");
    if (!card) return;

    const form = card.querySelector("[data-pricelist-form]");
    const thanks = card.querySelector("[data-pricelist-thanks]");
    const errorBox = card.querySelector("[data-pricelist-error]");
    const submit = form.querySelector('button[type="submit"]');

    function reset() {
        form.hidden = false;
        thanks.hidden = true;
        errorBox.hidden = true;
        form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    }

    document.querySelectorAll("[data-pricelist-open]").forEach((opener) => {
        opener.addEventListener("click", () => {
            if (!thanks.hidden) reset();
            card.showModal();
        });
    });

    card.querySelectorAll("[data-pricelist-close]").forEach((closer) => closer.addEventListener("click", () => card.close()));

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

        const name = form.elements.name;
        const email = form.elements.email;
        form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
        const missing = [];
        if (!name.value.trim()) missing.push(name);
        if (!email.value.trim() || !email.checkValidity()) missing.push(email);
        if (missing.length) {
            missing.forEach((el) => el.setAttribute("aria-invalid", "true"));
            showError(!name.value.trim() ? "Please add your name." : "Please add a real email address.");
            missing[0].focus();
            return;
        }

        const a = {
            name: name.value.trim(),
            email: email.value.trim(),
            organisation: form.elements.organisation.value.trim(),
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
                body: JSON.stringify({
                    access_key: key,
                    subject: "Price list request",
                    from_name: "Ugaverse website",
                    replyto: a.email,
                    name: a.name,
                    email: a.email,
                    organisation: a.organisation,
                    botcheck: a.botcheck
                })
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
