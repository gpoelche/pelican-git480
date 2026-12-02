// George Poelcher - GIT 480 - Pelican - Prof. Storm

// Simple method that checks to see what the user has entered and notifies them that login is currently not available. 
// localStorage is used to save the username they'd like to sign in with if the checkbox is marked. If the form is
// submitted not marked, localStorage is cleared.
if(document.querySelector(".login-body")){

    // Save the username in localStorage if the user has the save name toggle checked
    if(localStorage.getItem("userName")){
        document.querySelector("#userName").value = localStorage.getItem("userName");
        document.querySelector("#remember").checked = true;
    }

    document.querySelector("input[type^=submit]").addEventListener("click", function(e){
        e.preventDefault();
        if(document.querySelector("#remember").checked){
            localStorage.setItem("userName", document.querySelector("#userName").value);
        }

        else{
            localStorage.removeItem("userName");
        }

        document.querySelector("#messageSpan").classList.remove("hidden");
        document.querySelector("#messageSpan").textContent = "Login is currently unavailable! Please try again later.";
    });
}

// Function that checks to see if the values entered in both password fields match or not.
// If they do not match, we use the built-in functions to show error messages over the inputs.
// If they do, e.preventDefault is called and we tell the users that signup is currently not available since the back-end isn't setup.
function matchPassword(e){
    let password = document.querySelector("#password");
    let passwordCheck = document.querySelector("#passwordCheck");

    if(password.value !== passwordCheck.value){
        passwordCheck.setCustomValidity("The entered passwords do not match. Please try again.");
        return false;
    }

    else{
        passwordCheck.setCustomValidity("");
        return true;
    }
}

// Runs matchPassword and notifies the user that signup isn't available if the form is validated.
// The HTML includes parameters that run client-side validation.
if(document.querySelector(".signup-body")){
    let errorSpan = document.querySelector("#messageSpan");

    document.querySelector("#password").addEventListener("input", matchPassword);
    document.querySelector("#passwordCheck").addEventListener("input", matchPassword);
    document.querySelector("form").addEventListener("submit", function(e){
        if(matchPassword()){
            e.preventDefault();
            errorSpan.textContent = "Signup is currently not available. Please try again later!";
            errorSpan.classList.remove("hidden");
        }
    });
}