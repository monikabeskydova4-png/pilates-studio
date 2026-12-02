const form = document.querySelector("#booking-form");
        const panels = [...document.querySelectorAll("[data-booking-step]")];
        const stepLabels = [...document.querySelectorAll("[data-step-label]")];
        const backButton = document.querySelector("#booking-back");
        const nextButton = document.querySelector("#booking-next");
        const message = document.querySelector("#booking-message");
        const confirmation = document.querySelector("#booking-confirmation");
        const dateInput = document.querySelector("#booking-date");
        const trainingByQuery = {
            beginner: "Pilates pre začiatočníkov",
            power: "Power Pilates",
            relax: "Relax & Stretch"
        };
        const trainingInputs = [...form.querySelectorAll('input[name="training"]')];
        let currentStep = 1;

        dateInput.min = new Date().toISOString().slice(0, 10);

        function selectTraining(training) {
            const input = trainingInputs.find((item) => item.value === training);
            if (!input) return false;
            input.checked = true;
            return true;
        }

        function showStep(step) {
            currentStep = step;
            if (step === 5) updateSummary();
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
            nextButton.textContent = step === 5 ? "Potvrdiť rezerváciu" : "Pokračovať";
            message.textContent = "";
        }

        function validateCurrentStep() {
            const panel = panels[currentStep - 1];
            const requiredInputs = [...panel.querySelectorAll("input[required]")];
            const missingInput = requiredInputs.find((input) =>
                !input.checkValidity()
                || (input.type === "date" && input.value < dateInput.min));

            if (missingInput) {
                message.textContent = missingInput.type === "email" && missingInput.validity.typeMismatch
                    ? "Zadajte platnú e-mailovú adresu."
                    : currentStep === 2 && dateInput.value && dateInput.value < dateInput.min
                        ? "Vyberte dnešný alebo neskorší dátum."
                        : "Vyplňte povinné údaje.";
                missingInput.focus();
                missingInput.reportValidity();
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
            document.querySelector('[data-summary="date"]').textContent = date;
            document.querySelector('[data-summary="time"]').textContent = selected("time");
            document.querySelector('[data-summary="firstName"]').textContent =
                form.querySelector('[name="firstName"]').value;
            document.querySelector('[data-summary="lastName"]').textContent =
                form.querySelector('[name="lastName"]').value;
            document.querySelector('[data-summary="email"]').textContent =
                form.querySelector('[name="email"]').value;
            const prices = {
                "Pilates pre začiatočníkov": "12 €",
                "Power Pilates": "14 €",
                "Relax & Stretch": "12 €"
            };
            document.querySelector('[data-summary="price"]').textContent =
                prices[selected("training")] || "—";
        }

        nextButton.addEventListener("click", () => {
            if (currentStep === 5) {
                form.hidden = true;
                confirmation.hidden = false;
                confirmation.focus();
                return;
            }
            if (!validateCurrentStep()) return;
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
                selectTraining(link.dataset.selectTraining);
                showStep(1);
            });
        });

        form.addEventListener("submit", (event) => event.preventDefault());

        const selectedTrainingQuery = new URLSearchParams(window.location.search).get("training");
        const selectedTraining = trainingByQuery[selectedTrainingQuery]
            || trainingInputs.find((input) => input.checked)?.value;
        if (selectedTraining) {
            selectTraining(selectedTraining);
        }
