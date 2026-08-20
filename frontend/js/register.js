const registerForm =
    document.getElementById(
        "registerForm"
    );

const registerMessage =
    document.getElementById(
        "registerMessage"
    );

const registerButton =
    document.getElementById(
        "registerButton"
    );


registerForm.addEventListener(
    "submit",
    async (event) => {

        event.preventDefault();


        const name =
            document
                .getElementById("name")
                .value
                .trim();

        const email =
            document
                .getElementById("email")
                .value
                .trim();

        const password =
            document
                .getElementById("password")
                .value;


        if (
            !name ||
            !email ||
            !password
        ) {

            showMessage(
                "Please fill in all fields.",
                "error"
            );

            return;
        }


        if (password.length < 6) {

            showMessage(
                "Password must be at least 6 characters.",
                "error"
            );

            return;
        }


        registerButton.disabled = true;

        registerButton.textContent =
            "Creating Account...";


        try {

            const response =
                await fetch(
                    "/api/auth/register",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            name,
                            email,
                            password
                        })
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.error ||
                    "Registration failed."
                );
            }


            showMessage(
                "Account created successfully! Redirecting to login...",
                "success"
            );


            registerForm.reset();


            setTimeout(() => {

                window.location.href =
                    "login.html";

            }, 1500);


        } catch (error) {

            showMessage(
                error.message,
                "error"
            );

        } finally {

            registerButton.disabled =
                false;

            registerButton.textContent =
                "Create Account";
        }

    }
);


function showMessage(
    message,
    type
) {

    registerMessage.textContent =
        message;

    registerMessage.className =
        `form-message ${type}`;
}