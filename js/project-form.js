/* Project form: checks the fields, sends the answers to hello@ugaverse.com through Web3Forms, and shows the thank-you only after Web3Forms confirms the message went through.
   If sending fails, an error message shows and the person's answers stay in the form so they can try again.

   WEB3FORMS_KEY: the access key from web3forms.com. It is meant to be public (it is safe in the page). It only lets people send mail TO your address, not read it.
   The price-list form (js/price-list.js) and the Book a call pop-up (js/booking-popup.js) use the same key.
   BOOKING_URL: the link where people book the free 20-minute call (Calendly, Google Calendar booking page, and so on). */
(function () {
    const WEB3FORMS_KEY = "6d271a97-719f-4b5f-a42d-cfcaab27635a";   // Web3Forms access key (public by design: it only lets people send mail to your address)
    window.ugaverseWeb3formsKey = WEB3FORMS_KEY;   // the price-list form (js/price-list.js) reads the same key
    const BOOKING_URL = "";     // TODO: paste your booking link between the quotes (until then the button opens WhatsApp)

    const form = document.querySelector("[data-project-form]");
    if (!form) return;

    const thanks = document.querySelector("[data-form-thanks]");
    const errorBox = form.querySelector("[data-form-error]");
    const submit = form.querySelector('button[type="submit"]');
    const date = form.querySelector('input[name="date_needed"]');
    const flexible = form.querySelector("[data-flexible]");
    const bookLink = document.querySelector("[data-booking-link]");

    if (BOOKING_URL && bookLink) bookLink.setAttribute("href", BOOKING_URL);

    // "I am flexible" and the date picker cancel each other out
    if (date && flexible) {
        flexible.addEventListener("change", () => {
            date.disabled = flexible.checked;
            if (flexible.checked) date.value = "";
        });
        date.addEventListener("input", () => { if (date.value) flexible.checked = false; });
        date.min = new Date().toISOString().slice(0, 10);
    }

    function showError(message) {
        errorBox.textContent = message;
        errorBox.hidden = false;
    }

    function clearErrors() {
        errorBox.hidden = true;
        form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    }

    function showThanks() {
        form.hidden = true;
        thanks.hidden = false;
        thanks.focus();
        thanks.scrollIntoView({ block: "center", behavior: "smooth" });
    }

    function answers() {
        const data = new FormData(form);
        const get = (key) => String(data.get(key) || "").trim();
        return {
            name: get("name"),
            organisation: get("organisation"),
            email: get("email"),
            whatsapp: get("whatsapp"),
            want_to_create: get("create"),
            occasion: get("occasion"),
            occasion_details: get("occasion_details"),
            where_people_will_see_it: get("where"),
            date_needed: flexible && flexible.checked ? "Flexible" : (get("date_needed") || "Not given"),
            budget: get("budget"),
            heard_about: get("heard_about"),
            botcheck: get("botcheck")
        };
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        clearErrors();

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

        const a = answers();
        if (a.botcheck) { showThanks(); return; }   // a bot filled the hidden box: pretend it worked, send nothing

        submit.disabled = true;
        const label = submit.textContent;
        submit.textContent = "Sending...";
        try {
            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify(Object.assign({
                    access_key: WEB3FORMS_KEY,
                    subject: ((a.want_to_create || "").startsWith("VR for events") ? "New event booking" : (form.dataset.subjectPrefix || "New project enquiry")) + ": " + (a.want_to_create || "Not sure"),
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


/* "Start a tour" in the More Services section scrolls to the form (its link is #start) and pre-selects the matching choice in "What do you want to create?" */
(function () {
    document.querySelectorAll("[data-preselect-create]").forEach((link) => {
        link.addEventListener("click", () => {
            const wanted = link.getAttribute("data-preselect-create");
            document.querySelectorAll('input[name="create"]').forEach((radio) => {
                if (radio.value === wanted) radio.checked = true;
            });
        });
    });
})();
