// George Poelcher - GIT 480 - Pelican - Prof. Storm 
//A very simple script that handles mobile navigation display settings.

// Handles applying the light/dark mode theme
document.querySelector(".theme-toggle").addEventListener("click", function(){
    document.querySelector("body").classList.toggle("light");

    if(localStorage.getItem("lightMode")){
        localStorage.removeItem("lightMode");
    }

    else{
        localStorage.setItem("lightMode", true);
    }
});

if(!document.querySelector(".login-body") && !document.querySelector(".signup-body")){
    document.querySelector(".menu-toggle").addEventListener("click", function(){
        document.querySelector("nav").classList.add("show-menu");
        document.querySelector("#menuBlur").classList.remove("no-opacity");
    });

    document.querySelector("header .menu-close").addEventListener("click", function(){
        document.querySelector("nav").classList.remove("show-menu");
        document.querySelector("#menuBlur").classList.add("no-opacity");
    });
}

if(document.querySelector(".tracker-body")){{
    document.querySelector("#openFilters").addEventListener("click", function(e){
        e.preventDefault();
        document.querySelector("#filtersWrapper").classList.add("show-menu");
        document.querySelector("#menuBlur").classList.remove("no-opacity");
    });

    document.querySelector("#filtersWrapper .menu-close").addEventListener("click", function(e){
        e.preventDefault();
        document.querySelector("#filtersWrapper").classList.remove("show-menu");
        document.querySelector("#menuBlur").classList.add("no-opacity");
    });
}}

// Checks to see if lightmode preference is in localStorage. If so, apply the light theme styles to the body.
document.addEventListener("DOMContentLoaded", function(){
    if(localStorage.getItem("lightMode")){
        document.querySelector("body").classList.toggle("light");
    }
});