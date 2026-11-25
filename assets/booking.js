const form = document.querySelector("#booking-form");
        const panels = [...document.querySelectorAll("[data-booking-step]")];
        const stepLabels = [...document.querySelectorAll("[data-step-label]")];
        const backButton = document.querySelector("#booking-back");
        const nextButton = document.querySelector("#booking-next");
        const message = document.querySelector("#booking-message");
        const confirmation = document.querySelector("#booking-confirmation");
        const dateInput = document.querySelector("#booking-date");
        let currentStep = 1;

        dateInput.min = new Date().toISOString().slice(0, 10);

        function showStep(step) {
            currentStep = step;
            panels.forEach((panel) => {
                panel.hidden = Number(panel.dataset.bookingStep) !== step;
            });
            stepLabels.forEach((label) => {
                if (Number(label.dataset.stepLabel) === step) {
                    label.setAttribute("aria-current", "step");
                } else {
                    label.removeAttribute("aria-current");
                }
            });
            backButton.hidden = step === 1;
            nextButton.textContent = step === 6 ? "Potvrdiť ukážku" : "Pokračovať";
            message.textContent = "";
        }

        function validateCurrentStep() {
            const panel = panels[currentStep - 1];
            const requiredInputs = [...panel.querySelectorAll("input[required]")];
            const missingInput = requiredInputs.find((input) => {
                if (input.type === "radio") {
                    return !panel.querySelector(`input[name="${input.name}"]:checked`);
                }
                return !input.value || (input.type === "date" && input.value < dateInput.min);
            });

            if (missingInput) {
                message.textContent = currentStep === 3 && dateInput.value && dateInput.value < dateInput.min
                    ? "Vyberte dnešný alebo neskorší dátum."
                    : "Pred pokračovaním vyberte možnosť.";
                missingInput.focus();
                return false;
            }
            return true;
        }

        function updateSummary() {
            const selected = (name) => form.querySelector(`input[name="${name}"]:checked`)?.value || "—";
            const rawDate = dateInput.value;
            const date = rawDate
                ? new Intl.DateTimeFormat("sk-SK", { dateStyle: "long", timeZone: "UTC" })
                    .format(new Date(`${rawDate}T12:00:00Z`))
                : "—";

            document.querySelector('[data-summary="training"]').textContent = selected("training");
            document.querySelector('[data-summary="trainer"]').textContent = selected("trainer");
            document.querySelector('[data-summary="date"]').textContent = date;
            document.querySelector('[data-summary="time"]').textContent = selected("time");
            const prices = {
                "Pilates pre začiatočníkov": "12 €",
                "Power Pilates": "14 €",
                "Relax & Stretch": "12 €"
            };
            document.querySelector('[data-summary="price"]').textContent =
                prices[selected("training")] || "—";
        }

        nextButton.addEventListener("click", () => {
            if (currentStep === 6) {
                form.hidden = true;
                confirmation.hidden = false;
                confirmation.focus();
                return;
            }
            if (!validateCurrentStep()) return;
            if (currentStep === 5) updateSummary();
            showStep(currentStep + 1);
            panels[currentStep - 1].querySelector("input, button")?.focus();
        });

        backButton.addEventListener("click", () => showStep(currentStep - 1));

        document.querySelector("#booking-restart").addEventListener("click", () => {
            form.reset();
            form.hidden = false;
            confirmation.hidden = true;
            showStep(1);
            document.querySelector("#booking-title").scrollIntoView({ behavior: "smooth" });
        });

        document.querySelectorAll("[data-select-training]").forEach((link) => {
            link.addEventListener("click", () => {
                const input = [...form.querySelectorAll('input[name="training"]')]
                    .find((item) => item.value === link.dataset.selectTraining);
                if (input) input.checked = true;
                showStep(1);
            });
        });

        document.querySelectorAll("[data-select-trainer]").forEach((link) => {
            link.addEventListener("click", () => {
                const input = [...form.querySelectorAll('input[name="trainer"]')]
                    .find((item) => item.value === link.dataset.selectTrainer);
                if (input) input.checked = true;
            });
        });

        const selectedTrainer = new URLSearchParams(window.location.search).get("trainer");
        const trainerInput = [...form.querySelectorAll('input[name="trainer"]')]
            .find((input) => input.value === selectedTrainer);
        if (trainerInput) trainerInput.checked = true;
