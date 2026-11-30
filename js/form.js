// George Poelcher - GIT 480 - Pelican - Prof. Storm

//TO-DO: Will control the form operations and regex expressions for logging in and signing up
// if(document.querySelector(".signup-body")){
//     document.querySelector("input[type^=submit]").addEventListener("click", function(e){
//         e.preventDefault();
//     });
// }

function verifySignup(e){
    let email = document.querySelector("#email").value;
    let userName = document.querySelector("#userName").value;
    let password = document.querySelector("#password").value;
    let passwordCheck = document.querySelector("#passwordCheck").value;

    let emailBool = false;
    let userNameBool = false;
    let passwordBool = false;
    let checkBool = false;

    // Remove error styles from the signup requirements before applying errors again.
    let li = document.querySelectorAll("li");
    for(let i of li){
        i.className = "";
    }

    if(!(password === passwordCheck)){
        document.querySelector("#passwordCheckDiv li").classList.add("error");
    }

    else{
        checkBool = true;
    }
}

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

if(document.querySelector(".signup-body")){
    document.querySelector("input[type^=submit]").addEventListener("click", verifySignup);
}